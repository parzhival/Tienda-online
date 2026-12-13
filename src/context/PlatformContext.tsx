import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AutomationRule,
  AutomationTrigger,
  Coupon,
  Course,
  EmailLogEntry,
  Lead,
  Order,
  PlatformArea,
  QuizAttempt,
  StudentProgress,
  ToastMessage,
  ViewMode,
} from '../types/platform';
import {
  COVER_PRESETS,
  SEED_AUTOMATION_RULES,
  SEED_COUPONS,
  SEED_COURSES,
  SEED_EMAIL_LOGS,
  SEED_ENROLLED_COURSE_IDS,
  SEED_LEADS,
  SEED_ORDERS,
  SEED_STUDENT_PROGRESS,
} from '../data/seedData';
import { formatCurrency, generateId, isCouponExpired, renderEmailTemplate } from '../utils/formatters';

const STORAGE_KEY = 'plataforma_ecommerce_cursos_v1';

interface PersistedState {
  courses: Course[];
  coupons: Coupon[];
  leads: Lead[];
  orders: Order[];
  automationRules: AutomationRule[];
  emailLogs: EmailLogEntry[];
  enrolledCourseIds: string[];
  studentProgress: Record<string, StudentProgress>;
  cartCourseIds: string[];
  appliedCouponCode: string | null;
}

function sanitizeCourseCover(url: string | undefined, courseId: string): string {
  const seedMatch = SEED_COURSES.find((c) => c.id === courseId);
  const fallback = seedMatch?.coverImage ?? COVER_PRESETS[0].url;
  if (!url || !url.trim()) {
    return fallback;
  }
  if (url.startsWith('data:image/svg+xml')) {
    try {
      const decoded = decodeURIComponent(url);
      if (/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[\da-fA-F]+;)/.test(decoded)) {
        return fallback;
      }
    } catch {
      return fallback;
    }
  }
  return url;
}

function getInitialPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.courses) && parsed.courses.length > 0) {
        return {
          courses: parsed.courses.map((course) => ({
            ...course,
            coverImage: sanitizeCourseCover(course.coverImage, course.id),
          })),
          coupons: parsed.coupons ?? SEED_COUPONS,
          leads: parsed.leads ?? SEED_LEADS,
          orders: parsed.orders ?? SEED_ORDERS,
          automationRules: parsed.automationRules ?? SEED_AUTOMATION_RULES,
          emailLogs: parsed.emailLogs ?? SEED_EMAIL_LOGS,
          enrolledCourseIds: parsed.enrolledCourseIds ?? SEED_ENROLLED_COURSE_IDS,
          studentProgress: parsed.studentProgress ?? SEED_STUDENT_PROGRESS,
          cartCourseIds: parsed.cartCourseIds ?? [],
          appliedCouponCode: parsed.appliedCouponCode ?? null,
        };
      }
    }
  } catch {
    // Fall back to seed data if localStorage is corrupted
  }
  return {
    courses: SEED_COURSES,
    coupons: SEED_COUPONS,
    leads: SEED_LEADS,
    orders: SEED_ORDERS,
    automationRules: SEED_AUTOMATION_RULES,
    emailLogs: SEED_EMAIL_LOGS,
    enrolledCourseIds: SEED_ENROLLED_COURSE_IDS,
    studentProgress: SEED_STUDENT_PROGRESS,
    cartCourseIds: [],
    appliedCouponCode: null,
  };
}

interface CartTotals {
  subtotal: number;
  discount: number;
  total: number;
  appliedCoupon: Coupon | null;
}

interface PlatformContextValue {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  enterCustomerView: () => void;
  enterAdminView: () => void;
  goToHome: () => void;
  activeArea: PlatformArea;
  setActiveArea: (area: PlatformArea) => void;
  courses: Course[];
  coupons: Coupon[];
  leads: Lead[];
  orders: Order[];
  automationRules: AutomationRule[];
  emailLogs: EmailLogEntry[];
  enrolledCourseIds: string[];
  studentProgress: Record<string, StudentProgress>;
  selectedClassroomCourseId: string | null;
  setSelectedClassroomCourseId: (id: string | null) => void;
  cartCourseIds: string[];
  cartCourses: Course[];
  cartTotals: CartTotals;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  addToast: (type: ToastMessage['type'], title: string, description?: string) => void;
  dismissToast: (id: string) => void;
  addToCart: (courseId: string) => void;
  removeFromCart: (courseId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  registerLead: (name: string, email: string, privacyAccepted: boolean, source: string) => { ok: boolean; message: string };
  completeCheckout: (customerName: string, customerEmail: string, paymentMethod: string) => Order | null;
  simulateAbandonedCartEmail: (name?: string, email?: string) => void;
  toggleModuleComplete: (courseId: string, moduleId: string) => void;
  submitQuizAttempt: (courseId: string, answers: Record<string, number>) => QuizAttempt | null;
  saveCourse: (course: Course) => { ok: boolean; message: string };
  deleteCourse: (courseId: string) => void;
  saveCoupon: (coupon: Coupon) => void;
  toggleCouponActive: (couponId: string) => void;
  deleteCoupon: (couponId: string) => void;
  updateAutomationRule: (rule: AutomationRule) => void;
  triggerAutomationSimulation: (ruleId: string) => void;
  resetDemoData: () => void;
}

const PlatformContext = createContext<PlatformContextValue | undefined>(undefined);

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => getInitialPersistedState(), []);

  const [viewMode, setViewMode] = useState<ViewMode>('home');
  const [activeArea, setActiveAreaState] = useState<PlatformArea>('store');
  const [courses, setCourses] = useState<Course[]>(initial.courses);
  const [coupons, setCoupons] = useState<Coupon[]>(initial.coupons);
  const [leads, setLeads] = useState<Lead[]>(initial.leads);
  const [orders, setOrders] = useState<Order[]>(initial.orders);
  const [automationRules, setAutomationRules] = useState<AutomationRule[]>(initial.automationRules);
  const [emailLogs, setEmailLogs] = useState<EmailLogEntry[]>(initial.emailLogs);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>(initial.enrolledCourseIds);
  const [studentProgress, setStudentProgress] = useState<Record<string, StudentProgress>>(
    initial.studentProgress
  );
  const [selectedClassroomCourseId, setSelectedClassroomCourseId] = useState<string | null>(
    initial.enrolledCourseIds[0] ?? null
  );
  const [cartCourseIds, setCartCourseIds] = useState<string[]>(initial.cartCourseIds);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(initial.appliedCouponCode);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const payload: PersistedState = {
      courses,
      coupons,
      leads,
      orders,
      automationRules,
      emailLogs,
      enrolledCourseIds,
      studentProgress,
      cartCourseIds,
      appliedCouponCode,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    courses,
    coupons,
    leads,
    orders,
    automationRules,
    emailLogs,
    enrolledCourseIds,
    studentProgress,
    cartCourseIds,
    appliedCouponCode,
  ]);

  const setActiveArea = (area: PlatformArea) => {
    if (viewMode === 'customer' && (area === 'admin' || area === 'phase2')) {
      setActiveAreaState('store');
      return;
    }
    setActiveAreaState(area);
  };

  const enterCustomerView = () => {
    setViewMode('customer');
    setActiveAreaState('store');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const enterAdminView = () => {
    setIsCartOpen(false);
    setViewMode('admin');
    setActiveAreaState('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToHome = () => {
    setIsCartOpen(false);
    setViewMode('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addToast = (type: ToastMessage['type'], title: string, description?: string) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, type, title, description }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const cartCourses = useMemo(
    () => courses.filter((c) => cartCourseIds.includes(c.id)),
    [courses, cartCourseIds]
  );

  const cartTotals = useMemo<CartTotals>(() => {
    const subtotal = cartCourses.reduce((acc, c) => acc + c.price, 0);
    if (!appliedCouponCode || subtotal === 0) {
      return { subtotal, discount: 0, total: subtotal, appliedCoupon: null };
    }
    const coupon = coupons.find(
      (cp) => cp.code.toUpperCase() === appliedCouponCode.toUpperCase()
    );
    if (!coupon || !coupon.active || isCouponExpired(coupon.validUntil)) {
      return { subtotal, discount: 0, total: subtotal, appliedCoupon: null };
    }
    if (coupon.minPurchase && subtotal < coupon.minPurchase) {
      return { subtotal, discount: 0, total: subtotal, appliedCoupon: null };
    }
    const rawDiscount =
      coupon.type === 'percentage' ? (subtotal * coupon.value) / 100 : coupon.value;
    const discount = Math.min(subtotal, Math.round(rawDiscount * 100) / 100);
    const total = Math.max(0, Math.round((subtotal - discount) * 100) / 100);
    return { subtotal, discount, total, appliedCoupon: coupon };
  }, [cartCourses, appliedCouponCode, coupons]);

  const dispatchAutomation = (
    trigger: AutomationTrigger,
    recipientName: string,
    recipientEmail: string,
    vars: Record<string, string>,
    status: EmailLogEntry['status'] = 'Enviado',
    isSimulation = false
  ): boolean => {
    const rule = automationRules.find((r) => r.trigger === trigger);
    if (!rule || (!rule.enabled && !isSimulation)) {
      return false;
    }
    const allVars = { nombre: recipientName, cupon: 'BIENVENIDO20', ...vars };
    const subject = renderEmailTemplate(rule.subject, allVars);
    const bodyPreview = renderEmailTemplate(rule.bodyTemplate, allVars);
    const entry: EmailLogEntry = {
      id: generateId('log'),
      ruleId: rule.id,
      trigger: rule.trigger,
      ruleName: rule.name,
      recipientName,
      recipientEmail,
      subject,
      bodyPreview,
      sentAt: new Date().toISOString(),
      status,
      isSimulation,
    };
    setEmailLogs((prev) => [entry, ...prev]);
    return true;
  };

  const addToCart = (courseId: string) => {
    if (enrolledCourseIds.includes(courseId)) {
      addToast('info', 'Ya estás inscrito en este curso', 'Puedes abrirlo directamente en el Aula Virtual.');
      return;
    }
    if (cartCourseIds.includes(courseId)) {
      setIsCartOpen(true);
      return;
    }
    setCartCourseIds((prev) => [...prev, courseId]);
    const course = courses.find((c) => c.id === courseId);
    addToast('success', 'Añadido al carrito', course?.title);
    setIsCartOpen(true);
  };

  const removeFromCart = (courseId: string) => {
    setCartCourseIds((prev) => prev.filter((id) => id !== courseId));
  };

  const clearCart = () => {
    setCartCourseIds([]);
    setAppliedCouponCode(null);
  };

  const applyCoupon = (code: string): { ok: boolean; message: string } => {
    const clean = code.trim().toUpperCase();
    if (!clean) {
      return { ok: false, message: 'Ingresa un código promocional.' };
    }
    const found = coupons.find((c) => c.code.toUpperCase() === clean);
    if (!found) {
      return { ok: false, message: `El cupón "${clean}" no existe.` };
    }
    if (!found.active) {
      return { ok: false, message: `El cupón "${clean}" se encuentra inactivo.` };
    }
    if (isCouponExpired(found.validUntil)) {
      return { ok: false, message: `El cupón "${clean}" expiró el ${found.validUntil}.` };
    }
    const subtotal = cartCourses.reduce((acc, c) => acc + c.price, 0);
    if (found.minPurchase && subtotal < found.minPurchase) {
      return {
        ok: false,
        message: `Requiere una compra mínima de ${formatCurrency(found.minPurchase)}.`,
      };
    }
    setAppliedCouponCode(found.code);
    const label =
      found.type === 'percentage' ? `${found.value}%` : formatCurrency(found.value);
    addToast('success', `Cupón ${found.code} aplicado`, `Descuento de ${label} aplicado al carrito.`);
    return { ok: true, message: `Descuento de ${label} aplicado correctamente.` };
  };

  const removeCoupon = () => {
    setAppliedCouponCode(null);
  };

  const registerLead = (
    name: string,
    email: string,
    privacyAccepted: boolean,
    source: string
  ): { ok: boolean; message: string } => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedName || !trimmedEmail) {
      return { ok: false, message: 'Completa tu nombre y correo electrónico.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return { ok: false, message: 'Ingresa un correo electrónico válido.' };
    }
    if (!privacyAccepted) {
      return { ok: false, message: 'Debes aceptar la política de privacidad para continuar.' };
    }

    const welcomeTriggered = dispatchAutomation('lead_welcome', trimmedName, trimmedEmail, {
      cupon: 'BIENVENIDO20',
    });

    const newLead: Lead = {
      id: generateId('lead'),
      name: trimmedName,
      email: trimmedEmail,
      privacyAccepted: true,
      source,
      createdAt: new Date().toISOString(),
      welcomeEmailSent: welcomeTriggered,
    };

    setLeads((prev) => [newLead, ...prev]);
    addToast(
      'success',
      '¡Registro completado!',
      welcomeTriggered
        ? 'Activamos tu flujo de correo de bienvenida con el cupón BIENVENIDO20.'
        : 'Tus datos han sido registrados correctamente.'
    );
    return {
      ok: true,
      message: welcomeTriggered
        ? '¡Listo! Enviamos tu correo de bienvenida con el cupón BIENVENIDO20.'
        : 'Tus datos fueron registrados correctamente.',
    };
  };

  const completeCheckout = (
    customerName: string,
    customerEmail: string,
    paymentMethod: string
  ): Order | null => {
    if (cartCourses.length === 0) return null;
    const orderId = `ORD-${Math.floor(1050 + orders.length * 7 + Math.random() * 10)}`;
    const newOrder: Order = {
      id: orderId,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim().toLowerCase(),
      items: cartCourses.map((c) => ({
        courseId: c.id,
        title: c.title,
        price: c.price,
      })),
      subtotal: cartTotals.subtotal,
      discount: cartTotals.discount,
      couponCode: cartTotals.appliedCoupon?.code,
      total: cartTotals.total,
      paymentMethod,
      createdAt: new Date().toISOString(),
    };

    setOrders((prev) => [newOrder, ...prev]);

    const boughtIds = cartCourses.map((c) => c.id);
    setEnrolledCourseIds((prev) => Array.from(new Set([...prev, ...boughtIds])));
    setSelectedClassroomCourseId((prev) => boughtIds[0] ?? prev);

    setCourses((prev) =>
      prev.map((c) =>
        boughtIds.includes(c.id) ? { ...c, studentsCount: c.studentsCount + 1 } : c
      )
    );

    if (cartTotals.appliedCoupon) {
      const usedId = cartTotals.appliedCoupon.id;
      setCoupons((prev) =>
        prev.map((cp) =>
          cp.id === usedId ? { ...cp, usageCount: cp.usageCount + 1 } : cp
        )
      );
    }

    const courseNames = cartCourses.map((c) => c.title).join(', ');
    dispatchAutomation('purchase_confirmation', newOrder.customerName, newOrder.customerEmail, {
      orden: newOrder.id,
      curso: courseNames,
      total: formatCurrency(newOrder.total),
    });

    dispatchAutomation(
      'post_purchase_followup',
      newOrder.customerName,
      newOrder.customerEmail,
      {
        orden: newOrder.id,
        curso: courseNames,
        total: formatCurrency(newOrder.total),
      },
      'Programado'
    );

    setCartCourseIds([]);
    setAppliedCouponCode(null);

    addToast(
      'success',
      `Compra confirmada (${newOrder.id})`,
      'Tus nuevos cursos ya están habilitados en el Aula Virtual.'
    );
    return newOrder;
  };

  const simulateAbandonedCartEmail = (name = 'Visitante Interesado', email = 'prospecto@demo.com') => {
    const targetCourses =
      cartCourses.length > 0
        ? cartCourses.map((c) => c.title).join(', ')
        : courses[0]?.title ?? 'Curso Online';
    const targetTotal =
      cartCourses.length > 0
        ? formatCurrency(cartTotals.total)
        : formatCurrency(courses[0]?.price ?? 99);

    const triggered = dispatchAutomation(
      'abandoned_cart',
      name,
      email,
      {
        curso: targetCourses,
        total: targetTotal,
      },
      'Enviado',
      true
    );

    if (triggered) {
      addToast(
        'info',
        'Recordatorio de carrito disparado',
        'Puedes inspeccionar el correo generado en Admin > Marketing y Automatización.'
      );
    }
  };

  const toggleModuleComplete = (courseId: string, moduleId: string) => {
    setStudentProgress((prev) => {
      const current = prev[courseId] ?? { completedModuleIds: [] };
      const exists = current.completedModuleIds.includes(moduleId);
      const updatedIds = exists
        ? current.completedModuleIds.filter((id) => id !== moduleId)
        : [...current.completedModuleIds, moduleId];
      return {
        ...prev,
        [courseId]: {
          ...current,
          completedModuleIds: updatedIds,
        },
      };
    });
  };

  const submitQuizAttempt = (
    courseId: string,
    answers: Record<string, number>
  ): QuizAttempt | null => {
    const course = courses.find((c) => c.id === courseId);
    if (!course || course.quiz.length === 0) return null;

    let correctCount = 0;
    course.quiz.forEach((q) => {
      if (answers[q.id] === q.correctIndex) {
        correctCount += 1;
      }
    });

    const totalCount = course.quiz.length;
    const scorePercentage = Math.round((correctCount / totalCount) * 100);
    const passed = scorePercentage >= course.passingScore;

    const attempt: QuizAttempt = {
      scorePercentage,
      correctCount,
      totalCount,
      passed,
      answers,
      completedAt: new Date().toISOString(),
    };

    setStudentProgress((prev) => {
      const current = prev[courseId] ?? { completedModuleIds: [] };
      return {
        ...prev,
        [courseId]: {
          ...current,
          quizAttempt: attempt,
        },
      };
    });

    addToast(
      passed ? 'success' : 'info',
      passed ? `¡Aprobaste con ${scorePercentage}%!` : `Obtuviste ${scorePercentage}%`,
      passed
        ? 'Completaste satisfactoriamente la autoevaluación del curso.'
        : `Necesitas al menos ${course.passingScore}% para aprobar. Puedes intentarlo nuevamente.`
    );

    return attempt;
  };

  const saveCourse = (course: Course): { ok: boolean; message: string } => {
    if (!course.title.trim()) {
      return { ok: false, message: 'El título del curso es obligatorio.' };
    }
    if (course.modules.length < 3) {
      return {
        ok: false,
        message: 'Todo curso debe tener al menos 3 módulos secuenciales antes de guardarse/publicarse.',
      };
    }

    const normalizedModules = course.modules.map((m, idx) => ({
      ...m,
      order: idx + 1,
    }));

    const finalCourse: Course = {
      ...course,
      modules: normalizedModules,
    };

    setCourses((prev) => {
      const exists = prev.some((c) => c.id === finalCourse.id);
      if (exists) {
        return prev.map((c) => (c.id === finalCourse.id ? finalCourse : c));
      }
      return [finalCourse, ...prev];
    });

    addToast('success', 'Curso guardado correctamente', finalCourse.title);
    return { ok: true, message: 'Curso guardado correctamente.' };
  };

  const deleteCourse = (courseId: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    setCartCourseIds((prev) => prev.filter((id) => id !== courseId));
    setEnrolledCourseIds((prev) => prev.filter((id) => id !== courseId));
    addToast('info', 'Curso eliminado del catálogo');
  };

  const saveCoupon = (coupon: Coupon) => {
    const cleanCode = coupon.code.trim().toUpperCase();
    const normalized = { ...coupon, code: cleanCode };
    setCoupons((prev) => {
      const exists = prev.some((c) => c.id === normalized.id);
      if (exists) {
        return prev.map((c) => (c.id === normalized.id ? normalized : c));
      }
      return [normalized, ...prev];
    });
    addToast('success', `Cupón ${cleanCode} guardado`);
  };

  const toggleCouponActive = (couponId: string) => {
    setCoupons((prev) =>
      prev.map((c) => (c.id === couponId ? { ...c, active: !c.active } : c))
    );
  };

  const deleteCoupon = (couponId: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== couponId));
    addToast('info', 'Cupón eliminado');
  };

  const updateAutomationRule = (rule: AutomationRule) => {
    setAutomationRules((prev) => prev.map((r) => (r.id === rule.id ? rule : r)));
    addToast('success', 'Regla de automatización actualizada', rule.name);
  };

  const triggerAutomationSimulation = (ruleId: string) => {
    const rule = automationRules.find((r) => r.id === ruleId);
    if (!rule) return;
    dispatchAutomation(
      rule.trigger,
      'Usuario Prueba',
      'prueba@automatizacion.com',
      {
        cupon: 'BIENVENIDO20',
        orden: 'ORD-SIM-999',
        curso: courses[0]?.title ?? 'Automatización Comercial',
        total: formatCurrency(courses[0]?.price ?? 129),
      },
      'Enviado',
      true
    );
    addToast('success', 'Simulación disparada', `Se registró un envío de prueba para "${rule.name}".`);
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setCourses(SEED_COURSES);
    setCoupons(SEED_COUPONS);
    setLeads(SEED_LEADS);
    setOrders(SEED_ORDERS);
    setAutomationRules(SEED_AUTOMATION_RULES);
    setEmailLogs(SEED_EMAIL_LOGS);
    setEnrolledCourseIds(SEED_ENROLLED_COURSE_IDS);
    setStudentProgress(SEED_STUDENT_PROGRESS);
    setSelectedClassroomCourseId(SEED_ENROLLED_COURSE_IDS[0] ?? null);
    setCartCourseIds([]);
    setAppliedCouponCode(null);
    addToast('info', 'Datos demo restaurados', 'La plataforma volvió a su estado inicial.');
  };

  return (
    <PlatformContext.Provider
      value={{
        viewMode,
        setViewMode,
        enterCustomerView,
        enterAdminView,
        goToHome,
        activeArea,
        setActiveArea,
        courses,
        coupons,
        leads,
        orders,
        automationRules,
        emailLogs,
        enrolledCourseIds,
        studentProgress,
        selectedClassroomCourseId,
        setSelectedClassroomCourseId,
        cartCourseIds,
        cartCourses,
        cartTotals,
        isCartOpen,
        setIsCartOpen,
        toasts,
        addToast,
        dismissToast,
        addToCart,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        registerLead,
        completeCheckout,
        simulateAbandonedCartEmail,
        toggleModuleComplete,
        submitQuizAttempt,
        saveCourse,
        deleteCourse,
        saveCoupon,
        toggleCouponActive,
        deleteCoupon,
        updateAutomationRule,
        triggerAutomationSimulation,
        resetDemoData,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
};

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error('usePlatform debe usarse dentro de PlatformProvider');
  }
  return ctx;
}
