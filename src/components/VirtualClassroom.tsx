import React, { useEffect, useMemo, useState } from 'react';
import {
  PlayCircle,
  PauseCircle,
  FileText,
  Presentation,
  CheckCircle2,
  Lock,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  ClipboardCheck,
  Award,
  BookOpen,
  RotateCcw,
  ArrowRight,
  Store,
  XCircle,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { Course, CourseModule } from '../types/platform';
import { downloadModulePdfGuide, getEmbeddableVideoInfo, handleCourseImageError } from '../utils/formatters';

type ResourceTab = 'video' | 'pdf' | 'presentation';

export const VirtualClassroom: React.FC = () => {
  const {
    courses,
    enrolledCourseIds,
    studentProgress,
    selectedClassroomCourseId,
    setSelectedClassroomCourseId,
    toggleModuleComplete,
    submitQuizAttempt,
    setActiveArea,
  } = usePlatform();

  const enrolledCourses = useMemo(
    () => courses.filter((c) => enrolledCourseIds.includes(c.id)),
    [courses, enrolledCourseIds]
  );

  const activeCourse: Course | null = useMemo(() => {
    if (enrolledCourses.length === 0) return null;
    return (
      enrolledCourses.find((c) => c.id === selectedClassroomCourseId) ?? enrolledCourses[0]
    );
  }, [enrolledCourses, selectedClassroomCourseId]);

  const [activeViewMode, setActiveViewMode] = useState<'module' | 'quiz'>('module');
  const [selectedModuleId, setSelectedModuleId] = useState<string>('');
  const [resourceTab, setResourceTab] = useState<ResourceTab>('video');

  // Interactive demo video & slides state
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [demoProgress, setDemoProgress] = useState(18);
  const [slideIndex, setSlideIndex] = useState(0);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [showQuizResult, setShowQuizResult] = useState(false);

  const progress = activeCourse
    ? studentProgress[activeCourse.id] ?? { completedModuleIds: [] }
    : { completedModuleIds: [] };

  // Keep selected module synced when changing course
  useEffect(() => {
    if (!activeCourse || activeCourse.modules.length === 0) return;
    const firstPending = activeCourse.modules.find(
      (m) => !progress.completedModuleIds.includes(m.id)
    );
    setSelectedModuleId(firstPending?.id ?? activeCourse.modules[0].id);
    setActiveViewMode('module');
    setResourceTab('video');
    setSlideIndex(0);
    setIsPlayingDemo(false);
    setQuizAnswers(progress.quizAttempt?.answers ?? {});
    setShowQuizResult(Boolean(progress.quizAttempt));
  }, [activeCourse?.id]);

  // Simulate demo video timer
  useEffect(() => {
    if (!isPlayingDemo) return;
    const timer = window.setInterval(() => {
      setDemoProgress((p) => (p >= 100 ? 0 : p + 2));
    }, 600);
    return () => window.clearInterval(timer);
  }, [isPlayingDemo]);

  if (enrolledCourses.length === 0 || !activeCourse) {
    return (
      <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center max-w-2xl mx-auto my-8 space-y-4 shadow-xs">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
          <BookOpen className="w-8 h-8" />
        </div>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Aún no tienes cursos inscritos
        </h2>
        <p className="text-slate-600 text-sm sm:text-base">
          Visita la Tienda Online, añade un curso a tu carrito y completa la compra para acceder de
          inmediato a sus módulos secuenciales y recursos multimedia.
        </p>
        <button
          onClick={() => setActiveArea('store')}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-colors"
        >
          <Store className="w-4 h-4" />
          Ir a la Tienda Online
        </button>
      </div>
    );
  }

  const completedCount = activeCourse.modules.filter((m) =>
    progress.completedModuleIds.includes(m.id)
  ).length;
  const totalModules = activeCourse.modules.length;
  const progressPercent =
    totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0;
  const allModulesCompleted = completedCount === totalModules && totalModules > 0;

  const isModuleUnlocked = (idx: number): boolean => {
    if (idx === 0) return true;
    const prevMod = activeCourse.modules[idx - 1];
    return progress.completedModuleIds.includes(prevMod.id);
  };

  const currentModuleIndex = Math.max(
    0,
    activeCourse.modules.findIndex((m) => m.id === selectedModuleId)
  );
  const currentModule: CourseModule = activeCourse.modules[currentModuleIndex];
  const isCurrentModuleDone = progress.completedModuleIds.includes(currentModule.id);

  const handleCompleteCurrentModule = () => {
    const wasDone = isCurrentModuleDone;
    toggleModuleComplete(activeCourse.id, currentModule.id);
    if (!wasDone) {
      const nextMod = activeCourse.modules[currentModuleIndex + 1];
      if (nextMod) {
        setSelectedModuleId(nextMod.id);
        setResourceTab('video');
        setSlideIndex(0);
      } else {
        setActiveViewMode('quiz');
      }
    }
  };

  const videoInfo = getEmbeddableVideoInfo(currentModule.video.url);
  const slides = currentModule.presentation.slides;
  const currentSlide = slides[Math.min(slideIndex, Math.max(0, slides.length - 1))];

  const handleSubmitQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitQuizAttempt(activeCourse.id, quizAnswers);
    if (res) {
      setShowQuizResult(true);
    }
  };

  const handleRetakeQuiz = () => {
    setQuizAnswers({});
    setShowQuizResult(false);
  };

  return (
    <div className="space-y-6">
      {/* My Courses Switcher */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Aula Virtual — Mis Cursos ({enrolledCourses.length})
            </h1>
            <p className="text-sm text-slate-600">
              Avanza por los módulos secuenciales, consume los 3 tipos de recurso y aprueba la
              autoevaluación final.
            </p>
          </div>
          <button
            onClick={() => setActiveArea('store')}
            className="text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3.5 py-2 rounded-xl transition-colors"
          >
            + Explorar más cursos
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {enrolledCourses.map((course) => {
            const cProg = studentProgress[course.id]?.completedModuleIds ?? [];
            const cDone = course.modules.filter((m) => cProg.includes(m.id)).length;
            const cPct =
              course.modules.length > 0
                ? Math.round((cDone / course.modules.length) * 100)
                : 0;
            const quizPassed = studentProgress[course.id]?.quizAttempt?.passed;
            const isSelected = course.id === activeCourse.id;

            return (
              <button
                key={course.id}
                onClick={() => setSelectedClassroomCourseId(course.id)}
                className={`text-left rounded-2xl p-4 border transition-all flex gap-3.5 items-center ${
                  isSelected
                    ? 'bg-indigo-50/70 border-indigo-400 ring-2 ring-indigo-500/20 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-indigo-200'
                }`}
              >
                <img
                  src={course.coverImage}
                  alt={course.title}
                  onError={handleCourseImageError}
                  className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-indigo-700 truncate">
                      {course.category}
                    </span>
                    {quizPassed && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                        Aprobado
                      </span>
                    )}
                  </div>
                  <h3 className="font-display font-bold text-slate-900 text-sm line-clamp-1 mt-0.5">
                    {course.title}
                  </h3>
                  <div className="mt-2 space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-600 font-medium">
                      <span>
                        {cDone}/{course.modules.length} módulos
                      </span>
                      <span>{cPct}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                        style={{ width: `${cPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Course Player Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: Sequential Modules & Self-Assessment */}
        <aside className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 p-4 space-y-4 shadow-xs">
          <div className="space-y-2 pb-3 border-b border-slate-100">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-500 uppercase tracking-wider">Tu Progreso</span>
              <span className="text-indigo-700">{progressPercent}% completado</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-xs text-slate-500">
              {completedCount} de {totalModules} módulos secuenciales completados
            </p>
          </div>

          <div className="space-y-2">
            {activeCourse.modules.map((mod, idx) => {
              const unlocked = isModuleUnlocked(idx);
              const done = progress.completedModuleIds.includes(mod.id);
              const isSelected = activeViewMode === 'module' && currentModule.id === mod.id;

              return (
                <button
                  key={mod.id}
                  disabled={!unlocked}
                  onClick={() => {
                    setActiveViewMode('module');
                    setSelectedModuleId(mod.id);
                    setSlideIndex(0);
                    setIsPlayingDemo(false);
                  }}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 ${
                    !unlocked
                      ? 'bg-slate-50 border-slate-200/70 opacity-60 cursor-not-allowed'
                      : isSelected
                      ? 'bg-indigo-50 border-indigo-300 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-indigo-200 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : !unlocked ? (
                      <Lock className="w-5 h-5 text-slate-400" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-indigo-600 flex items-center justify-center text-[10px] font-bold text-indigo-700">
                        {idx + 1}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      Módulo {idx + 1} · {mod.duration}
                    </p>
                    <p className="text-sm font-semibold text-slate-900 leading-snug mt-0.5">
                      {mod.title}
                    </p>
                    {!unlocked && (
                      <p className="text-[11px] text-amber-700 mt-1">
                        Completa el módulo {idx} para desbloquear
                      </p>
                    )}
                  </div>
                </button>
              );
            })}

            {/* Final Self-Assessment Entry */}
            <button
              onClick={() => setActiveViewMode('quiz')}
              className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                activeViewMode === 'quiz'
                  ? 'bg-emerald-50 border-emerald-400 shadow-xs'
                  : allModulesCompleted
                  ? 'bg-emerald-50/50 border-emerald-200 hover:bg-emerald-50'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <ClipboardCheck
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  progress.quizAttempt?.passed ? 'text-emerald-600' : 'text-indigo-600'
                }`}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    Evaluación Final
                  </span>
                  {progress.quizAttempt && (
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        progress.quizAttempt.passed
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {progress.quizAttempt.scorePercentage}%
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  Autoevaluación del Curso
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {allModulesCompleted
                    ? `${activeCourse.quiz.length} preguntas · Listo para rendir`
                    : 'Completa todos los módulos para desbloquear el examen oficial'}
                </p>
              </div>
            </button>
          </div>
        </aside>

        {/* Right Main Stage: Resource Player OR Quiz */}
        <main className="lg:col-span-8 rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
          {activeViewMode === 'module' ? (
            <div>
              {/* Module Header */}
              <div className="p-5 sm:p-6 border-b border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                    Módulo {currentModuleIndex + 1} de {totalModules}
                  </span>
                  <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                    {currentModule.title}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">{currentModule.description}</p>
                </div>

                <button
                  onClick={handleCompleteCurrentModule}
                  className={`shrink-0 px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                    isCurrentModuleDone
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isCurrentModuleDone ? 'Módulo completado' : 'Marcar como completado'}
                </button>
              </div>

              {/* 3 Resource Type Tabs */}
              <div className="px-5 sm:px-6 pt-4 border-b border-slate-200 flex flex-wrap gap-2">
                <button
                  onClick={() => setResourceTab('video')}
                  className={`px-4 py-2.5 text-sm font-semibold rounded-t-xl border-b-2 inline-flex items-center gap-2 transition-colors ${
                    resourceTab === 'video'
                      ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <PlayCircle className="w-4 h-4" />
                  Video de la clase
                </button>
                <button
                  onClick={() => setResourceTab('pdf')}
                  className={`px-4 py-2.5 text-sm font-semibold rounded-t-xl border-b-2 inline-flex items-center gap-2 transition-colors ${
                    resourceTab === 'pdf'
                      ? 'border-rose-600 text-rose-700 bg-rose-50/50'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  Documento PDF
                </button>
                <button
                  onClick={() => setResourceTab('presentation')}
                  className={`px-4 py-2.5 text-sm font-semibold rounded-t-xl border-b-2 inline-flex items-center gap-2 transition-colors ${
                    resourceTab === 'presentation'
                      ? 'border-amber-600 text-amber-700 bg-amber-50/50'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Presentation className="w-4 h-4" />
                  Presentación ({slides.length} slides)
                </button>
              </div>

              {/* Resource Viewer Area */}
              <div className="p-5 sm:p-6">
                {resourceTab === 'video' && (
                  <div className="space-y-4">
                    {videoInfo.mode === 'youtube' && videoInfo.embedUrl ? (
                      <div className="aspect-video rounded-2xl overflow-hidden bg-slate-900 border border-slate-200">
                        <iframe
                          src={videoInfo.embedUrl}
                          title={currentModule.video.title}
                          className="w-full h-full"
                          allowFullScreen
                        />
                      </div>
                    ) : videoInfo.mode === 'mp4' && videoInfo.embedUrl ? (
                      <video
                        src={videoInfo.embedUrl}
                        controls
                        className="w-full aspect-video rounded-2xl bg-slate-950"
                      />
                    ) : (
                      /* Interactive Simulated Video Player for offline/demo URLs */
                      <div className="rounded-2xl overflow-hidden bg-slate-950 text-white border border-slate-800 shadow-lg">
                        <div className="aspect-video relative flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
                          <span className="px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-semibold mb-3">
                            Reproductor Integrado · {currentModule.video.duration}
                          </span>
                          <h3 className="font-display text-xl sm:text-2xl font-bold max-w-lg">
                            {currentModule.video.title}
                          </h3>
                          <p className="text-slate-300 text-xs sm:text-sm max-w-md mt-2">
                            {currentModule.video.summary}
                          </p>
                          <button
                            onClick={() => setIsPlayingDemo((p) => !p)}
                            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg transition-all"
                          >
                            {isPlayingDemo ? (
                              <>
                                <PauseCircle className="w-5 h-5" />
                                Pausar clase
                              </>
                            ) : (
                              <>
                                <PlayCircle className="w-5 h-5" />
                                Reproducir clase
                              </>
                            )}
                          </button>
                        </div>

                        {/* Player Controls Bar */}
                        <div className="px-4 py-3 bg-slate-900 flex items-center gap-3 border-t border-slate-800">
                          <button
                            onClick={() => setIsPlayingDemo((p) => !p)}
                            className="text-slate-200 hover:text-white"
                            aria-label="Reproducir o pausar"
                          >
                            {isPlayingDemo ? (
                              <PauseCircle className="w-5 h-5" />
                            ) : (
                              <PlayCircle className="w-5 h-5" />
                            )}
                          </button>
                          <div
                            className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden cursor-pointer"
                            onClick={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const pct = Math.round(
                                ((e.clientX - rect.left) / rect.width) * 100
                              );
                              setDemoProgress(Math.max(0, Math.min(100, pct)));
                            }}
                          >
                            <div
                              className="h-full bg-indigo-500 transition-all"
                              style={{ width: `${demoProgress}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono text-slate-300">
                            {demoProgress}% · {currentModule.video.duration}
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h4 className="font-semibold text-slate-900 text-sm">
                          {currentModule.video.title}
                        </h4>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {currentModule.video.summary}
                        </p>
                      </div>
                      {/^https?:\/\//i.test(currentModule.video.url) && (
                        <a
                          href={currentModule.video.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:underline"
                        >
                          Abrir enlace original <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {resourceTab === 'pdf' && (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                            <FileText className="w-6 h-6" />
                          </div>
                          <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                              Visor de Documento PDF · {currentModule.pdf.pages} páginas
                            </span>
                            <h3 className="font-display font-bold text-slate-900 text-lg">
                              {currentModule.pdf.title}
                            </h3>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              downloadModulePdfGuide(
                                activeCourse.title,
                                currentModule.title,
                                currentModule.pdf.title,
                                currentModule.pdf.summary,
                                currentModule.pdf.keyPoints
                              )
                            }
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs transition-colors"
                          >
                            <Download className="w-4 h-4" />
                            Descargar guía
                          </button>
                          {/^https?:\/\//i.test(currentModule.pdf.url) && (
                            <a
                              href={currentModule.pdf.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100"
                            >
                              Ver PDF externo <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-4 shadow-xs">
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                            Resumen de lectura rápida
                          </h4>
                          <p className="text-sm text-slate-700 leading-relaxed">
                            {currentModule.pdf.summary}
                          </p>
                        </div>

                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                            Puntos clave incluidos en el documento
                          </h4>
                          <ul className="space-y-2">
                            {currentModule.pdf.keyPoints.map((kp, i) => (
                              <li
                                key={i}
                                className="flex items-start gap-2.5 text-sm text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100"
                              >
                                <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                                  {i + 1}
                                </span>
                                <span>{kp}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {resourceTab === 'presentation' && (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                      {/* Slide Header */}
                      <div className="px-5 py-3 bg-slate-900 text-white flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-amber-300 flex items-center gap-2">
                          <Presentation className="w-4 h-4" />
                          {currentModule.presentation.title}
                        </span>
                        <span className="text-xs font-mono text-slate-300">
                          Diapositiva {slideIndex + 1} / {slides.length}
                        </span>
                      </div>

                      {/* Slide Canvas */}
                      {currentSlide ? (
                        <div className="p-6 sm:p-10 bg-gradient-to-br from-white via-indigo-50/40 to-amber-50/30 min-h-[260px] flex flex-col justify-between space-y-6">
                          <div className="space-y-4">
                            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                              {currentSlide.title}
                            </h3>
                            <ul className="space-y-2.5">
                              {currentSlide.bullets.map((bullet, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-3 text-sm sm:text-base text-slate-700"
                                >
                                  <span className="w-2 h-2 rounded-full bg-indigo-600 mt-2 shrink-0" />
                                  <span>{bullet}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="rounded-xl bg-amber-50 border border-amber-200/80 px-4 py-2.5 text-xs text-amber-900">
                            <strong>Nota del instructor:</strong> {currentSlide.note}
                          </div>
                        </div>
                      ) : (
                        <div className="p-8 text-center text-sm text-slate-500">
                          No hay diapositivas cargadas en esta presentación.
                        </div>
                      )}

                      {/* Slide Controls */}
                      <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                        <button
                          disabled={slideIndex === 0}
                          onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 disabled:opacity-40 hover:bg-slate-100"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          Anterior
                        </button>

                        <div className="flex items-center gap-1.5">
                          {slides.map((_, idx) => (
                            <button
                              key={idx}
                              onClick={() => setSlideIndex(idx)}
                              className={`h-2 rounded-full transition-all ${
                                idx === slideIndex ? 'w-6 bg-indigo-600' : 'w-2 bg-slate-300'
                              }`}
                              aria-label={`Ir a diapositiva ${idx + 1}`}
                            />
                          ))}
                        </div>

                        <button
                          disabled={slideIndex >= slides.length - 1}
                          onClick={() =>
                            setSlideIndex((i) => Math.min(slides.length - 1, i + 1))
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 disabled:opacity-40 hover:bg-slate-100"
                        >
                          Siguiente
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/^https?:\/\//i.test(currentModule.presentation.url) && (
                      <div className="flex justify-end">
                        <a
                          href={currentModule.presentation.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:underline"
                        >
                          Abrir presentación externa <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {/* Bottom Module Sequence Footer */}
                <div className="mt-6 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    {isCurrentModuleDone
                      ? 'Módulo completado. Puedes continuar con el siguiente paso.'
                      : 'Marca este módulo como completado para desbloquear el siguiente.'}
                  </span>
                  <button
                    onClick={handleCompleteCurrentModule}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold transition-colors"
                  >
                    {isCurrentModuleDone ? (
                      <>
                        {currentModuleIndex < totalModules - 1
                          ? 'Desmarcar módulo'
                          : 'Desmarcar último módulo'}
                      </>
                    ) : (
                      <>
                        {currentModuleIndex < totalModules - 1
                          ? 'Completar y pasar al siguiente módulo'
                          : 'Completar e ir a la Autoevaluación'}
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Self-Assessment Quiz View */
            <div className="p-5 sm:p-7 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Autoevaluación Final del Curso
                  </span>
                  <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                    Cuestionario de Verificación de Aprendizaje
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Responde todas las preguntas ({activeCourse.quiz.length}). Nota mínima para
                    aprobar: <strong>{activeCourse.passingScore}%</strong>.
                  </p>
                </div>

                {!allModulesCompleted && (
                  <span className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                    Aún te faltan módulos secuenciales por completar ({completedCount}/{totalModules})
                  </span>
                )}
              </div>

              {!allModulesCompleted ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 text-center space-y-3">
                  <Lock className="w-8 h-8 text-amber-600 mx-auto" />
                  <h3 className="font-display font-bold text-slate-900">
                    Completa los {totalModules} módulos secuenciales primero
                  </h3>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    Has completado {completedCount} de {totalModules} módulos. Finaliza cada módulo en
                    orden para habilitar el envío oficial de tu autoevaluación.
                  </p>
                  <button
                    onClick={() => setActiveViewMode('module')}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
                  >
                    Volver al módulo actual
                  </button>
                </div>
              ) : showQuizResult && progress.quizAttempt ? (
                <div className="space-y-6">
                  {/* Score Summary Banner */}
                  <div
                    className={`rounded-2xl p-6 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      progress.quizAttempt.passed
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'bg-amber-50 border-amber-200'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                          progress.quizAttempt.passed
                            ? 'bg-emerald-600 text-white'
                            : 'bg-amber-500 text-white'
                        }`}
                      >
                        <Award className="w-6 h-6" />
                      </div>
                      <div>
                        <span
                          className={`text-xs font-bold uppercase tracking-wider ${
                            progress.quizAttempt.passed ? 'text-emerald-800' : 'text-amber-800'
                          }`}
                        >
                          {progress.quizAttempt.passed ? '¡Evaluación Aprobada!' : 'No alcanzado'}
                        </span>
                        <h3 className="font-display text-2xl font-extrabold text-slate-900">
                          Puntuación: {progress.quizAttempt.scorePercentage}% (
                          {progress.quizAttempt.correctCount} de {progress.quizAttempt.totalCount}{' '}
                          correctas)
                        </h3>
                        <p className="text-xs text-slate-600 mt-1">
                          Mínimo requerido: {activeCourse.passingScore}%
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={handleRetakeQuiz}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reintentar
                      </button>
                      {allModulesCompleted && progress.quizAttempt.passed && (
                        <button
                          onClick={() => setActiveArea('certificates')}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                        >
                          <Award className="w-3.5 h-3.5" />
                          Ver mi Certificado
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Detailed Breakdown */}
                  <div className="space-y-3">
                    <h4 className="font-display font-bold text-slate-900 text-base">
                      Detalle de respuestas correctas e incorrectas
                    </h4>
                    {activeCourse.quiz.map((q, idx) => {
                      const chosen = progress.quizAttempt?.answers[q.id];
                      const isCorrect = chosen === q.correctIndex;
                      return (
                        <div
                          key={q.id}
                          className={`rounded-xl border p-4 space-y-2 ${
                            isCorrect
                              ? 'border-emerald-200 bg-emerald-50/40'
                              : 'border-rose-200 bg-rose-50/40'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold text-slate-900">
                              {idx + 1}. {q.question}
                            </p>
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                                isCorrect
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {isCorrect ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Correcta
                                </>
                              ) : (
                                <>
                                  <XCircle className="w-3.5 h-3.5" /> Incorrecta
                                </>
                              )}
                            </span>
                          </div>

                          <div className="text-xs space-y-1">
                            <p className="text-slate-700">
                              <strong>Tu respuesta:</strong>{' '}
                              {chosen !== undefined ? q.options[chosen] : 'Sin responder'}
                            </p>
                            {!isCorrect && (
                              <p className="text-emerald-800">
                                <strong>Respuesta correcta:</strong> {q.options[q.correctIndex]}
                              </p>
                            )}
                            <p className="text-slate-600 pt-1 italic">{q.explanation}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitQuiz} className="space-y-5">
                  {activeCourse.quiz.map((q, qIdx) => (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 p-4 sm:p-5 space-y-3 bg-slate-50/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                          {q.type === 'true_false' ? 'Verdadero / Falso' : 'Opción Múltiple'}
                        </span>
                        <span className="text-xs text-slate-500">
                          Pregunta {qIdx + 1} de {activeCourse.quiz.length}
                        </span>
                      </div>
                      <p className="font-semibold text-slate-900 text-sm sm:text-base">
                        {q.question}
                      </p>
                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const checked = quizAnswers[q.id] === optIdx;
                          return (
                            <label
                              key={optIdx}
                              className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all text-sm ${
                                checked
                                  ? 'border-indigo-500 bg-indigo-50 text-indigo-950 font-medium'
                                  : 'border-slate-200 bg-white hover:border-indigo-200 text-slate-700'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`quiz-${q.id}`}
                                checked={checked}
                                onChange={() =>
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                }
                                className="text-indigo-600 focus:ring-indigo-500"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-slate-500">
                      Respondidas: {Object.keys(quizAnswers).length} de {activeCourse.quiz.length}
                    </span>
                    <button
                      type="submit"
                      disabled={Object.keys(quizAnswers).length < activeCourse.quiz.length}
                      className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-sm transition-colors"
                    >
                      Enviar autoevaluación y calcular nota
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
