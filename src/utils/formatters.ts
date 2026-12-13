import type { SyntheticEvent } from 'react';
import { COVER_PRESETS } from '../data/seedData';
import type { Course, StudentProgress } from '../types/platform';

export interface CourseCompletionStats {
  completedModules: number;
  totalModules: number;
  modulesPercent: number;
  allModulesCompleted: boolean;
  quizPassed: boolean;
  isCompleted: boolean;
  scorePercentage?: number;
  completedAt?: string;
}

export function getCourseCompletionStats(
  course: Course,
  progress?: StudentProgress
): CourseCompletionStats {
  const completedIds = progress?.completedModuleIds ?? [];
  const totalModules = course.modules.length;
  const completedModules = course.modules.filter((m) => completedIds.includes(m.id)).length;
  const modulesPercent =
    totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;
  const allModulesCompleted = totalModules > 0 && completedModules === totalModules;
  const hasQuiz = course.quiz.length > 0;
  const quizPassed = hasQuiz ? Boolean(progress?.quizAttempt?.passed) : allModulesCompleted;
  const isCompleted = allModulesCompleted && quizPassed;

  return {
    completedModules,
    totalModules,
    modulesPercent,
    allModulesCompleted,
    quizPassed,
    isCompleted,
    scorePercentage: progress?.quizAttempt?.scorePercentage,
    completedAt: progress?.quizAttempt?.completedAt,
  };
}

export function handleCourseImageError(event: SyntheticEvent<HTMLImageElement>): void {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = COVER_PRESETS[0].url;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDateTime(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function formatDateOnly(dateString: string): string {
  try {
    const [y, m, d] = dateString.split('-').map(Number);
    if (!y || !m || !d) return dateString;
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(y, m - 1, d));
  } catch {
    return dateString;
  }
}

export function isCouponExpired(validUntil: string): boolean {
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate()
  ).padStart(2, '0')}`;
  return validUntil < todayStr;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function renderEmailTemplate(
  template: string,
  vars: Record<string, string>
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => vars[key] ?? `{{${key}}}`);
}

export function getEmbeddableVideoInfo(url: string): {
  mode: 'youtube' | 'mp4' | 'interactive-demo';
  embedUrl?: string;
} {
  const trimmed = url.trim();
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch) {
    return {
      mode: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}`,
    };
  }
  if (/\.mp4(\?.*)?$/i.test(trimmed) || trimmed.startsWith('blob:')) {
    return {
      mode: 'mp4',
      embedUrl: trimmed,
    };
  }
  return { mode: 'interactive-demo' };
}

export function downloadModulePdfGuide(
  courseTitle: string,
  moduleTitle: string,
  pdfTitle: string,
  summary: string,
  keyPoints: string[]
): void {
  const content = [
    `PLATAFORMA E-COMMERCE DE CURSOS ONLINE`,
    `============================================================`,
    `Curso: ${courseTitle}`,
    `Módulo: ${moduleTitle}`,
    `Documento: ${pdfTitle}`,
    ``,
    `RESUMEN EJECUTIVO`,
    `------------------------------------------------------------`,
    summary,
    ``,
    `PUNTOS CLAVE Y CHECKLIST OPERATIVO`,
    `------------------------------------------------------------`,
    ...keyPoints.map((pt, idx) => `${idx + 1}. ${pt}`),
    ``,
    `Generado desde el Aula Virtual.`,
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${pdfTitle.toLowerCase().replace(/[^a-z0-9]+/gi, '-')}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
