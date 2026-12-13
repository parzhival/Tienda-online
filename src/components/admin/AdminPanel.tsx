import React, { useState } from 'react';
import { BookOpen, Zap, BarChart3 } from 'lucide-react';
import { AdminCoursesManager } from './AdminCoursesManager';
import { AdminMarketingAutomation } from './AdminMarketingAutomation';
import { AdminMetricsDashboard } from './AdminMetricsDashboard';

type AdminTab = 'metrics' | 'courses' | 'marketing';

export const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('metrics');

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'metrics',
      label: 'Métricas Comerciales',
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      id: 'courses',
      label: 'Cursos, Módulos y Quiz',
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: 'marketing',
      label: 'Marketing y Automatización',
      icon: <Zap className="w-4 h-4" />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-slate-900 text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
            Panel de Administración
          </span>
          <h1 className="font-display text-2xl font-bold mt-0.5">
            Gestión Académica y Automatización Comercial
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Controla tu catálogo, cupones, reglas de correo automático e indicadores de negocio.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-slate-800 p-1.5 rounded-xl border border-slate-700">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'metrics' && <AdminMetricsDashboard />}
      {activeTab === 'courses' && <AdminCoursesManager />}
      {activeTab === 'marketing' && <AdminMarketingAutomation />}
    </div>
  );
};
