import React, { useState } from 'react';
import {
  X,
  Trash2,
  Tag,
  CheckCircle2,
  ShoppingBag,
  CreditCard,
  ArrowRight,
  AlertCircle,
  Mail,
  GraduationCap,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { formatCurrency, handleCourseImageError, isCouponExpired } from '../utils/formatters';
import { Order } from '../types/platform';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cartCourses,
    cartTotals,
    removeFromCart,
    applyCoupon,
    removeCoupon,
    completeCheckout,
    setActiveArea,
    coupons,
  } = usePlatform();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [customerName, setCustomerName] = useState('Estudiante Demo');
  const [customerEmail, setCustomerEmail] = useState('estudiante@demo.com');
  const [paymentMethod, setPaymentMethod] = useState('Tarjeta de Crédito / Débito');
  const [checkoutError, setCheckoutError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponFeedback(res);
    if (res.ok) {
      setCouponInput('');
    }
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');
    if (!customerName.trim() || !customerEmail.trim()) {
      setCheckoutError('Ingresa tu nombre completo y correo electrónico para confirmar la compra.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      setCheckoutError('Por favor ingresa un correo electrónico válido.');
      return;
    }
    const order = completeCheckout(customerName, customerEmail, paymentMethod);
    if (order) {
      setConfirmedOrder(order);
      setCouponFeedback(null);
    }
  };

  const handleClose = () => {
    setIsCartOpen(false);
    setConfirmedOrder(null);
    setCheckoutError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
        onClick={handleClose}
      />
      <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-indigo-600" />
            <h2 className="font-display font-bold text-slate-900 text-lg">
              {confirmedOrder ? 'Compra Confirmada' : `Tu Carrito (${cartCourses.length})`}
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
            aria-label="Cerrar carrito"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {confirmedOrder ? (
            <div className="space-y-5 py-4">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="font-display font-bold text-emerald-950 text-lg">
                  ¡Inscripción exitosa!
                </h3>
                <p className="text-sm text-emerald-800">
                  Orden <span className="font-bold">{confirmedOrder.id}</span> confirmada para{' '}
                  <span className="font-semibold">{confirmedOrder.customerEmail}</span>.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Resumen del pedido
                </p>
                <ul className="space-y-2">
                  {confirmedOrder.items.map((item) => (
                    <li key={item.courseId} className="flex justify-between text-sm">
                      <span className="text-slate-700 font-medium pr-3">{item.title}</span>
                      <span className="text-slate-900 font-semibold shrink-0">
                        {formatCurrency(item.price)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-slate-200 pt-2.5 space-y-1 text-sm">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span>{formatCurrency(confirmedOrder.subtotal)}</span>
                  </div>
                  {confirmedOrder.discount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>Cupón ({confirmedOrder.couponCode})</span>
                      <span>-{formatCurrency(confirmedOrder.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-bold text-slate-900 pt-1">
                    <span>Total pagado</span>
                    <span>{formatCurrency(confirmedOrder.total)}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-3.5 text-xs text-indigo-800 flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span>
                  Se envió automáticamente tu correo de confirmación y acceso inmediato a tus
                  cursos en el Aula Virtual.
                </span>
              </div>

              <button
                onClick={() => {
                  handleClose();
                  setActiveArea('classroom');
                }}
                className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <GraduationCap className="w-4 h-4" />
                Ir a Mis Cursos en el Aula Virtual
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : cartCourses.length === 0 ? (
            <div className="text-center py-12 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-slate-900">Tu carrito está vacío</h3>
                <p className="text-sm text-slate-500 mt-1">
                  Explora el catálogo y añade cursos para comenzar tu formación.
                </p>
              </div>
              <button
                onClick={() => {
                  handleClose();
                  setActiveArea('store');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 text-indigo-700 font-semibold text-sm hover:bg-indigo-100 transition-colors"
              >
                Explorar catálogo de cursos
              </button>
            </div>
          ) : (
            <>
              {/* Cart items */}
              <div className="space-y-3">
                {cartCourses.map((course) => (
                  <div
                    key={course.id}
                    className="flex gap-3 p-3 rounded-xl border border-slate-200 bg-white"
                  >
                    <img
                      src={course.coverImage}
                      alt={course.title}
                      onError={handleCourseImageError}
                      className="w-20 h-14 object-cover rounded-lg shrink-0 bg-slate-100"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-slate-900 line-clamp-2 leading-snug">
                        {course.title}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {course.modules.length} módulos · {course.duration}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm font-bold text-indigo-700">
                          {formatCurrency(course.price)}
                        </span>
                        <button
                          onClick={() => removeFromCart(course.id)}
                          className="text-xs text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 font-medium"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Quitar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon box */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-indigo-600" />
                    Cupón promocional
                  </span>
                  {cartTotals.appliedCoupon && (
                    <button
                      onClick={() => {
                        removeCoupon();
                        setCouponFeedback(null);
                      }}
                      className="text-xs text-rose-600 hover:underline font-medium"
                    >
                      Quitar ({cartTotals.appliedCoupon.code})
                    </button>
                  )}
                </div>

                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Ej. BIENVENIDO20"
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                  >
                    Aplicar
                  </button>
                </form>

                {/* Quick coupon chips for active promotions */}
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {coupons
                    .filter((cp) => cp.active && !isCouponExpired(cp.validUntil))
                    .slice(0, 4)
                    .map((cp) => (
                      <button
                        key={cp.id}
                        type="button"
                        onClick={() => {
                          setCouponInput(cp.code);
                          const res = applyCoupon(cp.code);
                          setCouponFeedback(res);
                        }}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
                        title={cp.description}
                      >
                        {cp.code}
                      </button>
                    ))}
                </div>

                {couponFeedback && (
                  <p
                    className={`text-xs flex items-center gap-1.5 font-medium ${
                      couponFeedback.ok ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {couponFeedback.ok ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    )}
                    {couponFeedback.message}
                  </p>
                )}
              </div>

              {/* Totals */}
              <div className="rounded-xl border border-slate-200 p-4 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatCurrency(cartTotals.subtotal)}</span>
                </div>
                {cartTotals.discount > 0 && cartTotals.appliedCoupon && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>
                      Descuento ({cartTotals.appliedCoupon.code} ·{' '}
                      {cartTotals.appliedCoupon.type === 'percentage'
                        ? `${cartTotals.appliedCoupon.value}%`
                        : formatCurrency(cartTotals.appliedCoupon.value)}
                      )
                    </span>
                    <span>-{formatCurrency(cartTotals.discount)}</span>
                  </div>
                )}
                <div className="border-t border-slate-200 pt-2 flex justify-between text-base font-bold text-slate-900">
                  <span>Total a pagar</span>
                  <span>{formatCurrency(cartTotals.total)}</span>
                </div>
              </div>

              {/* Checkout Form */}
              <form onSubmit={handleCheckout} className="space-y-3 border-t border-slate-200 pt-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-indigo-600" />
                  Finalizar compra (flujo inmediato)
                </h3>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nombre completo del estudiante
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Correo electrónico para acceso y recibo
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Método de pago
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option>Tarjeta de Crédito / Débito</option>
                    <option>PayPal / Billetera Digital</option>
                    <option>Transferencia Bancaria Instantánea</option>
                  </select>
                </div>

                {checkoutError && (
                  <p className="text-xs text-rose-600 font-medium">{checkoutError}</p>
                )}

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm shadow-indigo-500/25 flex items-center justify-center gap-2 transition-colors"
                >
                  Confirmar compra · {formatCurrency(cartTotals.total)}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </aside>
    </div>
  );
};
