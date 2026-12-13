import React, { useState } from 'react';
import {
  ShoppingCart,
  GraduationCap,
  Store,
  Award,
  Menu,
  X,
  RotateCcw,
  Home,
  ShieldCheck,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { PlatformArea } from '../types/platform';
import { getCourseCompletionStats } from '../utils/formatters';

export const Navbar: React.FC = () => {
  const {
    viewMode,
    goToHome,
    activeArea,
    setActiveArea,
    cartCourseIds,
    setIsCartOpen,
    courses,
    enrolledCourseIds,
    studentProgress,
    resetDemoData,
  } = usePlatform();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const earnedCertificatesCount = courses.filter(
    (c) =>
      enrolledCourseIds.includes(c.id) &&
      getCourseCompletionStats(c, studentProgress[c.id]).isCompleted
  ).length;

  const customerNavItems: {
    id: PlatformArea;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
  }[] = [
    {
      id: 'store',
      label: 'Tienda Online',
      icon: <Store className="w-4 h-4" />,
    },
    {
      id: 'classroom',
      label: 'Aula Virtual',
      icon: <GraduationCap className="w-4 h-4" />,
      badge: enrolledCourseIds.length,
    },
    {
      id: 'certificates',
      label: 'Certificados',
      icon: <Award className="w-4 h-4" />,
      badge: earnedCertificatesCount,
    },
  ];

  const handleSelectArea = (area: PlatformArea) => {
    setActiveArea(area);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (viewMode === 'admin') {
    return (
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-900/95 backdrop-blur-md text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white shadow-sm">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="font-display font-bold text-white text-sm md:text-base tracking-tight block leading-tight">
                  AcademiaComercial
                </span>
                <span className="text-[11px] font-medium text-indigo-300 block leading-tight">
                  Vista de Administración
                </span>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Gestión Académica, Catálogo y Automatización Comercial
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={resetDemoData}
                title="Restaurar datos demo iniciales"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Restaurar Demo</span>
              </button>

              <button
                onClick={goToHome}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-indigo-50 text-slate-900 text-xs sm:text-sm font-semibold shadow-sm transition-colors"
              >
                <Home className="w-4 h-4 text-indigo-600" />
                <span>Inicio</span>
              </button>
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand */}
          <button
            onClick={() => handleSelectArea('store')}
            className="flex items-center gap-2.5 text-left group shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-sm shadow-indigo-500/25">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="hidden sm:block">
              <span className="font-display font-bold text-slate-900 text-sm md:text-base tracking-tight block leading-tight">
                AcademiaComercial
              </span>
              <span className="text-[11px] font-medium text-slate-500 block leading-tight">
                Catálogo de Cursos &amp; Aula Virtual
              </span>
            </div>
          </button>

          {/* Desktop Navigation (Customer only) */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/60">
            {customerNavItems.map((item) => {
              const active = activeArea === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectArea(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? 'bg-white text-indigo-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                        active
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right actions (Customer only) */}
          <div className="flex items-center gap-2">
            <button
              onClick={goToHome}
              title="Volver a la página de inicio"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Inicio</span>
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shadow-indigo-500/25 transition-colors"
              aria-label="Abrir carrito de compras"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Carrito</span>
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 text-xs font-bold rounded-full bg-white text-indigo-700">
                {cartCourseIds.length}
              </span>
            </button>

            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
              aria-label="Menú de navegación"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Tablet/Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-3 border-t border-slate-200 space-y-1.5">
            {customerNavItems.map((item) => {
              const active = activeArea === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectArea(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-semibold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                goToHome();
              }}
              className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              <Home className="w-4 h-4" />
              Volver a Inicio
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
