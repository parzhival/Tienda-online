import React, { useState } from 'react';
import {
  Tag,
  Plus,
  Trash2,
  Mail,
  Zap,
  Eye,
  Play,
  CheckCircle2,
  Clock,
  X,
  Save,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { AutomationRule, Coupon, DiscountType } from '../../types/platform';
import {
  formatCurrency,
  formatDateOnly,
  formatDateTime,
  generateId,
  isCouponExpired,
  renderEmailTemplate,
} from '../../utils/formatters';

export const AdminMarketingAutomation: React.FC = () => {
  const {
    coupons,
    saveCoupon,
    toggleCouponActive,
    deleteCoupon,
    automationRules,
    updateAutomationRule,
    triggerAutomationSimulation,
    emailLogs,
    courses,
  } = usePlatform();

  // Coupon form state
  const [newCode, setNewCode] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState<DiscountType>('percentage');
  const [newValue, setNewValue] = useState(15);
  const [newValidUntil, setNewValidUntil] = useState('2027-08-31');
  const [newMinPurchase, setNewMinPurchase] = useState('');

  // Rule preview & edit state
  const [previewRule, setPreviewRule] = useState<AutomationRule | null>(null);
  const [editingRule, setEditingRule] = useState<AutomationRule | null>(null);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    const coupon: Coupon = {
      id: generateId('cpn'),
      code: newCode.trim().toUpperCase(),
      description:
        newDesc.trim() ||
        `Cupón ${newType === 'percentage' ? `${newValue}%` : formatCurrency(newValue)}`,
      type: newType,
      value: Math.max(1, Number(newValue)),
      validUntil: newValidUntil,
      active: true,
      usageCount: 0,
      minPurchase: newMinPurchase ? Number(newMinPurchase) : undefined,
    };
    saveCoupon(coupon);
    setNewCode('');
    setNewDesc('');
    setNewMinPurchase('');
  };

  const sampleVars: Record<string, string> = {
    nombre: 'Carlos Rivera',
    cupon: 'BIENVENIDO20',
    orden: 'ORD-1099',
    curso: courses[0]?.title ?? 'Automatización Comercial y Embudos CRM',
    total: formatCurrency(courses[0]?.price ?? 129),
  };

  return (
    <div className="space-y-8">
      {/* 1. Coupons Management */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5 shadow-xs">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
            <Tag className="w-5 h-5 text-indigo-600" />
            Cupones Promocionales (Descuento % o Monto Fijo)
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Administra códigos promocionales con validación automática de fecha de vigencia en el
            carrito.
          </p>
        </div>

        <form
          onSubmit={handleCreateCoupon}
          className="rounded-xl bg-slate-50 border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
        >
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Código</label>
            <input
              type="text"
              required
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              placeholder="PROMO25"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs uppercase font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Tipo</label>
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as DiscountType)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              <option value="percentage">Porcentaje (%)</option>
              <option value="fixed">Monto fijo ($)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Valor</label>
            <input
              type="number"
              min={1}
              required
              value={newValue}
              onChange={(e) => setNewValue(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Vigente hasta
            </label>
            <input
              type="date"
              required
              value={newValidUntil}
              onChange={(e) => setNewValidUntil(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Compra mín. ($)
            </label>
            <input
              type="number"
              min={0}
              value={newMinPurchase}
              onChange={(e) => setNewMinPurchase(e.target.value)}
              placeholder="Opcional"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            className="py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Crear cupón
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                <th className="py-2.5 pr-4">Código</th>
                <th className="py-2.5 pr-4">Descuento</th>
                <th className="py-2.5 pr-4">Vigencia</th>
                <th className="py-2.5 pr-4">Usos</th>
                <th className="py-2.5 pr-4">Estado</th>
                <th className="py-2.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {coupons.map((cp) => {
                const expired = isCouponExpired(cp.validUntil);
                return (
                  <tr key={cp.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4">
                      <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-1 rounded-md text-xs">
                        {cp.code}
                      </span>
                      <p className="text-xs text-slate-500 mt-1">{cp.description}</p>
                    </td>
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      {cp.type === 'percentage' ? `${cp.value}%` : formatCurrency(cp.value)}
                      {cp.minPurchase && (
                        <span className="block text-[11px] text-slate-500 font-normal">
                          Mín: {formatCurrency(cp.minPurchase)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600">
                      {formatDateOnly(cp.validUntil)}
                    </td>
                    <td className="py-3 pr-4 text-xs font-semibold text-slate-700">
                      {cp.usageCount}
                    </td>
                    <td className="py-3 pr-4">
                      {expired ? (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700">
                          Expirado
                        </span>
                      ) : cp.active ? (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                          Vigente
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-700">
                          Pausado
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-right space-x-2">
                      <button
                        onClick={() => toggleCouponActive(cp.id)}
                        className="text-xs font-semibold text-indigo-700 hover:underline"
                      >
                        {cp.active ? 'Pausar' : 'Activar'}
                      </button>
                      <button
                        onClick={() => deleteCoupon(cp.id)}
                        className="text-xs font-semibold text-rose-600 hover:underline inline-flex items-center gap-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Email Automation Rules Configurator */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5 shadow-xs">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            Configurador de Flujos Automáticos de Correo
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Activa, edita plantillas, previsualiza el mensaje y dispara pruebas de cada regla
            comercial.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {automationRules.map((rule) => (
            <div
              key={rule.id}
              className={`rounded-2xl border p-4 sm:p-5 space-y-3 transition-all ${
                rule.enabled
                  ? 'border-indigo-200 bg-indigo-50/25'
                  : 'border-slate-200 bg-slate-50/60 opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                    <Clock className="w-3 h-3" /> {rule.delayLabel}
                  </span>
                  <h3 className="font-display font-bold text-slate-900 text-base mt-0.5">
                    {rule.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">{rule.description}</p>
                </div>

                <label className="inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={rule.enabled}
                    onChange={() => updateAutomationRule({ ...rule, enabled: !rule.enabled })}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-5 bg-slate-300 peer-checked:bg-emerald-600 rounded-full relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
                </label>
              </div>

              <div className="rounded-xl bg-white border border-slate-200 p-3 text-xs">
                <p className="text-slate-500 font-semibold">Asunto configurado:</p>
                <p className="text-slate-900 font-medium mt-0.5 truncate">{rule.subject}</p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={() => setPreviewRule(rule)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Vista previa
                </button>
                <button
                  onClick={() => setEditingRule(structuredClone(rule))}
                  className="px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold"
                >
                  Editar plantilla
                </button>
                <button
                  onClick={() => triggerAutomationSimulation(rule.id)}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 ml-auto"
                >
                  <Play className="w-3.5 h-3.5" />
                  Simular disparo
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Email Automation Log / Simulator Feed */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
              <Mail className="w-5 h-5 text-indigo-600" />
              Registro y Simulador de Correos Disparados ({emailLogs.length})
            </h2>
            <p className="text-sm text-slate-600">
              Cada registro de lead, compra, abandono de carrito o prueba manual aparece aquí en
              tiempo real.
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {emailLogs.map((log) => {
            const expanded = expandedLogId === log.id;
            return (
              <div
                key={log.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 overflow-hidden"
              >
                <button
                  onClick={() => setExpandedLogId(expanded ? null : log.id)}
                  className="w-full text-left p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-100/70 transition-colors"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          log.status === 'Enviado'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {log.status}
                      </span>
                      {log.isSimulation && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                          Simulación
                        </span>
                      )}
                      <span className="text-xs font-semibold text-slate-700">{log.ruleName}</span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 truncate">{log.subject}</p>
                    <p className="text-xs text-slate-500">
                      Para: <strong>{log.recipientName}</strong> ({log.recipientEmail})
                    </p>
                  </div>
                  <span className="text-xs text-slate-500 shrink-0">
                    {formatDateTime(log.sentAt)}
                  </span>
                </button>

                {expanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-200 bg-white text-xs sm:text-sm text-slate-700 whitespace-pre-line">
                    {log.bodyPreview}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Template Preview Modal */}
      {previewRule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="font-display font-bold text-slate-900">
                Vista previa: {previewRule.name}
              </h3>
              <button
                onClick={() => setPreviewRule(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="rounded-xl border border-slate-200 p-4 bg-slate-50 space-y-2 text-sm">
                <p className="text-xs text-slate-500">
                  <strong>Para:</strong> {sampleVars.nombre} (carlos.rivera@ejemplo.com)
                </p>
                <p className="text-xs text-slate-500">
                  <strong>Disparador:</strong> {previewRule.delayLabel}
                </p>
                <p className="font-bold text-slate-900 pt-1 border-t border-slate-200">
                  Asunto: {renderEmailTemplate(previewRule.subject, sampleVars)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 p-4 bg-white text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                {renderEmailTemplate(previewRule.bodyTemplate, sampleVars)}
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    triggerAutomationSimulation(previewRule.id);
                    setPreviewRule(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
                >
                  Simular envío ahora
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Template Edit Modal */}
      {editingRule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateAutomationRule(editingRule);
              setEditingRule(null);
            }}
            className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="font-display font-bold text-slate-900">
                Editar plantilla: {editingRule.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingRule(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ventana de envío / Retardo
                </label>
                <input
                  type="text"
                  value={editingRule.delayLabel}
                  onChange={(e) =>
                    setEditingRule({ ...editingRule, delayLabel: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Asunto</label>
                <input
                  type="text"
                  required
                  value={editingRule.subject}
                  onChange={(e) => setEditingRule({ ...editingRule, subject: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cuerpo del correo (variables: {'{{nombre}}'}, {'{{curso}}'}, {'{{total}}'},{' '}
                  {'{{cupon}}'}, {'{{orden}}'})
                </label>
                <textarea
                  rows={6}
                  required
                  value={editingRule.bodyTemplate}
                  onChange={(e) =>
                    setEditingRule({ ...editingRule, bodyTemplate: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingRule(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 inline-flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  Guardar regla
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
