import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  Layers,
  PlayCircle,
  Presentation,
  ShoppingCart,
  Star,
  Target,
  Users,
  ClipboardCheck,
} from 'lucide-react';
import { Course } from '../types/platform';
import { usePlatform } from '../context/PlatformContext';
import { formatCurrency, handleCourseImageError } from '../utils/formatters';

interface CourseDetailViewProps {
  course: Course;
  onBack: () => void;
}

export const CourseDetailView: React.FC<CourseDetailViewProps> = ({ course, onBack }) => {
  const {
    addToCart,
    enrolledCourseIds,
    cartCourseIds,
    setActiveArea,
    setSelectedClassroomCourseId,
    setIsCartOpen,
  } = usePlatform();

  const isEnrolled = enrolledCourseIds.includes(course.id);
  const inCart = cartCourseIds.includes(course.id);

  return (
    <div className="space-y-8">
      {/* Breadcrumb back */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-700 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver al catálogo de cursos
      </button>

      {/* Hero Detail Card */}
      <div className="rounded-2xl bg-slate-900 text-white overflow-hidden shadow-xl border border-slate-800">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
                {course.category}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                Nivel {course.level}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {course.rating.toFixed(1)}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              {course.title}
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">{course.subtitle}</p>

            <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm text-slate-300 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-4 h-4 text-indigo-400" />
                Instructor: <strong className="text-white">{course.instructor}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-indigo-400" />
                {course.duration}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-400" />
                {course.modules.length} módulos secuenciales
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white text-slate-900 p-5 shadow-lg space-y-4">
              <img
                src={course.coverImage}
                alt={course.title}
                onError={handleCourseImageError}
                className="w-full h-40 object-cover rounded-xl border border-slate-200"
              />
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-2xl font-display font-extrabold text-slate-900">
                    {formatCurrency(course.price)}
                  </span>
                  {course.originalPrice && course.originalPrice > course.price && (
                    <span className="ml-2 text-sm text-slate-400 line-through">
                      {formatCurrency(course.originalPrice)}
                    </span>
                  )}
                </div>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                  Acceso inmediato
                </span>
              </div>

              {isEnrolled ? (
                <button
                  onClick={() => {
                    setSelectedClassroomCourseId(course.id);
                    setActiveArea('classroom');
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <GraduationCap className="w-4 h-4" />
                  Ya estás inscrito · Ir al Aula Virtual
                </button>
              ) : inCart ? (
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="w-full py-3 px-4 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-800 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <ShoppingCart className="w-4 h-4" />
                  En tu carrito · Abrir para finalizar compra
                </button>
              ) : (
                <button
                  onClick={() => addToCart(course.id)}
                  className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm shadow-indigo-500/25 transition-colors"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Añadir al carrito
                </button>
              )}

              <p className="text-xs text-slate-500 text-center">
                Incluye videos, documentos PDF, presentaciones y autoevaluación interactiva.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Obligatory 4 Sections: Presentación, Objetivos de aprendizaje, Metodología, Temario por módulos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* 1. Presentación */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              Presentación del curso
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {course.presentation}
            </p>
          </section>

          {/* 2. Objetivos de aprendizaje */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-600" />
              Objetivos de aprendizaje
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {course.objectives.map((obj, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 3. Metodología */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-600" />
              Metodología
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {course.methodology}
            </p>
          </section>

          {/* 4. Temario por módulos */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-600" />
                Temario por módulos ({course.modules.length} módulos)
              </h2>
              <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
                Estructura secuencial + Autoevaluación
              </span>
            </div>

            <div className="space-y-3">
              {course.modules.map((mod, idx) => (
                <div
                  key={mod.id}
                  className="rounded-xl border border-slate-200 p-4 bg-slate-50/50 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                        Módulo {idx + 1}
                      </span>
                      <h3 className="font-display font-bold text-slate-900 text-base">
                        {mod.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{mod.description}</p>
                    </div>
                    <span className="text-xs font-medium text-slate-500 inline-flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                      <Clock className="w-3.5 h-3.5" />
                      {mod.duration}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    <div className="flex items-center gap-2 text-xs text-slate-700 bg-white px-3 py-2 rounded-lg border border-slate-200/80">
                      <PlayCircle className="w-4 h-4 text-indigo-600 shrink-0" />
                      <span className="truncate font-medium">Video: {mod.video.title}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-700 bg-white px-3 py-2 rounded-lg border border-slate-200/80">
                      <FileText className="w-4 h-4 text-rose-600 shrink-0" />
                      <span className="truncate font-medium">PDF: {mod.pdf.title}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-700 bg-white px-3 py-2 rounded-lg border border-slate-200/80">
                      <Presentation className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="truncate font-medium">
                        Slides: {mod.presentation.title}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Self-assessment summary row */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <ClipboardCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-emerald-950">
                      Autoevaluación Final del Curso
                    </h4>
                    <p className="text-xs text-emerald-800">
                      {course.quiz.length} preguntas interactivas (opción múltiple y verdadero/falso)
                      · Nota mínima de aprobación: {course.passingScore}%
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right sidebar info */}
        <div className="space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-xs sticky top-24">
            <h3 className="font-display font-bold text-slate-900 text-base">
              ¿Qué incluye este programa?
            </h3>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-center gap-2.5">
                <PlayCircle className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>{course.modules.length} clases en video de alta claridad</span>
              </li>
              <li className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{course.modules.length} documentos PDF descargables</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Presentation className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{course.modules.length} presentaciones interactivas</span>
              </li>
              <li className="flex items-center gap-2.5">
                <ClipboardCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Autoevaluación con retroalimentación instantánea</span>
              </li>
            </ul>
            <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-3.5 text-xs text-indigo-800">
              <strong>Tip de ahorro:</strong> Puedes usar el código promocional{' '}
              <code className="font-bold bg-white px-1.5 py-0.5 rounded border border-indigo-200">
                BIENVENIDO20
              </code>{' '}
              en el carrito para obtener 20% de descuento.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
