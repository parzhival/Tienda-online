import React from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Lock,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  Tag,
  User,
  Zap,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';

export const HomeSelector: React.FC = () => {
  const {
    enterCustomerView,
    enterAdminView,
    courses,
    enrolledCourseIds,
    orders,
    resetDemoData,
  } = usePlatform();

  const publishedCoursesCount = courses.filter((c) => c.published).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Bar */}
      <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-sm shadow-indigo-500/25">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-display font-bold text-slate-900 text-sm md:text-base tracking-tight block leading-tight">
                AcademiaComercial
              </span>
              <span className="text-[11px] font-medium text-slate-500 block leading-tight">
                E-Commerce &amp; Automatización
              </span>
            </div>
          </div>

          <button
            onClick={resetDemoData}
            title="Restaurar datos demo iniciales"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restaurar Demo</span>
          </button>
        </div>
      </header>

      {/* Main Selector Content */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="max-w-5xl w-full space-y-10">
          {/* Hero Heading */}
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Acceso por Rol · Plataforma E-Commerce de Cursos
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-slate-900 tracking-tight leading-tight">
              Selecciona cómo deseas ingresar a la plataforma
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Cada entorno cuenta con sus herramientas dedicadas: la vista de cliente está enfocada en
              explorar, comprar y estudiar cursos, mientras que el panel administrativo centraliza la
              gestión comercial y académica.
            </p>
          </div>

          {/* Two Role Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {/* Customer / Student Card */}
            <section className="group rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm hover:shadow-xl hover:border-indigo-300 transition-all flex flex-col justify-between">
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25">
                    <User className="w-7 h-7" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                    <Store className="w-3.5 h-3.5" />
                    Experiencia Cliente
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-2xl font-extrabold text-slate-900">
                    Vista de Usuario (Cliente)
                  </h2>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Accede a la tienda pública de cursos, gestiona tu carrito de compras, aplica
                    cupones y estudia tus programas inscritos en el Aula Virtual.
                  </p>
                </div>

                <ul className="space-y-3 text-sm text-slate-700">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Explorar catálogo público ({publishedCoursesCount} cursos disponibles) y ver temario completo</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <ShoppingCart className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>Añadir cursos al carrito, aplicar códigos promocionales y finalizar compra</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <GraduationCap className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>
                      Entrar al Aula Virtual ({enrolledCourseIds.length} cursos inscritos), ver videos,
                      PDFs y resolver quiz
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Award className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>Obtener y descargar certificados según los cursos que hayas completado</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <span>Interfaz limpia sin acceso ni visibilidad de herramientas de administración</span>
                  </li>
                </ul>
              </div>

              <div className="pt-8 mt-6 border-t border-slate-100">
                <button
                  onClick={enterCustomerView}
                  className="w-full py-3.5 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Entrar como Cliente / Estudiante
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>

            {/* Admin Card */}
            <section className="group rounded-3xl bg-slate-900 text-white border border-slate-800 p-6 sm:p-8 shadow-sm hover:shadow-xl hover:border-indigo-500/60 transition-all flex flex-col justify-between">
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-800 to-indigo-900 border border-indigo-400/30 text-indigo-300 flex items-center justify-center shadow-lg">
                    <Lock className="w-7 h-7" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold">
                    <BarChart3 className="w-3.5 h-3.5" />
                    Panel Interno
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-2xl font-extrabold text-white">
                    Vista de Administración
                  </h2>
                  <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                    Controla las métricas comerciales en vivo, administra el catálogo de cursos y
                    configura cupones y flujos de correo automatizado.
                  </p>
                </div>

                <ul className="space-y-3 text-sm text-slate-200">
                  <li className="flex items-start gap-2.5">
                    <BarChart3 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      Dashboard de métricas: ingresos, {orders.length} ventas registradas, leads y tasa
                      de conversión
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <BookOpen className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span>
                      Gestor completo de cursos ({courses.length} en sistema), módulos multimedia y
                      evaluaciones
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Tag className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Creación, activación y control de vigencia de cupones promocionales</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Zap className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span>Reglas de automatización comercial, simulaciones y registro de correos</span>
                  </li>
                </ul>
              </div>

              <div className="pt-8 mt-6 border-t border-slate-800">
                <button
                  onClick={enterAdminView}
                  className="w-full py-3.5 px-5 rounded-xl bg-white hover:bg-indigo-50 text-slate-900 font-semibold text-sm shadow-md flex items-center justify-center gap-2 transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  Entrar al Panel de Administración
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p className="font-medium text-slate-700">
            Plataforma E-Commerce de Cursos Online y Automatización Comercial
          </p>
          <p>Selecciona un perfil de acceso para comenzar</p>
        </div>
      </footer>
    </div>
  );
};
