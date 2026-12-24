import { useState } from 'react';
import { Building2 } from 'lucide-react';
import Model from '../../../UI/Model';

const EditProperty = ({ isOpen, onClose, property, onSave }) => {
  const [formState, setFormState] = useState(() => ({
    siteName: property?.siteName || '',
    propertyType: property?.propertyType || 'Residential',
    address: property?.address || '',
    locality: property?.locality || '',
    landmark: property?.landmark || '',
    city: property?.city || 'Surat',
    pinCode: property?.pinCode || '',
    gpsCoords: property?.gpsCoords || '',
    contactPerson: property?.contactPerson || '',
    contactPhone: property?.contactPhone || '',
    accessNotes: property?.accessNotes || '',
    isDefault: Boolean(property?.isDefault),
    status: property?.status || 'Active',
    auditNote: '',
  }));
  const [formError, setFormError] = useState('');

  if (!property) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    if (!formState.siteName.trim()) {
      setFormError('Property / site name is required.');
      return;
    }
    if (!formState.address.trim()) {
      setFormError('Full address is required.');
      return;
    }
    if (!formState.auditNote.trim()) {
      setFormError('Audit trail note is required when editing a property on behalf of a customer.');
      return;
    }

    onSave?.(
      {
        siteName: formState.siteName.trim(),
        propertyType: formState.propertyType,
        address: formState.address.trim(),
        locality: formState.locality.trim(),
        landmark: formState.landmark.trim(),
        city: formState.city,
        pinCode: formState.pinCode.trim(),
        gpsCoords: formState.gpsCoords.trim(),
        contactPerson: formState.contactPerson.trim(),
        contactPhone: formState.contactPhone.trim(),
        accessNotes: formState.accessNotes.trim(),
        isDefault: formState.isDefault,
        status: formState.status,
        auditNote: formState.auditNote.trim(),
      },
      property.id
    );
    onClose?.();
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={Building2}
      title={`Edit Property (${property.id})`}
      subtitle={`Update ${property.customerName}'s property details with mandatory audit trail`}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {formError && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Property / Site Name *
            </label>
            <input
              type="text"
              value={formState.siteName}
              onChange={(e) => setFormState((s) => ({ ...s, siteName: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Property Type</label>
            <select
              value={formState.propertyType}
              onChange={(e) => setFormState((s) => ({ ...s, propertyType: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="Residential">Residential</option>
              <option value="Industrial">Industrial</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Full Address *</label>
          <input
            type="text"
            value={formState.address}
            onChange={(e) => setFormState((s) => ({ ...s, address: e.target.value }))}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Locality / Zone</label>
            <input
              type="text"
              value={formState.locality}
              onChange={(e) => setFormState((s) => ({ ...s, locality: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">City</label>
            <select
              value={formState.city}
              onChange={(e) => setFormState((s) => ({ ...s, city: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="Surat">Surat</option>
              <option value="Vadodara">Vadodara</option>
              <option value="Ahmedabad">Ahmedabad</option>
              <option value="Rajkot">Rajkot</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">PIN Code</label>
            <input
              type="text"
              value={formState.pinCode}
              onChange={(e) => setFormState((s) => ({ ...s, pinCode: e.target.value }))}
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Landmark</label>
            <input
              type="text"
              value={formState.landmark}
              onChange={(e) => setFormState((s) => ({ ...s, landmark: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              GPS Coordinates (lat, lng)
            </label>
            <input
              type="text"
              value={formState.gpsCoords}
              onChange={(e) => setFormState((s) => ({ ...s, gpsCoords: e.target.value }))}
              placeholder="21.1959, 72.7933"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Contact Person</label>
            <input
              type="text"
              value={formState.contactPerson}
              onChange={(e) => setFormState((s) => ({ ...s, contactPerson: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Site Contact Phone
            </label>
            <input
              type="tel"
              value={formState.contactPhone}
              onChange={(e) => setFormState((s) => ({ ...s, contactPhone: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Access Instructions
          </label>
          <textarea
            rows={2}
            value={formState.accessNotes}
            onChange={(e) => setFormState((s) => ({ ...s, accessNotes: e.target.value }))}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs sm:text-sm focus:border-[#00397F] focus:outline-none"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={formState.isDefault}
            onChange={(e) => setFormState((s) => ({ ...s, isDefault: e.target.checked }))}
            className="w-4 h-4 rounded border-slate-300 text-[#00397F] focus:ring-[#00397F]"
          />
          Set as customer default service address
        </label>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Audit Trail Note <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={formState.auditNote}
            onChange={(e) => setFormState((s) => ({ ...s, auditNote: e.target.value }))}
            placeholder="Reason for updating property details on behalf of customer"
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
            Save Property
          </button>
        </div>
      </form>
    </Model>
  );
};

export default EditProperty;
