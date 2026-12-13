import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  GraduationCap,
  Lock,
  Printer,
  ShieldCheck,
  Store,
  User,
  X,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { Course } from '../types/platform';
import {
  CourseCompletionStats,
  formatDateTime,
  getCourseCompletionStats,
  handleCourseImageError,
} from '../utils/formatters';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildVerificationCode(courseId: string, completedAt?: string): string {
  const datePart = completedAt ? completedAt.slice(0, 10).replace(/-/g, '') : '20261212';
  const coursePart = courseId.replace(/[^a-zA-Z0-9]/g, '').slice(-5).toUpperCase();
  return `CERT-${coursePart}-${datePart}`;
}

function downloadCertificateFile(
  studentName: string,
  course: Course,
  stats: CourseCompletionStats,
  verificationCode: string
): void {
  const safeStudent = escapeXml(studentName.trim() || 'Estudiante');
  const safeTitle = escapeXml(course.title);
  const safeInstructor = escapeXml(course.instructor);
  const safeCategory = escapeXml(course.category);
  const safeDuration = escapeXml(course.duration);
  const safeCode = escapeXml(verificationCode);
  const scoreText =
    stats.scorePercentage !== undefined ? `${stats.scorePercentage}%` : 'Aprobado';
  const dateText = escapeXml(
    stats.completedAt ? formatDateTime(stats.completedAt) : 'Curso completado'
  );

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 850" width="1200" height="850">
    <defs>
      <linearGradient id="certBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="100%" stop-color="#eef2ff"/>
      </linearGradient>
      <linearGradient id="accentBar" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#4f46e5"/>
        <stop offset="100%" stop-color="#7c3aed"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="850" fill="url(#certBg)"/>
    <rect x="36" y="36" width="1128" height="778" rx="24" fill="#ffffff" stroke="#c7d2fe" stroke-width="3"/>
    <rect x="52" y="52" width="1096" height="746" rx="18" fill="none" stroke="#e2e8f0" stroke-width="1.5"/>
    <rect x="52" y="52" width="1096" height="14" rx="7" fill="url(#accentBar)"/>

    <text x="600" y="135" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" letter-spacing="4" fill="#4f46e5">ACADEMIACOMERCIAL · CERTIFICADO OFICIAL</text>
    <text x="600" y="195" text-anchor="middle" font-family="Georgia, serif" font-size="44" font-weight="bold" fill="#0f172a">Certificado de Finalización</text>
    <text x="600" y="255" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" fill="#475569">Se otorga el presente reconocimiento a</text>

    <text x="600" y="330" text-anchor="middle" font-family="Georgia, serif" font-size="46" font-weight="bold" fill="#312e81">${safeStudent}</text>
    <line x1="300" y1="352" x2="900" y2="352" stroke="#cbd5e1" stroke-width="2"/>

    <text x="600" y="405" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" fill="#475569">Por haber completado todos los módulos y aprobado la evaluación final del programa:</text>
    <text x="600" y="465" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="bold" fill="#0f172a">${safeTitle}</text>
    <text x="600" y="510" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" fill="#64748b">Categoría: ${safeCategory} · Duración: ${safeDuration} · Calificación: ${escapeXml(scoreText)}</text>

    <rect x="140" y="590" width="920" height="130" rx="16" fill="#f8fafc" stroke="#e2e8f0"/>
    <text x="300" y="642" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#64748b">INSTRUCTOR</text>
    <text x="300" y="678" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#0f172a">${safeInstructor}</text>

    <text x="600" y="642" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#64748b">FECHA DE FINALIZACIÓN</text>
    <text x="600" y="678" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#0f172a">${dateText}</text>

    <text x="900" y="642" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#64748b">CÓDIGO DE VERIFICACIÓN</text>
    <text x="900" y="678" text-anchor="middle" font-family="monospace" font-size="18" font-weight="bold" fill="#4f46e5">${safeCode}</text>
  </svg>`;

  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `certificado-${course.id}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

interface CertificateEntry {
  course: Course;
  stats: CourseCompletionStats;
  verificationCode: string;
}

export const CertificatesSection: React.FC = () => {
  const {
    courses,
    enrolledCourseIds,
    studentProgress,
    orders,
    setActiveArea,
    setSelectedClassroomCourseId,
    addToast,
  } = usePlatform();

  const defaultBuyerName = useMemo(() => {
    const latestOrderWithName = orders.find((o) => o.customerName.trim().length > 0);
    return latestOrderWithName?.customerName ?? 'Estudiante Demo';
  }, [orders]);

  const [studentName, setStudentName] = useState(defaultBuyerName);
  const [previewEntry, setPreviewEntry] = useState<CertificateEntry | null>(null);

  const { completedEntries, inProgressEntries } = useMemo(() => {
    const enrolled = courses.filter((c) => enrolledCourseIds.includes(c.id));
    const completed: CertificateEntry[] = [];
    const inProgress: { course: Course; stats: CourseCompletionStats }[] = [];

    enrolled.forEach((course) => {
      const stats = getCourseCompletionStats(course, studentProgress[course.id]);
      if (stats.isCompleted) {
        completed.push({
          course,
          stats,
          verificationCode: buildVerificationCode(course.id, stats.completedAt),
        });
      } else {
        inProgress.push({ course, stats });
      }
    });

    return { completedEntries: completed, inProgressEntries: inProgress };
  }, [courses, enrolledCourseIds, studentProgress]);

  const handleContinueCourse = (courseId: string) => {
    setSelectedClassroomCourseId(courseId);
    setActiveArea('classroom');
  };

  const handleDownload = (entry: CertificateEntry) => {
    downloadCertificateFile(studentName, entry.course, entry.stats, entry.verificationCode);
    addToast(
      'success',
      'Certificado descargado',
      `Se generó el diploma de "${entry.course.title}".`
    );
  };

  if (enrolledCourseIds.length === 0) {
    return (
      <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center max-w-2xl mx-auto my-8 space-y-4 shadow-xs">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
          <Award className="w-8 h-8" />
        </div>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Tus certificados aparecerán aquí
        </h2>
        <p className="text-slate-600 text-sm sm:text-base">
          Adquiere un curso en la Tienda Online, completa todos sus módulos y aprueba la evaluación
          final para desbloquear tu certificado oficial.
        </p>
        <button
          onClick={() => setActiveArea('store')}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-colors"
        >
          <Store className="w-4 h-4" />
          Explorar Cursos en la Tienda
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header & Student Name Customizer */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-lg print:hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold">
              <Award className="w-3.5 h-3.5 text-amber-300" />
              Mis Certificados · Enlazados al Aula Virtual
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Certificados de Cursos Completados
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              Cada certificado se habilita automáticamente cuando completas el 100% de los módulos
              del curso y apruebas su autoevaluación final en el Aula Virtual.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <div className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/10 text-xs">
                <span className="text-slate-300">Certificados obtenidos: </span>
                <strong className="text-emerald-300 font-bold text-sm">
                  {completedEntries.length}
                </strong>
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/10 text-xs">
                <span className="text-slate-300">Cursos en progreso: </span>
                <strong className="text-indigo-200 font-bold text-sm">
                  {inProgressEntries.length}
                </strong>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white text-slate-900 p-5 shadow-xl space-y-2.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-indigo-600" />
                Nombre completo en el certificado
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Tu nombre y apellido"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-[11px] text-slate-500">
                Se utiliza en la vista previa y al descargar tus diplomas.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Earned Certificates */}
      <section className="space-y-4 print:hidden">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            Certificados Disponibles ({completedEntries.length})
          </h2>
        </div>

        {completedEntries.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-slate-900 text-base">
              Aún no has completado ningún curso al 100%
            </h3>
            <p className="text-sm text-slate-600 max-w-lg mx-auto">
              Finaliza todos los módulos y aprueba la evaluación final en el Aula Virtual para que
              tu certificado aparezca aquí automáticamente.
            </p>
            <button
              onClick={() => setActiveArea('classroom')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <GraduationCap className="w-4 h-4" />
              Ir al Aula Virtual
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {completedEntries.map((entry) => (
              <article
                key={entry.course.id}
                className="rounded-2xl bg-white border border-emerald-200 shadow-xs overflow-hidden flex flex-col justify-between"
              >
                {/* Diploma Mini Preview */}
                <div className="p-6 bg-gradient-to-br from-slate-50 via-white to-indigo-50/60 border-b border-slate-200 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Certificado Verificado
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                      {entry.verificationCode}
                    </span>
                  </div>

                  <div className="rounded-2xl border-2 border-indigo-100 bg-white p-5 text-center space-y-2 shadow-2xs">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-600">
                      AcademiaComercial · Diploma de Finalización
                    </p>
                    <p className="font-display text-xl font-extrabold text-slate-900">
                      {studentName.trim() || 'Estudiante Demo'}
                    </p>
                    <p className="text-xs text-slate-500">Completó y aprobó satisfactoriamente:</p>
                    <h3 className="font-display font-bold text-base text-indigo-950 leading-snug">
                      {entry.course.title}
                    </h3>
                    <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-600 pt-2">
                      <span>
                        Instructor: <strong className="text-slate-800">{entry.course.instructor}</strong>
                      </span>
                      <span>·</span>
                      <span>
                        Calificación:{' '}
                        <strong className="text-emerald-700">
                          {entry.stats.scorePercentage !== undefined
                            ? `${entry.stats.scorePercentage}%`
                            : 'Aprobado'}
                        </strong>
                      </span>
                      <span>·</span>
                      <span>{entry.course.duration}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="p-4 bg-white flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-500 inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {entry.stats.completedAt
                      ? `Emitido el ${formatDateTime(entry.stats.completedAt)}`
                      : 'Emitido al completar el curso'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPreviewEntry(entry)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Ver / Imprimir
                    </button>
                    <button
                      onClick={() => handleDownload(entry)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Descargar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* In-Progress Courses Linked to Certification */}
      {inProgressEntries.length > 0 && (
        <section className="space-y-4 print:hidden">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              Cursos en Progreso ({inProgressEntries.length})
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Completa los módulos pendientes y aprueba la autoevaluación para desbloquear su
              certificado.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {inProgressEntries.map(({ course, stats }) => {
              const statusMessage = !stats.allModulesCompleted
                ? `Te faltan ${stats.totalModules - stats.completedModules} módulo(s) por completar`
                : stats.scorePercentage !== undefined && !stats.quizPassed
                  ? `Evaluación: ${stats.scorePercentage}% (necesitas ${course.passingScore}% para aprobar)`
                  : 'Módulos completados · Falta presentar la evaluación final';

              return (
                <div
                  key={course.id}
                  className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div className="flex gap-3.5 items-start">
                    <img
                      src={course.coverImage}
                      alt={course.title}
                      onError={handleCourseImageError}
                      className="w-20 h-16 rounded-xl object-cover shrink-0 border border-slate-200"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <span className="text-[11px] font-semibold text-indigo-700">
                        {course.category}
                      </span>
                      <h3 className="font-display font-bold text-slate-900 text-sm sm:text-base leading-snug line-clamp-2">
                        {course.title}
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium text-slate-600">
                      <span>
                        {stats.completedModules}/{stats.totalModules} módulos completados
                      </span>
                      <span className="font-bold text-slate-800">{stats.modulesPercent}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                        style={{ width: `${stats.modulesPercent}%` }}
                      />
                    </div>
                    <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200/70 rounded-lg px-3 py-1.5 font-medium">
                      {statusMessage}
                    </p>
                  </div>

                  <button
                    onClick={() => handleContinueCourse(course.id)}
                    className="w-full py-2.5 px-4 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <GraduationCap className="w-4 h-4" />
                    Continuar en el Aula Virtual
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Printable Certificate Modal */}
      {previewEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs print:static print:bg-white print:p-0">
          <div className="w-full max-w-3xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden print:shadow-none print:border-none print:max-w-none">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 print:hidden">
              <span className="font-display font-bold text-slate-900 text-sm">
                Vista Previa del Certificado Oficial
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Imprimir / Guardar PDF
                </button>
                <button
                  onClick={() => handleDownload(previewEntry)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  Descargar
                </button>
                <button
                  onClick={() => setPreviewEntry(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
                  aria-label="Cerrar vista previa"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-10 bg-gradient-to-br from-slate-50 to-indigo-50/40 print:bg-white">
              <div className="rounded-2xl border-4 border-indigo-200 bg-white p-8 sm:p-12 text-center space-y-5 shadow-inner">
                <div className="h-2 w-28 bg-gradient-to-r from-indigo-600 to-violet-600 rounded-full mx-auto" />
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-indigo-600">
                  AcademiaComercial · Certificado de Finalización
                </p>
                <p className="text-sm text-slate-500">Se otorga el presente certificado a:</p>
                <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 border-b border-slate-200 pb-4 max-w-lg mx-auto">
                  {studentName.trim() || 'Estudiante Demo'}
                </h3>
                <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
                  Por haber completado satisfactoriamente todos los módulos secuenciales y aprobado
                  la evaluación final del programa:
                </p>
                <p className="font-display text-xl sm:text-2xl font-bold text-indigo-950">
                  {previewEntry.course.title}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-200 text-xs">
                  <div>
                    <p className="uppercase tracking-wider text-slate-400 font-semibold">
                      Instructor
                    </p>
                    <p className="font-bold text-slate-800 mt-1">{previewEntry.course.instructor}</p>
                  </div>
                  <div>
                    <p className="uppercase tracking-wider text-slate-400 font-semibold">
                      Calificación &amp; Duración
                    </p>
                    <p className="font-bold text-emerald-700 mt-1">
                      {previewEntry.stats.scorePercentage !== undefined
                        ? `${previewEntry.stats.scorePercentage}%`
                        : 'Aprobado'}{' '}
                      · {previewEntry.course.duration}
                    </p>
                  </div>
                  <div>
                    <p className="uppercase tracking-wider text-slate-400 font-semibold">
                      Verificación
                    </p>
                    <p className="font-mono font-bold text-indigo-700 mt-1">
                      {previewEntry.verificationCode}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
