import { useState } from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import Model from '../../../UI/Model';

const RefundAdjustmentModal = ({ isOpen, onClose, payment, mode = 'refund', onSubmit }) => {
  const isRefund = mode === 'refund';

  const remainingRefundable = Math.max(0, (payment?.amount ?? 0) - (payment?.refundedAmount ?? 0));

  const [formState, setFormState] = useState(() => ({
    amount: isRefund ? remainingRefundable : payment?.amount ?? 0,
    reason: '',
    gatewayNote: '',
  }));
  const [formError, setFormError] = useState('');

  if (!payment) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    const amt = Number(formState.amount);
    if (!amt || amt <= 0) {
      setFormError('Amount must be greater than ₹0.');
      return;
    }
    if (isRefund && amt > remainingRefundable) {
      setFormError(`Refund cannot exceed remaining refundable balance of ₹${remainingRefundable.toLocaleString('en-IN')}.`);
      return;
    }
    if (!formState.reason.trim()) {
      setFormError('Audit reason is mandatory.');
      return;
    }

    onSubmit?.(payment.id, {
      mode,
      amount: amt,
      reason: formState.reason.trim(),
      gatewayNote: formState.gatewayNote.trim(),
    });
    onClose?.();
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={isRefund ? RotateCcw : SlidersHorizontal}
      title={
        isRefund
          ? `Process Refund (${payment.id})`
          : `Record Payment Adjustment (${payment.id})`
      }
      subtitle={`${payment.customerName} · ${payment.subscriptionId} · Paid ₹${payment.amount.toLocaleString('en-IN')}`}
      size="md"
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-3.5 text-xs"
      >
        {formError && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-rose-700">
            {formError}
          </div>
        )}

        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-amber-900">
          Permission-controlled finance action. Entry is recorded in the immutable payment audit ledger.
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-1">
            {isRefund ? 'Refund Amount (₹) *' : 'Adjustment Delta / Revised Amount (₹) *'}
          </label>
          <input
            type="number"
            min={1}
            value={formState.amount}
            onChange={(e) => setFormState((s) => ({
              ...s,
              amount: e.target.value
            }))}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-1">
            Reason & Authorization Note *
          </label>
          <input
            type="text"
            value={formState.reason}
            onChange={(e) => setFormState((s) => ({
              ...s,
              reason: e.target.value
            }))}
            placeholder={
              isRefund
                ? 'e.g. Prorated cancellation refund approved by Finance Lead'
                : 'e.g. Bank charges or TDS adjustment on NEFT settlement'
            }
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-1">
            Gateway / Bank Reference Note
          </label>
          <input
            type="text"
            value={formState.gatewayNote}
            onChange={(e) => setFormState((s) => ({
              ...s,
              gatewayNote: e.target.value
            }))}
            placeholder="e.g. rfnd_Rzp99812 or UTR reference"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 font-medium text-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className={`rounded-lg px-4 py-2 font-semibold text-white cursor-pointer ${isRefund ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#00397F] hover:bg-[#002B61]'}`}
          >
            {isRefund ? 'Confirm Refund' : 'Save Adjustment'}
          </button>
        </div>
      </form>
    </Model>
  );
};

export default RefundAdjustmentModal;