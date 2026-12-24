import { useState } from 'react';
import { FileEdit } from 'lucide-react';
import Model from '../../../UI/Model';

const RequestCorrection = ({ isOpen, onClose, report, onSubmit }) => {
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
      setFormError('Audit reason is required to request or apply a service report correction.');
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
      title={`Report Correction (${report.id})`}
      subtitle="Original technician values are preserved in the audit log"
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
            <p className="text-xs font-bold">Request Technician Re-submission</p>
            <p className="text-[11px] opacity-80 mt-0.5">
              Notify {report.technicianName} to re-upload photos or checklist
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
              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
          >
            <p className="text-xs font-bold">Admin Audited Correction</p>
            <p className="text-[11px] opacity-80 mt-0.5">
              Correct report fields while preserving original technician values
            </p>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Panel Condition Observations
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
              Inverter Status Observations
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
              Technician Notes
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
              Recommendations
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
            Flag safety issue / suspected fault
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
            Requires chargeable repair quotation
          </label>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Audit Reason <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={formState.auditReason}
            onChange={(e) => setFormState((s) => ({
              ...s,
              auditReason: e.target.value
            }))}
            placeholder="e.g. Blurry after-wash photo or missing inverter LED note"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#00397F] hover:bg-[#002B61] px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
          >
            {formState.mode === 'request_tech' ? 'Send Correction Request' : 'Save Audited Edit'}
          </button>
        </div>
      </form>
    </Model>
  );
};

export default RequestCorrection;