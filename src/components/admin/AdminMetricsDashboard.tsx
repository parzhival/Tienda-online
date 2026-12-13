import React, { useMemo } from 'react';
import {
  DollarSign,
  ShoppingBag,
  Users,
  TrendingUp,
  Award,
  MailCheck,
  CheckCircle2,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export const AdminMetricsDashboard: React.FC = () => {
  const { orders, leads, courses, cartCourses } = usePlatform();

  const metrics = useMemo(() => {
    const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
    const totalSales = orders.length;
    const totalLeads = leads.length;
    const totalProspects = Math.max(totalLeads + totalSales, 1);
    const conversionRate = ((totalSales / totalProspects) * 100).toFixed(1);

    // Aggregate course sales from orders
    const salesByCourseMap: Record<
      string,
      { courseId: string; title: string; units: number; revenue: number }
    > = {};

    courses.forEach((c) => {
      salesByCourseMap[c.id] = { courseId: c.id, title: c.title, units: 0, revenue: 0 };
    });

    orders.forEach((order) => {
      const orderRatio = order.subtotal > 0 ? order.total / order.subtotal : 1;
      order.items.forEach((item) => {
        if (!salesByCourseMap[item.courseId]) {
          salesByCourseMap[item.courseId] = {
            courseId: item.courseId,
            title: item.title,
            units: 0,
            revenue: 0,
          };
        }
        salesByCourseMap[item.courseId].units += 1;
        salesByCourseMap[item.courseId].revenue += item.price * orderRatio;
      });
    });

    const topCourses = Object.values(salesByCourseMap).sort((a, b) => b.revenue - a.revenue);
    const maxRevenue = Math.max(...topCourses.map((c) => c.revenue), 1);

    return {
      totalRevenue,
      totalSales,
      totalLeads,
      conversionRate,
      topCourses,
      maxRevenue,
    };
  }, [orders, leads, courses]);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Ingresos Totales
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {formatCurrency(metrics.totalRevenue)}
          </p>
          <p className="text-xs text-emerald-700 font-medium">
            Actualizado en vivo con cada compra
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Número de Ventas
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {metrics.totalSales}
          </p>
          <p className="text-xs text-slate-500">
            Ticket promedio:{' '}
            <strong className="text-slate-700">
              {formatCurrency(metrics.totalSales ? metrics.totalRevenue / metrics.totalSales : 0)}
            </strong>
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Leads Captados
            </span>
            <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {metrics.totalLeads}
          </p>
          <p className="text-xs text-slate-500">Con consentimiento y bienvenida enviada</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Tasa de Conversión
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {metrics.conversionRate}%
          </p>
          <p className="text-xs text-slate-500">Ventas / Total prospectos y compradores</p>
        </div>
      </div>

      {/* Top Selling Courses + Conversion Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
          <h3 className="font-display font-bold text-slate-900 text-lg flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-600" />
            Cursos Más Vendidos (Ingresos y Unidades)
          </h3>

          <div className="space-y-4">
            {metrics.topCourses.map((course, idx) => {
              const widthPct = Math.max(8, Math.round((course.revenue / metrics.maxRevenue) * 100));
              return (
                <div key={course.courseId} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm gap-2">
                    <span className="font-semibold text-slate-800 truncate">
                      {idx + 1}. {course.title}
                    </span>
                    <span className="shrink-0 font-bold text-slate-900">
                      {course.units} venta{course.units === 1 ? '' : 's'} ·{' '}
                      <span className="text-indigo-700">{formatCurrency(course.revenue)}</span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-500 transition-all duration-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
          <h3 className="font-display font-bold text-slate-900 text-lg">
            Resumen del Embudo Comercial
          </h3>
          <div className="space-y-3">
            <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-3.5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-indigo-700 uppercase">1. Leads Captados</p>
                <p className="text-xs text-slate-600">Suscritos vía formulario con privacidad</p>
              </div>
              <span className="font-display text-xl font-extrabold text-indigo-900">
                {metrics.totalLeads}
              </span>
            </div>

            <div className="rounded-xl bg-amber-50 border border-amber-100 p-3.5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-amber-800 uppercase">
                  2. Carrito en Curso
                </p>
                <p className="text-xs text-slate-600">Cursos actualmente en el carrito lateral</p>
              </div>
              <span className="font-display text-xl font-extrabold text-amber-900">
                {cartCourses.length}
              </span>
            </div>

            <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3.5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-emerald-800 uppercase">
                  3. Ventas Confirmadas
                </p>
                <p className="text-xs text-slate-600">Inscripciones habilitadas en Aula Virtual</p>
              </div>
              <span className="font-display text-xl font-extrabold text-emerald-900">
                {metrics.totalSales}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Orders & Leads */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-xs">
          <h3 className="font-display font-bold text-slate-900 text-base">
            Últimas Ventas Registradas ({orders.length})
          </h3>
          <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
            {orders.map((order) => (
              <div key={order.id} className="py-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">
                    {order.id} · {order.customerName}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {order.items.map((i) => i.title).join(', ')}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {formatDateTime(order.createdAt)}
                    {order.couponCode ? ` · Cupón: ${order.couponCode}` : ''}
                  </p>
                </div>
                <span className="text-sm font-bold text-emerald-700 shrink-0">
                  {formatCurrency(order.total)}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-xs">
          <h3 className="font-display font-bold text-slate-900 text-base flex items-center gap-2">
            <MailCheck className="w-4 h-4 text-indigo-600" />
            Leads Captados Recientes ({leads.length})
          </h3>
          <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
            {leads.map((lead) => (
              <div key={lead.id} className="py-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">{lead.name}</p>
                  <p className="text-xs text-slate-600 truncate">{lead.email}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Origen: {lead.source} · {formatDateTime(lead.createdAt)}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                  <CheckCircle2 className="w-3 h-3" />
                  {lead.welcomeEmailSent ? 'Bienvenida OK' : 'Registrado'}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
