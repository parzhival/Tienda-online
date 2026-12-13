import React, { useMemo, useState } from 'react';
import {
  Search,
  Filter,
  Clock,
  Layers,
  Star,
  ShoppingCart,
  Eye,
  Mail,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  GraduationCap,
  ArrowRight,
  Tag,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { formatCurrency, handleCourseImageError } from '../utils/formatters';
import { CourseDetailView } from './CourseDetailView';

export const Storefront: React.FC = () => {
  const {
    courses,
    addToCart,
    enrolledCourseIds,
    cartCourseIds,
    setActiveArea,
    setSelectedClassroomCourseId,
    setIsCartOpen,
    registerLead,
  } = usePlatform();

  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todas');
  const [levelFilter, setLevelFilter] = useState('Todos');
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc'>('popular');

  // Lead form state
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [leadFeedback, setLeadFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const publishedCourses = useMemo(() => courses.filter((c) => c.published), [courses]);

  const categories = useMemo(
    () => ['Todas', ...Array.from(new Set(publishedCourses.map((c) => c.category)))],
    [publishedCourses]
  );

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = publishedCourses.filter((c) => {
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      const matchesCategory = categoryFilter === 'Todas' || c.category === categoryFilter;
      const matchesLevel = levelFilter === 'Todos' || c.level === levelFilter;
      return matchesSearch && matchesCategory && matchesLevel;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return [...list].sort((a, b) => b.studentsCount - a.studentsCount);
  }, [publishedCourses, searchQuery, categoryFilter, levelFilter, sortBy]);

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) ?? null,
    [courses, selectedCourseId]
  );

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = registerLead(leadName, leadEmail, privacyAccepted, 'Formulario Principal Tienda');
    setLeadFeedback(res);
    if (res.ok) {
      setLeadName('');
      setLeadEmail('');
      setPrivacyAccepted(false);
    }
  };

  if (selectedCourse) {
    return (
      <CourseDetailView
        course={selectedCourse}
        onBack={() => setSelectedCourseId(null)}
      />
    );
  }

  return (
    <div className="space-y-10">
      {/* Hero + Lead Capture Connected Section */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-10 shadow-xl overflow-hidden relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Plataforma E-Commerce de Cursos Online &amp; Automatización Comercial
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-tight">
              Domina las ventas digitales con cursos prácticos y embudos automatizados
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              Explora nuestro catálogo profesional con módulos secuenciales (video, PDF y
              presentación), autoevaluación interactiva y acceso inmediato al Aula Virtual tras
              completar tu compra.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#catalogo"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-colors"
              >
                Explorar catálogo ({publishedCourses.length} cursos)
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                onClick={() => setActiveArea('classroom')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition-colors"
              >
                <GraduationCap className="w-4 h-4" />
                Probar Aula Virtual
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-2">
              <span className="inline-flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-emerald-400" />
                Cupón activo: <strong className="text-white">BIENVENIDO20</strong> (20% OFF)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Acceso inmediato tras compra
              </span>
            </div>
          </div>

          {/* Lead Capture Form */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white text-slate-900 p-5 sm:p-6 shadow-2xl border border-slate-100">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-base text-slate-900 leading-tight">
                    Recibe recursos y cupón del 20%
                  </h2>
                  <p className="text-xs text-slate-500">
                    Activa el flujo automático de correo de bienvenida
                  </p>
                </div>
              </div>

              <form onSubmit={handleLeadSubmit} className="space-y-3 mt-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nombre completo
                  </label>
                  <input
                    type="text"
                    required
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    placeholder="Ej. Laura Martínez"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    required
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer select-none pt-1">
                  <input
                    type="checkbox"
                    checked={privacyAccepted}
                    onChange={(e) => setPrivacyAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>
                    Acepto la{' '}
                    <span className="font-semibold text-slate-800 underline">
                      política de privacidad
                    </span>{' '}
                    y autorizo el envío de novedades, recursos gratuitos y promociones.
                  </span>
                </label>

                {leadFeedback && (
                  <div
                    className={`rounded-xl p-3 text-xs font-medium flex items-start gap-2 ${
                      leadFeedback.ok
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{leadFeedback.message}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm shadow-indigo-500/25 transition-colors flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Registrarme y recibir bienvenida
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Search & Filters */}
      <section id="catalogo" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Catálogo Público de Cursos
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Cada curso cuenta con mínimo 3 módulos secuenciales, recursos multimedia y evaluación final.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-full self-start md:self-auto">
            Mostrando {filteredCourses.length} de {publishedCourses.length} cursos
          </span>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar cursos por título, tema o palabra clave..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="lg:col-span-3 relative">
            <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label="Filtrar por categoría"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  Categoría: {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label="Filtrar por nivel"
            >
              <option value="Todos">Nivel: Todos</option>
              <option value="Básico">Básico</option>
              <option value="Intermedio">Intermedio</option>
              <option value="Avanzado">Avanzado</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'popular' | 'price_asc' | 'price_desc')}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label="Ordenar cursos"
            >
              <option value="popular">Más populares</option>
              <option value="price_asc">Menor precio</option>
              <option value="price_desc">Mayor precio</option>
            </select>
          </div>
        </div>

        {/* Course Cards Grid */}
        {filteredCourses.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center space-y-3">
            <p className="font-display font-bold text-slate-900">
              No encontramos cursos que coincidan con tu búsqueda
            </p>
            <p className="text-sm text-slate-500">
              Prueba ajustando el texto de búsqueda o limpiando los filtros activos.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('Todas');
                setLevelFilter('Todos');
              }}
              className="px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-sm font-semibold hover:bg-indigo-100"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => {
              const isEnrolled = enrolledCourseIds.includes(course.id);
              const inCart = cartCourseIds.includes(course.id);

              return (
                <article
                  key={course.id}
                  className="group rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg hover:border-indigo-200 transition-all flex flex-col"
                >
                  <div className="relative overflow-hidden bg-slate-100 h-48">
                    <img
                      src={course.coverImage}
                      alt={course.title}
                      onError={handleCourseImageError}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 flex gap-1.5">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-semibold">
                        {course.category}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-white/90 backdrop-blur-xs text-slate-800 text-[11px] font-semibold">
                        {course.level}
                      </span>
                    </div>
                    {isEnrolled && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold shadow-sm">
                        Inscrito
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5 text-indigo-600" />
                        {course.duration}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Layers className="w-3.5 h-3.5 text-indigo-600" />
                        {course.modules.length} módulos
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {course.rating.toFixed(1)}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-slate-900 text-lg leading-snug line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1.5 line-clamp-2 flex-1">
                      {course.subtitle}
                    </p>

                    <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="font-display text-xl font-extrabold text-slate-900">
                          {formatCurrency(course.price)}
                        </span>
                        {course.originalPrice && course.originalPrice > course.price && (
                          <span className="ml-1.5 text-xs text-slate-400 line-through">
                            {formatCurrency(course.originalPrice)}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-500">
                        {course.studentsCount} alumnos
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      <button
                        onClick={() => setSelectedCourseId(course.id)}
                        className="py-2.5 px-3 rounded-xl border border-slate-300 hover:border-indigo-300 hover:bg-indigo-50/50 text-slate-700 hover:text-indigo-700 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        Ver detalle
                      </button>

                      {isEnrolled ? (
                        <button
                          onClick={() => {
                            setSelectedClassroomCourseId(course.id);
                            setActiveArea('classroom');
                          }}
                          className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <GraduationCap className="w-4 h-4" />
                          Ir al Aula
                        </button>
                      ) : inCart ? (
                        <button
                          onClick={() => setIsCartOpen(true)}
                          className="py-2.5 px-3 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-800 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <ShoppingCart className="w-4 h-4" />
                          En carrito
                        </button>
                      ) : (
                        <button
                          onClick={() => addToCart(course.id)}
                          className="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                        >
                          <ShoppingCart className="w-4 h-4" />
                          Añadir
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
