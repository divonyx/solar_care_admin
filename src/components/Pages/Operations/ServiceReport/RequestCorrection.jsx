import { useState } from 'react';
import { FileEdit } from 'lucide-react';
import Model from '../../../UI/Model';
import { useTranslation } from '../../../../i18n/languageContextValue';

const RequestCorrection = ({ isOpen, onClose, report, onSubmit }) => {
  const { t } = useTranslation();
  const [formState, setFormState] = useState(() => ({
    mode: 'request_tech',
    panelObservations: report?.panelObservations || '',
    inverterObservations: report?.inverterObservations || '',
    technicianNotes: report?.technicianNotes || '',
    recommendations: report?.recommendations || '',
    safetyFlag: Boolean(report?.safetyFlag),
    quotationRequired: Boolean(report?.quotationRequired),
    auditReason: '',
  }));
  const [formError, setFormError] = useState('');

  if (!report) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    if (!formState.auditReason.trim()) {
      setFormError(t('serviceReports.correctionModal.errAuditReason'));
      return;
    }

    onSubmit?.(report.id, {
      mode: formState.mode,
      panelObservations: formState.panelObservations.trim(),
      inverterObservations: formState.inverterObservations.trim(),
      technicianNotes: formState.technicianNotes.trim(),
      recommendations: formState.recommendations.trim(),
      safetyFlag: formState.safetyFlag,
      quotationRequired: formState.quotationRequired,
      auditReason: formState.auditReason.trim(),
    });
    onClose?.();
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={FileEdit}
      title={`${t('serviceReports.correctionModal.title')} (${report.id})`}
      subtitle={t('serviceReports.correctionModal.subtitle')}
      size="lg"
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        {formError && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setFormState((s) => ({
              ...s,
              mode: 'request_tech'
            }))}
            className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${formState.mode === 'request_tech'
              ? 'bg-amber-50 border-amber-300 text-amber-900'
              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            <p className="text-xs font-bold">{t('serviceReports.correctionModal.requestTechTitle')}</p>
            <p className="text-[11px] opacity-80 mt-0.5">
              {t('serviceReports.correctionModal.requestTechDescPrefix')} {report.technicianName} {t('serviceReports.correctionModal.requestTechDescSuffix')}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setFormState((s) => ({
              ...s,
              mode: 'admin_override'
            }))}
            className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${formState.mode === 'admin_override'
              ? 'bg-blue-50 border-blue-300 text-[#00224D]'
              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            <p className="text-xs font-bold">{t('serviceReports.correctionModal.adminOverrideTitle')}</p>
            <p className="text-[11px] opacity-80 mt-0.5">
              {t('serviceReports.correctionModal.adminOverrideDesc')}
            </p>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('serviceReports.view.panelObservations')}
            </label>
            <textarea
              rows={2}
              value={formState.panelObservations}
              onChange={(e) =>
                setFormState((s) => ({
                  ...s,
                  panelObservations: e.target.value
                }))
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs sm:text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('serviceReports.view.inverterObservations')}
            </label>
            <textarea
              rows={2}
              value={formState.inverterObservations}
              onChange={(e) =>
                setFormState((s) => ({
                  ...s,
                  inverterObservations: e.target.value
                }))
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs sm:text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('serviceReports.view.technicianNotes')}
            </label>
            <textarea
              rows={2}
              value={formState.technicianNotes}
              onChange={(e) =>
                setFormState((s) => ({
                  ...s,
                  technicianNotes: e.target.value
                }))
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs sm:text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('bookings.completeModal.recommendations')}
            </label>
            <textarea
              rows={2}
              value={formState.recommendations}
              onChange={(e) =>
                setFormState((s) => ({
                  ...s,
                  recommendations: e.target.value
                }))
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs sm:text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-4 rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs">
          <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={formState.safetyFlag}
              onChange={(e) => setFormState((s) => ({
                ...s,
                safetyFlag: e.target.checked
              }))}
              className="w-4 h-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
            />
            {t('serviceReports.correctionModal.safetyCheckbox')}
          </label>
          <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={formState.quotationRequired}
              onChange={(e) =>
                setFormState((s) => ({
                  ...s,
                  quotationRequired: e.target.checked
                }))
              }
              className="w-4 h-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
            />
            {t('serviceReports.correctionModal.quoteCheckbox')}
          </label>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            {t('serviceReports.correctionModal.auditReasonLabel')} <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={formState.auditReason}
            onChange={(e) => setFormState((s) => ({
              ...s,
              auditReason: e.target.value
            }))}
            placeholder={t('serviceReports.correctionModal.auditReasonPlaceholder')}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
          >
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#00397F] hover:bg-[#002B61] px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
          >
            {formState.mode === 'request_tech' ? t('serviceReports.correctionModal.sendRequestBtn') : t('serviceReports.correctionModal.saveEditBtn')}
          </button>
        </div>
      </form>
    </Model>
  );
};

export default RequestCorrection;