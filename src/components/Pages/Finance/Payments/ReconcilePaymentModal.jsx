import { useState } from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import Model from '../../../UI/Model';
import {
  formatCurrency,
  RECONCILIATION_STATUS_OPTIONS,
} from './paymentHelpers';
import { useTranslation } from '../../../../i18n/languageContextValue';

const inputCls = (hasError) => `w-full rounded-lg border px-3 py-2 text-sm focus:outline-none border-slate-200 focus:border-[#00397F]`;

const ReconcilePaymentModal = ({
  isOpen,
  payment,
  submitting = false,
  onClose,
  onSubmit,
}) => {
  const { t } = useTranslation();
  const [formState, setFormState] = useState(() => ({
    reconciliation_status: 'reconciled',
    transaction_id:
      payment?.transactionId && payment.transactionId !== '—'
        ? payment.transactionId
        : '',
    notes: payment?.notes || '',
  }));
  const [errors, setErrors] = useState({});

  if (!payment) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!formState.reconciliation_status) {
      nextErrors.reconciliation_status = t('payments.reconcileModal.errStatusRequired');
    }
    if (!formState.transaction_id.trim()) {
      nextErrors.transaction_id = t('payments.reconcileModal.errTxnRequired');
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    try {
      await onSubmit?.(payment.rawId, {
        reconciliation_status: formState.reconciliation_status,
        transaction_id: formState.transaction_id.trim(),
        notes: formState.notes.trim(),
      });
    } catch {
      // Toast handled by parent
    }
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={ShieldCheck}
      title={`${t('payments.reconcileModal.title')} (${payment.invoiceNumber})`}
      subtitle={`${payment.customerName} · ${payment.subscriptionId} · ${formatCurrency(payment.amount)}`}
      size="md"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-3.5 text-xs"
      >
        <div>
          <label className="block font-medium text-slate-700 mb-1">
            {t('payments.reconcileModal.statusLabel')} <span className="text-red-500">*</span>
          </label>
          <select
            value={formState.reconciliation_status}
            onChange={(e) => {
              setFormState((prev) => ({
                ...prev,
                reconciliation_status: e.target.value
              }));
              if (errors.reconciliation_status) {
                setErrors((prev) => ({
                  ...prev,
                  reconciliation_status: ''
                }));
              }
            }}
            className={inputCls(errors.reconciliation_status)}
          >
            {RECONCILIATION_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {t(`payments.reconciliationOptions.${opt.value}`, opt.label)}
              </option>
            ))}
          </select>
          {errors.reconciliation_status && (
            <p className="text-xs text-red-600 mt-1">{errors.reconciliation_status}</p>
          )}
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-1">
            {t('payments.reconcileModal.txnLabel')} <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formState.transaction_id}
            onChange={(e) => {
              setFormState((prev) => ({
                ...prev,
                transaction_id: e.target.value
              }));
              if (errors.transaction_id) {
                setErrors((prev) => ({
                  ...prev,
                  transaction_id: ''
                }));
              }
            }}
            placeholder={t('payments.reconcileModal.txnPlaceholder')}
            className={inputCls(errors.transaction_id)}
          />
          {errors.transaction_id && (
            <p className="text-xs text-red-600 mt-1">{errors.transaction_id}</p>
          )}
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-1">
            {t('payments.reconcileModal.notesLabel')}
          </label>
          <textarea
            rows={3}
            value={formState.notes}
            onChange={(e) => setFormState((prev) => ({
              ...prev,
              notes: e.target.value
            }))}
            placeholder={t('payments.reconcileModal.notesPlaceholder')}
            className={inputCls(false)}
          />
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
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] disabled:opacity-60 px-4 py-2 font-semibold text-white cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            <span>{submitting ? t('payments.reconcileModal.saving') : t('payments.reconcileModal.saveReconciliation')}</span>
          </button>
        </div>
      </form>
    </Model>
  );
};

export default ReconcilePaymentModal;