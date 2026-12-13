import React, { useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Layers,
  PlayCircle,
  FileText,
  Presentation,
  ClipboardCheck,
  Save,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { Course, CourseLevel, CourseModule, QuizQuestion } from '../../types/platform';
import { COVER_PRESETS } from '../../data/seedData';
import { formatCurrency, generateId, handleCourseImageError } from '../../utils/formatters';

function createEmptyModule(order: number): CourseModule {
  return {
    id: generateId('mod'),
    order,
    title: `Módulo ${order}: Nuevo módulo formativo`,
    description: 'Describe los temas clave que abordará este módulo secuencial.',
    duration: '1h 30m',
    video: {
      title: `Clase ${order}: Video introductorio`,
      url: `demo://video-${order}`,
      duration: '20:00',
      summary: 'Explicación práctica paso a paso.',
    },
    pdf: {
      title: `Guía PDF: Material de apoyo ${order}`,
      url: `demo://pdf-${order}`,
      pages: 12,
      summary: 'Documento descargable con conceptos clave.',
      keyPoints: ['Concepto principal del módulo', 'Checklist de aplicación práctica'],
    },
    presentation: {
      title: `Slides: Presentación Módulo ${order}`,
      url: `demo://slides-${order}`,
      slides: [
        {
          title: `Resumen del Módulo ${order}`,
          bullets: ['Objetivo clave de aprendizaje', 'Aplicación práctica inmediata'],
          note: 'Diapositiva generada desde el editor.',
        },
      ],
    },
  };
}

function createEmptyCourse(): Course {
  return {
    id: generateId('course'),
    title: '',
    subtitle: '',
    category: 'Automatización & CRM',
    level: 'Intermedio',
    price: 99,
    coverImage: COVER_PRESETS[0].url,
    instructor: 'Equipo Académico',
    duration: '4h 30m',
    rating: 4.9,
    studentsCount: 0,
    published: true,
    presentation: '',
    objectives: ['Aplicar los conocimientos adquiridos en escenarios comerciales reales.'],
    methodology:
      'Módulos secuenciales con clase en video, guía PDF descargable, presentación interactiva y autoevaluación final.',
    passingScore: 70,
    modules: [createEmptyModule(1), createEmptyModule(2), createEmptyModule(3)],
    quiz: [
      {
        id: generateId('q'),
        type: 'multiple_choice',
        question: '¿Cuál es el aprendizaje clave de este curso?',
        options: ['Opción correcta de ejemplo', 'Distractor A', 'Distractor B'],
        correctIndex: 0,
        explanation: 'Explicación automática al finalizar la autoevaluación.',
      },
      {
        id: generateId('q'),
        type: 'true_false',
        question: 'Verdadero o Falso: Este curso incluye recursos en video, PDF y presentación.',
        options: ['Verdadero', 'Falso'],
        correctIndex: 0,
        explanation: 'Todos los módulos integran los tres formatos de aprendizaje.',
      },
    ],
  };
}

export const AdminCoursesManager: React.FC = () => {
  const { courses, saveCourse, deleteCourse } = usePlatform();
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formError, setFormError] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    setFormError('');
    const result = saveCourse(editingCourse);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    setEditingCourse(null);
  };

  if (editingCourse) {
    const hasEnoughModules = editingCourse.modules.length >= 3;

    return (
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              {courses.some((c) => c.id === editingCourse.id)
                ? 'Editar Curso y Módulos'
                : 'Crear Nuevo Curso'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Configura portada, presentación, objetivos, metodología, al menos 3 módulos y
              autoevaluación.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingCourse(null);
                setFormError('');
              }}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 inline-flex items-center gap-1.5"
            >
              <X className="w-4 h-4" />
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs"
            >
              <Save className="w-4 h-4" />
              Guardar curso
            </button>
          </div>
        </div>

        {formError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 flex items-center gap-2.5 font-medium">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            {formError}
          </div>
        )}

        {/* Basic Course Info */}
        <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
          <h3 className="font-display font-bold text-slate-900 text-base border-b border-slate-100 pb-2">
            1. Información general y ficha pública
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Título del curso *
              </label>
              <input
                type="text"
                required
                value={editingCourse.title}
                onChange={(e) =>
                  setEditingCourse({ ...editingCourse, title: e.target.value })
                }
                placeholder="Ej. Estrategias Avanzadas de Social Selling B2B"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Subtítulo / Resumen corto
              </label>
              <input
                type="text"
                value={editingCourse.subtitle}
                onChange={(e) =>
                  setEditingCourse({ ...editingCourse, subtitle: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Categoría</label>
              <input
                type="text"
                value={editingCourse.category}
                onChange={(e) =>
                  setEditingCourse({ ...editingCourse, category: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nivel</label>
              <select
                value={editingCourse.level}
                onChange={(e) =>
                  setEditingCourse({ ...editingCourse, level: e.target.value as CourseLevel })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
              >
                <option value="Básico">Básico</option>
                <option value="Intermedio">Intermedio</option>
                <option value="Avanzado">Avanzado</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Precio (USD)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={editingCourse.price}
                onChange={(e) =>
                  setEditingCourse({
                    ...editingCourse,
                    price: Math.max(0, Number(e.target.value)),
                  })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Duración total estimada
              </label>
              <input
                type="text"
                value={editingCourse.duration}
                onChange={(e) =>
                  setEditingCourse({ ...editingCourse, duration: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Portada (URL o selector rápido)
              </label>
              <input
                type="text"
                value={editingCourse.coverImage}
                onChange={(e) =>
                  setEditingCourse({ ...editingCourse, coverImage: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono"
              />
              <div className="flex flex-wrap gap-2">
                {COVER_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      setEditingCourse({ ...editingCourse, coverImage: preset.url })
                    }
                    className="text-xs px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50 text-slate-700"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Presentación del curso *
              </label>
              <textarea
                rows={3}
                required
                value={editingCourse.presentation}
                onChange={(e) =>
                  setEditingCourse({ ...editingCourse, presentation: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Objetivos de aprendizaje (uno por línea) *
              </label>
              <textarea
                rows={3}
                value={editingCourse.objectives.join('\n')}
                onChange={(e) =>
                  setEditingCourse({
                    ...editingCourse,
                    objectives: e.target.value.split('\n').filter((l) => l.trim().length > 0),
                  })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Metodología *
              </label>
              <textarea
                rows={2}
                required
                value={editingCourse.methodology}
                onChange={(e) =>
                  setEditingCourse({ ...editingCourse, methodology: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={editingCourse.published}
                onChange={(e) =>
                  setEditingCourse({ ...editingCourse, published: e.target.checked })
                }
                className="rounded border-slate-300 text-indigo-600"
              />
              Curso publicado y visible en la Tienda Online
            </label>
          </div>
        </section>

        {/* Modules Builder (>= 3 validation) */}
        <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-display font-bold text-slate-900 text-base flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                2. Módulos secuenciales y recursos ({editingCourse.modules.length})
              </h3>
              <p
                className={`text-xs mt-0.5 font-medium ${
                  hasEnoughModules ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {hasEnoughModules
                  ? 'Validación OK: cumple el requisito mínimo de 3 módulos.'
                  : 'Requisito obligatorio: debes mantener al menos 3 módulos secuenciales.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setEditingCourse({
                  ...editingCourse,
                  modules: [
                    ...editingCourse.modules,
                    createEmptyModule(editingCourse.modules.length + 1),
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold"
            >
              <Plus className="w-4 h-4" />
              Agregar módulo
            </button>
          </div>

          <div className="space-y-4">
            {editingCourse.modules.map((mod, idx) => (
              <div
                key={mod.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                    Módulo {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingCourse({
                        ...editingCourse,
                        modules: editingCourse.modules.filter((m) => m.id !== mod.id),
                      })
                    }
                    className="text-xs text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 font-medium"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Eliminar módulo
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Título del módulo
                    </label>
                    <input
                      type="text"
                      value={mod.title}
                      onChange={(e) => {
                        const updated = [...editingCourse.modules];
                        updated[idx] = { ...mod, title: e.target.value };
                        setEditingCourse({ ...editingCourse, modules: updated });
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Duración
                    </label>
                    <input
                      type="text"
                      value={mod.duration}
                      onChange={(e) => {
                        const updated = [...editingCourse.modules];
                        updated[idx] = { ...mod, duration: e.target.value };
                        setEditingCourse({ ...editingCourse, modules: updated });
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                </div>

                {/* Video, PDF, Presentation inputs */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                  <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-2">
                    <p className="text-xs font-bold text-indigo-700 flex items-center gap-1.5">
                      <PlayCircle className="w-3.5 h-3.5" /> Video
                    </p>
                    <input
                      type="text"
                      value={mod.video.title}
                      onChange={(e) => {
                        const updated = [...editingCourse.modules];
                        updated[idx] = { ...mod, video: { ...mod.video, title: e.target.value } };
                        setEditingCourse({ ...editingCourse, modules: updated });
                      }}
                      placeholder="Título del video"
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                    <input
                      type="text"
                      value={mod.video.url}
                      onChange={(e) => {
                        const updated = [...editingCourse.modules];
                        updated[idx] = { ...mod, video: { ...mod.video, url: e.target.value } };
                        setEditingCourse({ ...editingCourse, modules: updated });
                      }}
                      placeholder="URL (YouTube/MP4/demo)"
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs font-mono"
                    />
                  </div>

                  <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-2">
                    <p className="text-xs font-bold text-rose-700 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" /> Documento PDF
                    </p>
                    <input
                      type="text"
                      value={mod.pdf.title}
                      onChange={(e) => {
                        const updated = [...editingCourse.modules];
                        updated[idx] = { ...mod, pdf: { ...mod.pdf, title: e.target.value } };
                        setEditingCourse({ ...editingCourse, modules: updated });
                      }}
                      placeholder="Título del PDF"
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                    <input
                      type="text"
                      value={mod.pdf.url}
                      onChange={(e) => {
                        const updated = [...editingCourse.modules];
                        updated[idx] = { ...mod, pdf: { ...mod.pdf, url: e.target.value } };
                        setEditingCourse({ ...editingCourse, modules: updated });
                      }}
                      placeholder="URL del PDF"
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs font-mono"
                    />
                  </div>

                  <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-2">
                    <p className="text-xs font-bold text-amber-700 flex items-center gap-1.5">
                      <Presentation className="w-3.5 h-3.5" /> Presentación
                    </p>
                    <input
                      type="text"
                      value={mod.presentation.title}
                      onChange={(e) => {
                        const updated = [...editingCourse.modules];
                        updated[idx] = {
                          ...mod,
                          presentation: { ...mod.presentation, title: e.target.value },
                        };
                        setEditingCourse({ ...editingCourse, modules: updated });
                      }}
                      placeholder="Título de slides"
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                    <input
                      type="text"
                      value={mod.presentation.url}
                      onChange={(e) => {
                        const updated = [...editingCourse.modules];
                        updated[idx] = {
                          ...mod,
                          presentation: { ...mod.presentation, url: e.target.value },
                        };
                        setEditingCourse({ ...editingCourse, modules: updated });
                      }}
                      placeholder="URL de presentación"
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Quiz Builder */}
        <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-display font-bold text-slate-900 text-base flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-emerald-600" />
                3. Preguntas de autoevaluación ({editingCourse.quiz.length})
              </h3>
              <p className="text-xs text-slate-500">
                Configura preguntas de opción múltiple o verdadero/falso.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const newQ: QuizQuestion = {
                    id: generateId('q'),
                    type: 'multiple_choice',
                    question: 'Nueva pregunta de opción múltiple',
                    options: ['Opción A (correcta)', 'Opción B', 'Opción C'],
                    correctIndex: 0,
                    explanation: 'Explicación de la respuesta.',
                  };
                  setEditingCourse({ ...editingCourse, quiz: [...editingCourse.quiz, newQ] });
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold"
              >
                + Opción múltiple
              </button>
              <button
                type="button"
                onClick={() => {
                  const newQ: QuizQuestion = {
                    id: generateId('q'),
                    type: 'true_false',
                    question: 'Verdadero o Falso: Nueva afirmación evaluable.',
                    options: ['Verdadero', 'Falso'],
                    correctIndex: 0,
                    explanation: 'Justificación de verdadero o falso.',
                  };
                  setEditingCourse({ ...editingCourse, quiz: [...editingCourse.quiz, newQ] });
                }}
                className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-semibold"
              >
                + Verdadero/Falso
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {editingCourse.quiz.map((q, qIdx) => (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600">
                    Pregunta {qIdx + 1} ·{' '}
                    {q.type === 'true_false' ? 'Verdadero / Falso' : 'Opción Múltiple'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingCourse({
                        ...editingCourse,
                        quiz: editingCourse.quiz.filter((item) => item.id !== q.id),
                      })
                    }
                    className="text-xs text-rose-600 hover:underline"
                  >
                    Quitar
                  </button>
                </div>

                <input
                  type="text"
                  value={q.question}
                  onChange={(e) => {
                    const updated = [...editingCourse.quiz];
                    updated[qIdx] = { ...q, question: e.target.value };
                    setEditingCourse({ ...editingCourse, quiz: updated });
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Opciones (separadas por |)
                    </label>
                    <input
                      type="text"
                      disabled={q.type === 'true_false'}
                      value={q.options.join(' | ')}
                      onChange={(e) => {
                        const updated = [...editingCourse.quiz];
                        updated[qIdx] = {
                          ...q,
                          options: e.target.value.split('|').map((s) => s.trim()),
                        };
                        setEditingCourse({ ...editingCourse, quiz: updated });
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs disabled:bg-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Respuesta correcta
                    </label>
                    <select
                      value={q.correctIndex}
                      onChange={(e) => {
                        const updated = [...editingCourse.quiz];
                        updated[qIdx] = { ...q, correctIndex: Number(e.target.value) };
                        setEditingCourse({ ...editingCourse, quiz: updated });
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                    >
                      {q.options.map((opt, idx) => (
                        <option key={idx} value={idx}>
                          {idx + 1}: {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </form>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Gestión de Cursos, Módulos y Evaluaciones
          </h2>
          <p className="text-sm text-slate-600">
            Crea o edita programas asegurando un mínimo de 3 módulos secuenciales con Video, PDF y
            Presentación.
          </p>
        </div>
        <button
          onClick={() => {
            setFormError('');
            setEditingCourse(createEmptyCourse());
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nuevo curso
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {courses.map((course) => {
          const validModules = course.modules.length >= 3;
          return (
            <div
              key={course.id}
              className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
            >
              <div className="flex items-start gap-4 min-w-0">
                <img
                  src={course.coverImage}
                  alt={course.title}
                  onError={handleCourseImageError}
                  className="w-24 h-16 rounded-xl object-cover shrink-0 border border-slate-200"
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        course.published
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {course.published ? 'Publicado' : 'Borrador'}
                    </span>
                    <span className="text-xs font-medium text-indigo-700">{course.category}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                        validModules ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {course.modules.length} módulos
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-slate-900 text-base truncate">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Precio: <strong className="text-slate-800">{formatCurrency(course.price)}</strong> ·{' '}
                    {course.quiz.length} preguntas de autoevaluación · {course.studentsCount} alumnos
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    setFormError('');
                    setEditingCourse(structuredClone(course));
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Editar
                </button>
                <button
                  onClick={() => deleteCourse(course.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Eliminar
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
