import { useState } from 'react';
import { UserCog, UserPlus } from 'lucide-react';
import Model from '../../../UI/Model';

const EMPTY_FORM = {
  name: '',
  mobile: '+91 ',
  email: '',
  preferredLanguage: 'English',
  city: 'Surat',
  zone: '',
  status: 'Active',
  auditNote: '',
};


const AddCustomer = ({ isOpen, onClose, customer = null, onSave }) => {
  const isEdit = Boolean(customer);

  const [formState, setFormState] = useState(() => {
    if (!customer) return EMPTY_FORM;
    return {
      name: customer.name || '',
      mobile: customer.mobile || '+91 ',
      email: customer.email || '',
      preferredLanguage: customer.preferredLanguage || 'English',
      city: customer.city || 'Surat',
      zone: customer.zone || '',
      status: customer.status || 'Active',
      auditNote: '',
    };
  });
  const [formError, setFormError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    if (!formState.name.trim()) {
      setFormError('Customer full name is required.');
      return;
    }
    if (formState.mobile.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!formState.auditNote.trim()) {
      setFormError('Audit trail note is required.');
      return;
    }

    onSave?.(
      {
        name: formState.name.trim(),
        mobile: formState.mobile.trim(),
        email: formState.email.trim(),
        preferredLanguage: formState.preferredLanguage,
        city: formState.city,
        zone: formState.zone.trim(),
        status: formState.status,
        auditNote: formState.auditNote.trim(),
      },
      customer?.id || null
    );
    onClose?.();
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={isEdit ? UserCog : UserPlus}
      title={isEdit ? `Edit Customer (${customer.id})` : 'Create Customer Manually'}
      subtitle={
        isEdit
          ? 'Update registered customer personal details with mandatory audit trail'
          : 'Register a customer profile manually on their behalf (properties & solar systems are managed in their own modules)'
      }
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
            <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              value={formState.name}
              onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
              placeholder="e.g. Rahul Patel"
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
              onChange={(e) => setFormState((s) => ({ ...s, mobile: e.target.value }))}
              placeholder="+91 98765 43210"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Email (Optional)
            </label>
            <input
              type="email"
              value={formState.email}
              onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
              placeholder="customer@email.com"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Preferred Language
            </label>
            <select
              value={formState.preferredLanguage}
              onChange={(e) => setFormState((s) => ({ ...s, preferredLanguage: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="English">English</option>
              <option value="Gujarati">Gujarati</option>
              <option value="Hindi">Hindi</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Locality / Service Zone
            </label>
            <input
              type="text"
              value={formState.zone}
              onChange={(e) => setFormState((s) => ({ ...s, zone: e.target.value }))}
              placeholder="e.g. Adajan"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Account Status</label>
            <select
              value={formState.status}
              onChange={(e) => setFormState((s) => ({ ...s, status: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Audit Trail Note <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={formState.auditNote}
            onChange={(e) => setFormState((s) => ({ ...s, auditNote: e.target.value }))}
            placeholder={
              isEdit
                ? 'Reason for updating customer record on their behalf'
                : 'e.g. Walk-in / phone onboarding requested by customer'
            }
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
            {isEdit ? 'Save Changes' : 'Create Customer'}
          </button>
        </div>
      </form>
    </Model>
  );
};

export default AddCustomer;