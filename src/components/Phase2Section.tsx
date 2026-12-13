import React, { useState } from 'react';
import {
  Sparkles,
  Award,
  Share2,
  Copy,
  CheckCircle2,
  Printer,
  Lock,
  TrendingUp,
  Users,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';

export const Phase2Section: React.FC = () => {
  const { courses, enrolledCourseIds, studentProgress, setActiveArea } = usePlatform();
  const [copiedLink, setCopiedLink] = useState(false);

  const passedCourses = courses.filter(
    (c) => enrolledCourseIds.includes(c.id) && studentProgress[c.id]?.quizAttempt?.passed
  );

  const previewCourse = passedCourses[0] ?? courses[0];
  const sampleScore =
    passedCourses[0] && studentProgress[passedCourses[0].id]?.quizAttempt
      ? studentProgress[passedCourses[0].id]?.quizAttempt?.scorePercentage
      : 92;

  const referralUrl = 'https://academiacomercial.demo/?ref=SOCIO-2026';

  const handleCopy = () => {
    navigator.clipboard?.writeText(referralUrl).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="space-y-8">
      {/* Phase 2 Roadmap Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-amber-50 via-white to-indigo-50 border border-amber-200/80 p-6 sm:p-8 space-y-3 shadow-xs">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          Próximamente / Fase 2 · Funcionalidades Secundarias (No bloqueantes)
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
          Expansión de Certificación y Crecimiento por Afiliados
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-3xl">
          Esta vista presenta la estructura base planificada para la Fase 2 de la plataforma. Las
          operaciones principales de Tienda, Aula Virtual y Automatización Comercial ya funcionan de
          forma completa e independiente.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. PDF Certificate Preview */}
        <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                    Próximamente · Módulo Fase 2
                  </span>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Emisión de Certificado en PDF al Aprobar
                  </h2>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                Vista previa UI
              </span>
            </div>

            <p className="text-sm text-slate-600">
              Al aprobar la autoevaluación en el Aula Virtual, el sistema generará un diploma PDF con
              código QR de verificación y firma digital.
            </p>

            {/* Diploma Visual Mockup */}
            <div className="rounded-2xl border-2 border-dashed border-indigo-200 bg-gradient-to-br from-slate-50 to-indigo-50/40 p-6 text-center space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-600">
                Certificado de Finalización (Prototipo)
              </p>
              <h3 className="font-display text-xl font-extrabold text-slate-900">
                Estudiante Demo
              </h3>
              <p className="text-xs text-slate-600">
                Completó y aprobó satisfactoriamente el programa:
              </p>
              <p className="font-display font-bold text-base text-indigo-900">
                {previewCourse?.title}
              </p>
              <div className="flex items-center justify-center gap-4 text-xs text-slate-600 pt-2">
                <span>
                  Calificación: <strong className="text-emerald-700">{sampleScore}%</strong>
                </span>
                <span>·</span>
                <span>ID Verificación: CERT-2026-DEMO</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            {passedCourses.length > 0 ? (
              <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Elegible en {passedCourses.length} curso(s) aprobado(s)
              </span>
            ) : (
              <span className="text-xs text-slate-500 inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                Aprueba una autoevaluación en el Aula para probar elegibilidad
              </span>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => setActiveArea('classroom')}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Ir al Aula
              </button>
              <button
                onClick={() => window.print()}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir vista previa
              </button>
            </div>
          </div>
        </section>

        {/* 2. Affiliates & Referrals Program */}
        <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Share2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                    Próximamente · Módulo Fase 2
                  </span>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Programa de Afiliados y Referidos
                  </h2>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                Estructura Base
              </span>
            </div>

            <p className="text-sm text-slate-600">
              Permitirá a estudiantes y socios compartir enlaces de referido con atribución
              automática de comisiones sobre ventas confirmadas.
            </p>

            {/* Referral link box */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Enlace único de referido (maqueta)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={referralUrl}
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-700"
                />
                <button
                  onClick={handleCopy}
                  className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-800"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedLink ? 'Copiado' : 'Copiar'}
                </button>
              </div>
            </div>

            {/* Tiers mockup */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-slate-200 p-3 bg-slate-50/70">
                <p className="text-xs font-semibold text-slate-500">Nivel Bronce</p>
                <p className="font-display text-lg font-extrabold text-slate-900 mt-0.5">15%</p>
                <p className="text-[11px] text-slate-500">1–10 ventas</p>
              </div>
              <div className="rounded-xl border border-indigo-200 p-3 bg-indigo-50/50">
                <p className="text-xs font-semibold text-indigo-700">Nivel Plata</p>
                <p className="font-display text-lg font-extrabold text-indigo-900 mt-0.5">20%</p>
                <p className="text-[11px] text-indigo-700">11–30 ventas</p>
              </div>
              <div className="rounded-xl border border-amber-200 p-3 bg-amber-50/60">
                <p className="text-xs font-semibold text-amber-800">Nivel Oro</p>
                <p className="font-display text-lg font-extrabold text-amber-900 mt-0.5">25%</p>
                <p className="text-[11px] text-amber-800">+30 ventas</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-4 h-4 text-slate-400" />
              Portal de afiliados en hoja de ruta
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
              <TrendingUp className="w-4 h-4" />
              Liquidaciones automáticas Fase 2
            </span>
          </div>
        </section>
      </div>
    </div>
  );
};
