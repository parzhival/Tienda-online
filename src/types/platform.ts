export type ViewMode = 'home' | 'customer' | 'admin';

export type PlatformArea = 'store' | 'classroom' | 'certificates' | 'admin' | 'phase2';

export type CourseLevel = 'Básico' | 'Intermedio' | 'Avanzado';

export interface PresentationSlide {
  title: string;
  bullets: string[];
  note: string;
}

export interface ModuleVideo {
  title: string;
  url: string;
  duration: string;
  summary: string;
}

export interface ModulePdf {
  title: string;
  url: string;
  pages: number;
  summary: string;
  keyPoints: string[];
}

export interface ModulePresentation {
  title: string;
  url: string;
  slides: PresentationSlide[];
}

export interface CourseModule {
  id: string;
  order: number;
  title: string;
  description: string;
  duration: string;
  video: ModuleVideo;
  pdf: ModulePdf;
  presentation: ModulePresentation;
}

export type QuestionType = 'multiple_choice' | 'true_false';

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  level: CourseLevel;
  price: number;
  originalPrice?: number;
  coverImage: string;
  instructor: string;
  duration: string;
  rating: number;
  studentsCount: number;
  published: boolean;
  presentation: string;
  objectives: string[];
  methodology: string;
  modules: CourseModule[];
  quiz: QuizQuestion[];
  passingScore: number;
}

export type DiscountType = 'percentage' | 'fixed';

export interface Coupon {
  id: string;
  code: string;
  description: string;
  type: DiscountType;
  value: number;
  validUntil: string; // YYYY-MM-DD
  active: boolean;
  usageCount: number;
  minPurchase?: number;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  privacyAccepted: boolean;
  source: string;
  createdAt: string;
  welcomeEmailSent: boolean;
}

export interface OrderItem {
  courseId: string;
  title: string;
  price: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  total: number;
  paymentMethod: string;
  createdAt: string;
}

export interface QuizAttempt {
  scorePercentage: number;
  correctCount: number;
  totalCount: number;
  passed: boolean;
  answers: Record<string, number>;
  completedAt: string;
}

export interface StudentProgress {
  completedModuleIds: string[];
  quizAttempt?: QuizAttempt;
}

export type AutomationTrigger =
  | 'lead_welcome'
  | 'purchase_confirmation'
  | 'abandoned_cart'
  | 'post_purchase_followup';

export interface AutomationRule {
  id: string;
  trigger: AutomationTrigger;
  name: string;
  description: string;
  enabled: boolean;
  delayLabel: string;
  subject: string;
  bodyTemplate: string;
}

export interface EmailLogEntry {
  id: string;
  ruleId: string;
  trigger: AutomationTrigger;
  ruleName: string;
  recipientName: string;
  recipientEmail: string;
  subject: string;
  bodyPreview: string;
  sentAt: string;
  status: 'Enviado' | 'Programado';
  isSimulation?: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
