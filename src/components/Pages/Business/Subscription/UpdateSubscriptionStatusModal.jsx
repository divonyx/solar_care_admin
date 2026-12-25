import { useState } from 'react';
import { CreditCard, Loader2 } from 'lucide-react';
import Model from '../../../UI/Model';
import {
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  SUBSCRIPTION_STATUS_OPTIONS,
} from './subscriptionHelpers';

const inputCls = () =>
  `w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 border-slate-200 focus:border-[#00397F] focus:ring-[#00397F]/15`;

const UpdateSubscriptionStatusModal = ({
  isOpen,
  subscription,
  initialStatus,
  submitting = false,
  onClose,
  onSubmit,
}) => {
  const [formState, setFormState] = useState(() => ({
    status: initialStatus || subscription?.statusRaw || 'active',
    payment_status: initialStatus === 'active' ? 'paid' : subscription?.paymentStatusRaw || 'pending',
    payment_method: subscription?.paymentMethodRaw || 'cash',
    payment_reference: subscription?.paymentRef || '',
    notes: subscription?.notes || '',
  }));
  const [errors, setErrors] = useState({});

  if (!subscription) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!formState.status) {
      nextErrors.status = 'Please select a subscription status.';
    }
    if (formState.payment_status === 'paid' && !formState.payment_reference.trim()) {
      nextErrors.payment_reference = 'Payment reference / receipt number is required when marking paid.';
    }
    if (formState.status === 'cancelled' && !formState.notes.trim()) {
      nextErrors.notes = 'Please provide a reason / note for cancellation.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});

    const payload = {
      status: formState.status,
      payment_status: formState.payment_status,
      payment_method: formState.payment_method,
    };
    if (formState.payment_reference.trim()) {
      payload.payment_reference = formState.payment_reference.trim();
    }
    if (formState.notes.trim()) {
      payload.notes = formState.notes.trim();
    }

    try {
      await onSubmit?.(subscription.rawId, payload);
    } catch {
      // Error toast handled by parent
    }
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={CreditCard}
      title={`Update Status (${subscription.id})`}
      subtitle={`${subscription.customerName} · ${subscription.planName} · ₹${Number(
        subscription.pricing?.totalAmount || 0
      ).toLocaleString('en-IN')}`}
      size="lg"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Subscription Status *
            </label>
            <select
              value={formState.status}
              onChange={(e) => {
                const nextStatus = e.target.value;
                setFormState((s) => ({
                  ...s,
                  status: nextStatus,
                  payment_status: nextStatus === 'active' ? 'paid' : s.payment_status,
                }));
                if (errors.status)
                  setErrors((prev) => ({
                    ...prev,
                    status: ''
                  }));
              }}
              className={`${inputCls(errors.status)} bg-white`}
            >
              {SUBSCRIPTION_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {errors.status && <p className="mt-1 text-xs text-red-600">{errors.status}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Payment Status
            </label>
            <select
              value={formState.payment_status}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  payment_status: e.target.value
                }));
                if (errors.payment_reference) {
                  setErrors((prev) => ({
                    ...prev,
                    payment_reference: ''
                  }));
                }
              }}
              className={`${inputCls(false)} bg-white`}
            >
              {PAYMENT_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Payment Method
            </label>
            <select
              value={formState.payment_method}
              onChange={(e) => setFormState((s) => ({
                ...s,
                payment_method: e.target.value
              }))}
              className={`${inputCls(false)} bg-white`}
            >
              {PAYMENT_METHOD_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Payment Reference {formState.payment_status === 'paid' && <span className="text-red-500">*</span>}
            </label>
            <input
              type="text"
              value={formState.payment_reference}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  payment_reference: e.target.value
                }));
                if (errors.payment_reference) {
                  setErrors((prev) => ({
                    ...prev,
                    payment_reference: ''
                  }));
                }
              }}
              placeholder="e.g. REC-001 / UTR / TXN ID"
              className={inputCls(errors.payment_reference)}
            />
            {errors.payment_reference && (
              <p className="mt-1 text-xs text-red-600">{errors.payment_reference}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Notes {formState.status === 'cancelled' && <span className="text-red-500">*</span>}
          </label>
          <textarea
            rows={2}
            value={formState.notes}
            onChange={(e) => {
              setFormState((s) => ({
                ...s,
                notes: e.target.value
              }));
              if (errors.notes)
                setErrors((prev) => ({
                  ...prev,
                  notes: ''
                }));
            }}
            placeholder={
              formState.status === 'cancelled'
                ? 'Reason for cancellation'
                : 'e.g. Offline payment verified'
            }
            className={inputCls(errors.notes)}
          />
          {errors.notes && <p className="mt-1 text-xs text-red-600">{errors.notes}</p>}
        </div>

        <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] disabled:opacity-60 px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{submitting ? 'Updating...' : 'Update Status'}</span>
          </button>
        </div>
      </form>
    </Model>
  );
};

export default UpdateSubscriptionStatusModal;