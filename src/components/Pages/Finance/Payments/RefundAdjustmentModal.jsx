import { useState } from 'react';
import { Loader2, RotateCcw, SlidersHorizontal } from 'lucide-react';
import Model from '../../../UI/Model';
import {
  formatCurrency,
  PAYMENT_METHOD_OPTIONS,
} from './paymentHelpers';
import { useTranslation } from '../../../../i18n/languageContextValue';

const inputCls = () => `w-full rounded-lg border px-3 py-2 text-sm focus:outline-none border-slate-200 focus:border-[#00397F]`;

const RefundAdjustmentModal = ({
  isOpen,
  onClose,
  payment,
  mode = 'refund',
  submitting = false,
  onSubmit,
}) => {
  const { t } = useTranslation();
  const isRefund = mode === 'refund';

  const [formState, setFormState] = useState(() => ({
    amount: isRefund ? payment?.amount ?? '' : '',
    reason: '',
    payment_method: payment?.paymentMethodRaw || 'upi',
  }));
  const [errors, setErrors] = useState({});

  if (!payment) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};

    const amt = Number(formState.amount);
    if (!amt || Number.isNaN(amt) || amt <= 0) {
      nextErrors.amount = t('payments.refundModal.errAmountPositive');
    } else if (isRefund && amt > Number(payment.amount || 0)) {
      nextErrors.amount = `${t('payments.refundModal.errAmountExceeds')} ${formatCurrency(payment.amount)}.`;
    }
    if (!formState.reason.trim()) {
      nextErrors.reason = t('payments.refundModal.errReasonRequired');
    }
    if (!formState.payment_method) {
      nextErrors.payment_method = t('payments.refundModal.errMethodRequired');
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    try {
      await onSubmit?.(payment.rawId, {
        type: isRefund ? 'refund' : 'adjustment',
        amount: amt,
        reason: formState.reason.trim(),
        payment_method: formState.payment_method,
      });
    } catch {
      // Toast handled by parent
    }
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={isRefund ? RotateCcw : SlidersHorizontal}
      title={
        isRefund
          ? `${t('payments.refundModal.refundTitle')} (${payment.invoiceNumber})`
          : `${t('payments.refundModal.adjustmentTitle')} (${payment.invoiceNumber})`
      }
      subtitle={`${payment.customerName} · ${payment.subscriptionId} · ${t('payments.refundModal.paidLabel')} ${formatCurrency(payment.amount)}`}
      size="md"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-3.5 text-xs"
      >
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-amber-900">
          {t('payments.refundModal.warningBanner')}
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-1">
            {isRefund ? t('payments.refundModal.refundAmount') : t('payments.refundModal.adjustmentAmount')}{' '}
            <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min={1}
            step="0.01"
            value={formState.amount}
            onChange={(e) => {
              setFormState((s) => ({
                ...s,
                amount: e.target.value
              }));
              if (errors.amount)
                setErrors((prev) => ({
                  ...prev,
                  amount: ''
                }));
            }}
            placeholder="e.g. 500"
            className={inputCls(errors.amount)}
          />
          {errors.amount && <p className="text-xs text-red-600 mt-1">{errors.amount}</p>}
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-1">
            {t('payments.refundModal.paymentMethod')} <span className="text-red-500">*</span>
          </label>
          <select
            value={formState.payment_method}
            onChange={(e) => {
              setFormState((s) => ({
                ...s,
                payment_method: e.target.value
              }));
              if (errors.payment_method)
                setErrors((prev) => ({
                  ...prev,
                  payment_method: ''
                }));
            }}
            className={inputCls(errors.payment_method)}
          >
            {PAYMENT_METHOD_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {t(`subscriptions.paymentMethodOptions.${opt.value}`, opt.label)}
              </option>
            ))}
          </select>
          {errors.payment_method && (
            <p className="text-xs text-red-600 mt-1">{errors.payment_method}</p>
          )}
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-1">
            {t('payments.refundModal.reason')} <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={2}
            value={formState.reason}
            onChange={(e) => {
              setFormState((s) => ({
                ...s,
                reason: e.target.value
              }));
              if (errors.reason)
                setErrors((prev) => ({
                  ...prev,
                  reason: ''
                }));
            }}
            placeholder={
              isRefund
                ? t('payments.refundModal.refundReasonPlaceholder')
                : t('payments.refundModal.adjustmentReasonPlaceholder')
            }
            className={inputCls(errors.reason)}
          />
          {errors.reason && <p className="text-xs text-red-600 mt-1">{errors.reason}</p>}
        </div>

        <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 font-medium text-slate-700 cursor-pointer"
          >
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-semibold text-white disabled:opacity-60 cursor-pointer ${isRefund ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#00397F] hover:bg-[#002B61]'}`}
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {submitting
                ? t('payments.refundModal.processing')
                : isRefund
                  ? t('payments.refundModal.confirmRefund')
                  : t('payments.refundModal.saveAdjustment')}
            </span>
          </button>
        </div>
      </form>
    </Model>
  );
};

export default RefundAdjustmentModal;