import { useState } from 'react';
import { Sun } from 'lucide-react';
import Model from '../../../UI/Model';

const EditSite = ({ isOpen, onClose, installation, onSave }) => {
  const [formState, setFormState] = useState(() => ({
    installationType: installation?.installationType || 'Residential',
    capacityKw: installation?.capacityKw || '',
    panelBrand: installation?.panelBrand || '',
    panelModel: installation?.panelModel || '',
    inverterMake: installation?.inverterMake || '',
    installationDate: installation?.installationDate || '',
    roofType: installation?.roofType || '',
    accessNotes: installation?.accessNotes || '',
    status: installation?.status || 'Active',
    auditNote: '',
  }));
  const [formError, setFormError] = useState('');

  if (!installation) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    if (!formState.auditNote.trim()) {
      setFormError('Audit trail note is required when updating installation specifications.');
      return;
    }

    onSave?.(
      {
        installationType: formState.installationType,
        capacityKw: formState.capacityKw.trim(),
        panelBrand: formState.panelBrand.trim(),
        panelModel: formState.panelModel.trim(),
        inverterMake: formState.inverterMake.trim(),
        installationDate: formState.installationDate,
        roofType: formState.roofType.trim(),
        accessNotes: formState.accessNotes.trim(),
        status: formState.status,
        auditNote: formState.auditNote.trim(),
      },
      installation.id
    );
    onClose?.();
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={Sun}
      title={`Edit Solar Installation (${installation.id})`}
      subtitle={`${installation.customerName} · ${installation.propertyName} (Panel count changes require approval workflow)`}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {formError && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
            {formError}
          </div>
        )}

        <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900">
          Current contracted panel count: <strong>{installation.panelCount} panels</strong>. Per
          PRD 3.3, panel count changes cannot be silently edited here — review them in the{' '}
          <strong>Panel Change Requests</strong> tab to calculate price impact.
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Installation Type
            </label>
            <select
              value={formState.installationType}
              onChange={(e) => setFormState((s) => ({ ...s, installationType: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="Residential">Residential</option>
              <option value="Industrial">Industrial</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Capacity (kW)</label>
            <input
              type="text"
              value={formState.capacityKw}
              onChange={(e) => setFormState((s) => ({ ...s, capacityKw: e.target.value }))}
              placeholder="e.g. 8.1 kW"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
            <select
              value={formState.status}
              onChange={(e) => setFormState((s) => ({ ...s, status: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Panel Brand</label>
            <input
              type="text"
              value={formState.panelBrand}
              onChange={(e) => setFormState((s) => ({ ...s, panelBrand: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Panel Model</label>
            <input
              type="text"
              value={formState.panelModel}
              onChange={(e) => setFormState((s) => ({ ...s, panelModel: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Inverter Make</label>
            <input
              type="text"
              value={formState.inverterMake}
              onChange={(e) => setFormState((s) => ({ ...s, inverterMake: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Installation Date
            </label>
            <input
              type="date"
              value={formState.installationDate}
              onChange={(e) => setFormState((s) => ({ ...s, installationDate: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Roof / Site Type
            </label>
            <input
              type="text"
              value={formState.roofType}
              onChange={(e) => setFormState((s) => ({ ...s, roofType: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Access Notes</label>
          <textarea
            rows={2}
            value={formState.accessNotes}
            onChange={(e) => setFormState((s) => ({ ...s, accessNotes: e.target.value }))}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs sm:text-sm focus:border-[#00397F] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Audit Trail Note <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={formState.auditNote}
            onChange={(e) => setFormState((s) => ({ ...s, auditNote: e.target.value }))}
            placeholder="Reason for updating technical specifications"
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
            Save Installation
          </button>
        </div>
      </form>
    </Model>
  );
};

export default EditSite;
