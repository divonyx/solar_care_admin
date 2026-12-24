import { useState } from 'react';
import { UserCog, UserPlus } from 'lucide-react';
import Model from '../../../UI/Model';

const ROLES = ['Administrator', 'Operations Manager', 'Finance / Support', 'Supervisor'];

const EMPTY_FORM = {
  name: '',
  email: '',
  mobile: '+91 ',
  role: 'Operations Manager',
  department: 'Operations & Dispatch',
  assignedZone: 'All Zones',
  twoFactorEnabled: true,
  status: 'Active',
};

/**
 * Add / Edit Staff & Admin User Modal built on UI/Model.
 */
const AddStaff = ({ isOpen, onClose, staff = null, onSave }) => {
  const isEdit = Boolean(staff);

  const [formState, setFormState] = useState(() =>
    staff
      ? {
          name: staff.name || '',
          email: staff.email || '',
          mobile: staff.mobile || '+91 ',
          role: staff.role || 'Operations Manager',
          department: staff.department || 'Operations & Dispatch',
          assignedZone: staff.assignedZone || 'All Zones',
          twoFactorEnabled: Boolean(staff.twoFactorEnabled),
          status: staff.status || 'Active',
        }
      : EMPTY_FORM
  );
  const [formError, setFormError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    if (!formState.name.trim()) {
      setFormError('Staff full name is required.');
      return;
    }
    if (!formState.email.trim()) {
      setFormError('Staff email is required.');
      return;
    }
    if (formState.mobile.replace(/\D/g, '').length < 10) {
      setFormError('Valid 10-digit mobile number is required.');
      return;
    }

    onSave?.(
      {
        ...formState,
        name: formState.name.trim(),
        email: formState.email.trim(),
        mobile: formState.mobile.trim(),
        department: formState.department.trim(),
      },
      staff?.id || null
    );
    onClose?.();
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={isEdit ? UserCog : UserPlus}
      title={isEdit ? `Edit Staff (${staff.id})` : 'Add Staff Member'}
      subtitle="Configure staff login profile, assigned role & permission scope"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {formError && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              value={formState.name}
              onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
              placeholder="e.g. Ankit Deshmukh"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Work Email *
            </label>
            <input
              type="email"
              value={formState.email}
              onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
              placeholder="staff@solarcare.in"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Mobile Number *
            </label>
            <input
              type="tel"
              value={formState.mobile}
              onChange={(e) => setFormState((s) => ({ ...s, mobile: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Assigned Role</label>
            <select
              value={formState.role}
              onChange={(e) => setFormState((s) => ({ ...s, role: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
            <input
              type="text"
              value={formState.department}
              onChange={(e) => setFormState((s) => ({ ...s, department: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Zone Scope</label>
            <select
              value={formState.assignedZone}
              onChange={(e) => setFormState((s) => ({ ...s, assignedZone: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="All Zones">All Zones</option>
              <option value="Surat South">Surat South</option>
              <option value="Surat North">Surat North</option>
              <option value="Vadodara & Ahmedabad">Vadodara & Ahmedabad</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Account Status</label>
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

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={formState.twoFactorEnabled}
            onChange={(e) => setFormState((s) => ({ ...s, twoFactorEnabled: e.target.checked }))}
            className="rounded border-slate-300 text-[#00397F]"
          />
          <span>Enforce Two-Factor Authentication (2FA) on login</span>
        </label>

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
            {isEdit ? 'Save Changes' : 'Add Staff'}
          </button>
        </div>
      </form>
    </Model>
  );
};

export default AddStaff;
