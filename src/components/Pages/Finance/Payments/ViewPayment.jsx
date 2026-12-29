import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  CreditCard,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  User,
  Wallet,
} from 'lucide-react';
import Loader from '../../../UI/Loader';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';
import { getPaymentById } from '../../../Redux/Services/paymentServices';
import { formatCurrency, mapApiPayment } from './paymentHelpers';
import { useTranslation } from '../../../../i18n/languageContextValue';

const ViewPayment = ({
  payment,
  onClose,
  onReconcile,
  onOpenModal,
}) => {
  const { t } = useTranslation();
  const [freshPayment, setFreshPayment] = useState(payment);
  const [loading, setLoading] = useState(false);

  const rawId = payment?.rawId;

  useEffect(() => {
    if (!rawId) return;
    const controller = new AbortController();

    const loadDetail = async () => {
      setLoading(true);
      try {
        const res = await getPaymentById(rawId, controller.signal);
        if (!controller.signal.aborted && res?.data) {
          setFreshPayment(mapApiPayment(res.data));
        }
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadDetail();
    return () => controller.abort();
  }, [rawId]);

  if (!payment) return null;

  const active = freshPayment || payment;
  const isReconciled = active.reconciliationStatusRaw === 'reconciled';
  const canRefund = active.statusRaw === 'paid' && active.paymentTypeRaw === 'payment';

  return (
    <SideModel
      isOpen={Boolean(payment)}
      onClose={onClose}
      size="xl"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200/80 text-[#00397F] flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {active.invoiceNumber} · {formatCurrency(active.amount)}
              </h2>
              <StatusBadge status={active.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {active.transactionId} · {active.customerName} · {active.paymentDate}
            </p>
          </div>
        </div>
      }
    >
      <div className="p-5 space-y-4 bg-[#F8FAFC] min-h-full">
        {loading && (
          <div className="bg-white rounded-xl border border-slate-200/80 px-3.5 py-2.5">
            <Loader variant="inline" size="sm" text={t('payments.view.refreshingDetails')} />
          </div>
        )}

        <div
          className={`rounded-xl border p-3.5 flex items-start gap-2.5 text-xs ${isReconciled
            ? 'bg-blue-50/70 border-blue-200 text-[#00224D]'
            : 'bg-amber-50 border-amber-200 text-amber-900'}`}
        >
          <ShieldCheck
            className={`w-4 h-4 shrink-0 mt-0.5 ${isReconciled ? 'text-[#00397F]' : 'text-amber-600'}`}
          />
          <span>
            {isReconciled
              ? `${t('payments.view.reconciledNotePrefix')} (${active.transactionId}).`
              : `${t('payments.view.pendingNotePrefix')} ${active.reconciliationStatus}. ${t('payments.view.pendingNoteSuffix')}`}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#00397F]" />
              {t('payments.view.customerInfo')}
            </h3>
            <p className="font-bold text-slate-900 text-sm">{active.customerName}</p>
            <p className="text-slate-500">
              {active.customerId} · {active.customerMobile}
            </p>
            {active.customerEmail && (
              <p className="text-slate-500">{active.customerEmail}</p>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-sky-600" />
              {t('payments.view.subscriptionDetails')}
            </h3>
            <p className="font-bold text-slate-900 text-sm">{active.subscriptionId}</p>
            <p className="text-slate-600 font-medium">{active.planName}</p>
            <p className="text-slate-500">
              {active.category} · {active.panels} {t('payments.view.panels')} · {active.subscriptionStatus}
            </p>
            {active.startDate && active.endDate && (
              <p className="text-[11px] text-slate-400">
                {t('payments.view.period')}: {active.startDate} → {active.endDate}
              </p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3 text-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {t('payments.view.transactionSnapshot')}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <span className="text-slate-400 block">{t('payments.view.invoiceNumber')}</span>
              <span className="font-semibold text-slate-800">{active.invoiceNumber}</span>
            </div>
            <div>
              <span className="text-slate-400 block">{t('payments.view.transactionId')}</span>
              <span className="font-semibold font-mono text-slate-800">{active.transactionId}</span>
            </div>
            <div>
              <span className="text-slate-400 block">{t('payments.view.paymentType')}</span>
              <span className="font-semibold text-slate-800">{active.paymentType}</span>
            </div>
            <div>
              <span className="text-slate-400 block">{t('payments.view.paymentMethod')}</span>
              <span className="font-semibold text-slate-800">{active.paymentMethod}</span>
            </div>
            <div>
              <span className="text-slate-400 block">{t('payments.view.paidAt')}</span>
              <span className="font-semibold text-slate-800">{active.paidAt || active.createdAt}</span>
            </div>
            <div>
              <span className="text-slate-400 block">{t('payments.view.reconciliationStatus')}</span>
              <div className="mt-0.5">
                <StatusBadge status={active.reconciliationStatus} />
              </div>
            </div>
            {active.refundedAt && (
              <div>
                <span className="text-slate-400 block">{t('payments.view.refundedAt')}</span>
                <span className="font-semibold text-slate-800">{active.refundedAt}</span>
              </div>
            )}
            {active.parentPaymentId && (
              <div>
                <span className="text-slate-400 block">{t('payments.view.parentPaymentId')}</span>
                <span className="font-semibold text-slate-800">#{active.parentPaymentId}</span>
              </div>
            )}
          </div>
          {active.notes && (
            <div className="pt-2 border-t border-slate-100">
              <span className="text-slate-400 block mb-0.5">{t('payments.view.notes')}</span>
              <p className="text-slate-700">{active.notes}</p>
            </div>
          )}
          {active.refundReason && (
            <div className="pt-2 border-t border-slate-100">
              <span className="text-slate-400 block mb-0.5">{t('payments.view.refundReason')}</span>
              <p className="text-rose-700 font-medium">{active.refundReason}</p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {t('payments.view.amountBreakdown')} ({active.currency})
          </h3>
          <div className="flex justify-between text-slate-600">
            <span>{t('payments.view.baseAmount')}</span>
            <span className="font-medium text-slate-800">{formatCurrency(active.baseAmount)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>{t('payments.view.discount')}</span>
            <span className="text-[#00397F]">-{formatCurrency(active.discountAmount)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>{t('payments.view.gstTax')}</span>
            <span>+{formatCurrency(active.taxAmount)}</span>
          </div>
          <div className="pt-2 border-t border-slate-100 flex justify-between text-sm font-bold text-slate-900">
            <span>{t('payments.view.totalAmount')}</span>
            <span>{formatCurrency(active.amount)}</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onReconcile?.(active)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{isReconciled ? t('payments.updateReconciliation') : t('payments.reconcilePayment')}</span>
          </button>
          {canRefund && (
            <button
              type="button"
              onClick={() => onOpenModal?.('refund', active)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3.5 py-2 text-xs font-semibold text-rose-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t('payments.processRefund')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenModal?.('adjustment', active)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{t('payments.recordAdjustment')}</span>
          </button>
        </div>
      </div>
    </SideModel>
  );
};

export default ViewPayment;