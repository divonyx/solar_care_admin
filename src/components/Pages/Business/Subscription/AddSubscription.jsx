import { useState } from 'react';
import { CreditCard, FileSignature } from 'lucide-react';
import Model from '../../../UI/Model';

const EMPTY_FORM = {
  customerName: '',
  customerId: '',
  customerMobile: '+91 ',
  propertyId: '',
  siteName: '',
  propertyAddress: '',
  installationId: '',
  capacityKw: '',
  category: 'Residential',
  planCode: 'PLAN-RES-01',
  planName: 'Annual Residential Care',
  ratePerPanel: 50,
  panels: 15,
  startDate: '2026-12-17',
  endDate: '2027-12-16',
  paymentMethod: 'NEFT / Bank Transfer',
  paymentRef: '',
  discountPercent: 0,
  taxPercent: 18,
  status: 'Active',
  auditNote: '',
};


const AddSubscription = ({ isOpen, onClose, subscription = null, onSave }) => {
  const isAmend = Boolean(subscription);

  const [formState, setFormState] = useState(() =>
    subscription
      ? {
        customerName: subscription.customerName || '',
        customerId: subscription.customerId || '',
        customerMobile: subscription.customerMobile || '+91 ',
        propertyId: subscription.propertyId || '',
        siteName: subscription.siteName || '',
        propertyAddress: subscription.propertyAddress || '',
        installationId: subscription.installationId || '',
        capacityKw: subscription.capacityKw || '',
        category: subscription.category || 'Residential',
        planCode: subscription.planCode || 'PLAN-RES-01',
        planName: subscription.planName || 'Annual Residential Care',
        ratePerPanel: subscription.ratePerPanel ?? 50,
        panels: subscription.panels ?? 15,
        startDate: subscription.startDate || '2026-12-17',
        endDate: subscription.endDate || '2027-12-16',
        paymentMethod: subscription.paymentMethod || 'NEFT / Bank Transfer',
        paymentRef: subscription.paymentRef || '',
        discountPercent: subscription.discountPercent ?? 0,
        taxPercent: subscription.taxPercent ?? 18,
        status: subscription.status || 'Active',
        auditNote: '',
      }
      : EMPTY_FORM
  );
  const [formError, setFormError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    if (!formState.customerName.trim()) {
      setFormError('Customer name is required.');
      return;
    }
    if (!formState.siteName.trim()) {
      setFormError('Linked property name is required.');
      return;
    }
    if (!formState.installationId.trim()) {
      setFormError('Linked solar installation ID is required.');
      return;
    }
    if (!isAmend && !formState.paymentRef.trim()) {
      setFormError('Offline payment reference / receipt number is required for manual subscriptions.');
      return;
    }
    if (isAmend && !formState.auditNote.trim()) {
      setFormError('Explicit adjustment reason is required to adjust a contract.');
      return;
    }

    onSave?.(
      {
        ...formState,
        customerName: formState.customerName.trim(),
        customerId: formState.customerId.trim(),
        customerMobile: formState.customerMobile.trim(),
        propertyId: formState.propertyId.trim(),
        siteName: formState.siteName.trim(),
        propertyAddress: formState.propertyAddress.trim(),
        installationId: formState.installationId.trim(),
        capacityKw: formState.capacityKw.trim(),
        ratePerPanel: Math.max(1, Number(formState.ratePerPanel) || 50),
        panels: Math.max(1, Number(formState.panels) || 1),
        paymentRef: formState.paymentRef.trim(),
        discountPercent: Math.max(0, Number(formState.discountPercent) || 0),
        taxPercent: Math.max(0, Number(formState.taxPercent) || 0),
        auditNote: formState.auditNote.trim(),
      },
      subscription?.id || null
    );
    onClose?.();
  };

  const baseAmount =
    (Number(formState.panels) || 0) * (Number(formState.ratePerPanel) || 0) * 12;
  const discountAmount = Math.round((baseAmount * (Number(formState.discountPercent) || 0)) / 100);
  const taxable = Math.max(0, baseAmount - discountAmount);
  const taxAmount = Math.round((taxable * (Number(formState.taxPercent) || 0)) / 100);
  const totalAmount = taxable + taxAmount;

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={isAmend ? FileSignature : CreditCard}
      title={
        isAmend
          ? `Adjust Subscription (${subscription.id})`
          : 'Create Manual Subscription (Offline Payment)'
      }
      subtitle={
        isAmend
          ? 'Explicit contract adjustment — snapped rates and panel changes are audit-logged'
          : 'Offline payment reference is mandatory when creating a manual subscription'
      }
      size="xl"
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Customer Name *
            </label>
            <input
              type="text"
              value={formState.customerName}
              onChange={(e) => setFormState((s) => ({
                ...s,
                customerName: e.target.value
              }))}
              placeholder="e.g. Priya Sharma"
              disabled={isAmend}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-50 focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Customer ID</label>
            <input
              type="text"
              value={formState.customerId}
              onChange={(e) => setFormState((s) => ({
                ...s,
                customerId: e.target.value
              }))}
              placeholder="CUST-001"
              disabled={isAmend}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-50 focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Customer Mobile
            </label>
            <input
              type="tel"
              value={formState.customerMobile}
              onChange={(e) => setFormState((s) => ({
                ...s,
                customerMobile: e.target.value
              }))}
              placeholder="+91 98765 43210"
              disabled={isAmend}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-50 focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Linked Property *
            </label>
            <input
              type="text"
              value={formState.siteName}
              onChange={(e) => setFormState((s) => ({
                ...s,
                siteName: e.target.value
              }))}
              placeholder="e.g. Green Villa Bungalow #12"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Linked Installation ID *
            </label>
            <input
              type="text"
              value={formState.installationId}
              onChange={(e) => setFormState((s) => ({
                ...s,
                installationId: e.target.value
              }))}
              placeholder="e.g. INST-104"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Selected Plan</label>
            <select
              value={formState.category}
              onChange={(e) =>
                setFormState((s) => ({
                  ...s,
                  category: e.target.value,
                  planCode: e.target.value === 'Industrial' ? 'PLAN-IND-01' : 'PLAN-RES-01',
                  planName:
                    e.target.value === 'Industrial'
                      ? 'Annual Industrial Care'
                      : 'Annual Residential Care',
                  ratePerPanel: e.target.value === 'Industrial' ? 30 : 50,
                }))
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="Residential">Annual Residential Care (₹50/panel)</option>
              <option value="Industrial">Annual Industrial Care (₹30/panel)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Panel Count *
            </label>
            <input
              type="number"
              min={1}
              value={formState.panels}
              onChange={(e) => setFormState((s) => ({
                ...s,
                panels: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Snapped Rate (₹)
            </label>
            <input
              type="number"
              min={1}
              value={formState.ratePerPanel}
              onChange={(e) => setFormState((s) => ({
                ...s,
                ratePerPanel: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Discount (%)</label>
            <input
              type="number"
              min={0}
              max={100}
              value={formState.discountPercent}
              onChange={(e) => setFormState((s) => ({
                ...s,
                discountPercent: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Start Date</label>
            <input
              type="date"
              value={formState.startDate}
              onChange={(e) => setFormState((s) => ({
                ...s,
                startDate: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs sm:text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">End Date</label>
            <input
              type="date"
              value={formState.endDate}
              onChange={(e) => setFormState((s) => ({
                ...s,
                endDate: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs sm:text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Offline Payment Method
            </label>
            <select
              value={formState.paymentMethod}
              onChange={(e) => setFormState((s) => ({
                ...s,
                paymentMethod: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="NEFT / Bank Transfer">NEFT / Bank Transfer</option>
              <option value="Cheque">Cheque</option>
              <option value="Cash Receipt">Cash Receipt</option>
              <option value="Offline UPI">Offline UPI</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Offline Payment Reference {!isAmend && '*'}
            </label>
            <input
              type="text"
              value={formState.paymentRef}
              onChange={(e) => setFormState((s) => ({
                ...s,
                paymentRef: e.target.value
              }))}
              placeholder="e.g. NEFT-991045"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Subscription Status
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
              <option value="Draft">Draft</option>
              <option value="Pending Payment">Pending Payment</option>
              <option value="Payment Failed">Payment Failed</option>
              <option value="Renewal Due">Renewal Due</option>
              <option value="Suspended">Suspended</option>
              <option value="Expired">Expired</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Audit / Adjustment Reason {isAmend && <span className="text-rose-500">*</span>}
          </label>
          <input
            type="text"
            value={formState.auditNote}
            onChange={(e) => setFormState((s) => ({
              ...s,
              auditNote: e.target.value
            }))}
            placeholder={
              isAmend
                ? 'Reason for contract adjustment (required)'
                : 'Offline payment verification / authorization note'
            }
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
          />
        </div>

        <div className="rounded-xl bg-blue-50/70 border border-blue-200/70 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[#00224D]">
            {formState.panels || 0} panels × ₹{formState.ratePerPanel || 0} × 12 mo = ₹
            {baseAmount.toLocaleString('en-IN')} + {formState.taxPercent}% GST
          </span>
          <span className="font-bold text-[#00397F] text-sm">
            Subscription Total: ₹{totalAmount.toLocaleString('en-IN')}
          </span>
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
            {isAmend ? 'Save Adjustment' : 'Create Subscription'}
          </button>
        </div>
      </form>
    </Model>
  );
};

export default AddSubscription;