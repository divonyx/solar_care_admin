import { useState } from 'react';
import { UserCog, UserPlus } from 'lucide-react';
import Model from '../../../UI/Model';

const SERVICE_ZONES = ['Adajan', 'Vesu', 'Piplod', 'Katargam', 'Varachha', 'GIDC Sachin'];

const EMPTY_FORM = {
  name: '',
  mobile: '+91 ',
  email: '',
  assignedArea: 'Adajan',
  skills: 'Residential Cleaning, Inverter Status Check',
  workingHours: '08:30 AM – 06:00 PM',
  dailyCapacity: 6,
  availability: 'Available',
  status: 'Active',
  address: '',
  emergencyContact: '',
  auditNote: '',
};


const AddTechnician = ({ isOpen, onClose, technician = null, onSave }) => {
  const isEdit = Boolean(technician);

  const [formState, setFormState] = useState(() =>
    technician
      ? {
        name: technician.name || '',
        mobile: technician.mobile || '+91 ',
        email: technician.email || '',
        assignedArea: technician.assignedArea || 'Adajan',
        skills: Array.isArray(technician.skills)
          ? technician.skills.join(', ')
          : technician.skills || '',
        workingHours: technician.workingHours || '08:30 AM – 06:00 PM',
        dailyCapacity: technician.dailyCapacity ?? 6,
        availability: technician.availability || 'Available',
        status: technician.status || 'Active',
        address: technician.address || '',
        emergencyContact: technician.emergencyContact || '',
        auditNote: '',
      }
      : EMPTY_FORM
  );
  const [formError, setFormError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    if (!formState.name.trim()) {
      setFormError('Technician name is required.');
      return;
    }
    if (formState.mobile.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }

    onSave?.(
      {
        ...formState,
        name: formState.name.trim(),
        mobile: formState.mobile.trim(),
        email: formState.email.trim(),
        assignedArea: formState.assignedArea,
        skills: formState.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        workingHours: formState.workingHours.trim(),
        dailyCapacity: Math.max(1, Number(formState.dailyCapacity) || 6),
        address: formState.address.trim(),
        emergencyContact: formState.emergencyContact.trim(),
        auditNote: formState.auditNote.trim(),
      },
      technician?.id || null
    );
    onClose?.();
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={isEdit ? UserCog : UserPlus}
      title={isEdit ? `Edit Technician (${technician.id})` : 'Add New Technician'}
      subtitle="Manage technician profile, service area, skills, working hours & availability"
      size="lg"
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-3.5"
      >
        {formError && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Technician Name *
            </label>
            <input
              type="text"
              value={formState.name}
              onChange={(e) => setFormState((s) => ({
                ...s,
                name: e.target.value
              }))}
              placeholder="e.g. Karan Patel"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Mobile Number *
            </label>
            <input
              type="tel"
              value={formState.mobile}
              onChange={(e) => setFormState((s) => ({
                ...s,
                mobile: e.target.value
              }))}
              placeholder="+91 98250 11223"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={formState.email}
              onChange={(e) => setFormState((s) => ({
                ...s,
                email: e.target.value
              }))}
              placeholder="tech@solarcare.in"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Assigned Service Area
            </label>
            <select
              value={formState.assignedArea}
              onChange={(e) => setFormState((s) => ({
                ...s,
                assignedArea: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              {SERVICE_ZONES.map((zone) => (
                <option key={zone} value={zone}>
                  {zone}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Working Hours</label>
            <input
              type="text"
              value={formState.workingHours}
              onChange={(e) => setFormState((s) => ({
                ...s,
                workingHours: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Daily Capacity
            </label>
            <input
              type="number"
              min={1}
              max={15}
              value={formState.dailyCapacity}
              onChange={(e) => setFormState((s) => ({
                ...s,
                dailyCapacity: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Availability Status
            </label>
            <select
              value={formState.availability}
              onChange={(e) => setFormState((s) => ({
                ...s,
                availability: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="Available">Available</option>
              <option value="Busy">Busy</option>
              <option value="On Field">On Field</option>
              <option value="Off Duty">Off Duty</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Skills (comma-separated)
            </label>
            <input
              type="text"
              value={formState.skills}
              onChange={(e) => setFormState((s) => ({
                ...s,
                skills: e.target.value
              }))}
              placeholder="Residential, Industrial Harness, Inverter Check"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Account Status
            </label>
            <select
              value={formState.status}
              onChange={(e) => setFormState((s) => ({
                ...s,
                status: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Home Base / City</label>
            <input
              type="text"
              value={formState.address}
              onChange={(e) => setFormState((s) => ({
                ...s,
                address: e.target.value
              }))}
              placeholder="e.g. Adajan, Surat"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Emergency Contact
            </label>
            <input
              type="text"
              value={formState.emergencyContact}
              onChange={(e) => setFormState((s) => ({
                ...s,
                emergencyContact: e.target.value
              }))}
              placeholder="+91 ..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Audit Note</label>
          <input
            type="text"
            value={formState.auditNote}
            onChange={(e) => setFormState((s) => ({
              ...s,
              auditNote: e.target.value
            }))}
            placeholder="Reason for profile or service area change"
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
            {isEdit ? 'Save Changes' : 'Add Technician'}
          </button>
        </div>
      </form>
    </Model>
  );
};

export default AddTechnician;