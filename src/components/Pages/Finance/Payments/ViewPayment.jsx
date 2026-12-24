import { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  History,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  User,
  Wallet,
} from 'lucide-react';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';


const ViewPayment = ({
  payment,
  initialTab = 'details',
  onClose,
  onVerifyWebhook,
  onOpenModal,
}) => {
  const [drawerTab, setDrawerTab] = useState(initialTab);

  if (!payment) return null;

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
                {payment.id} · ₹{payment.amount.toLocaleString('en-IN')}
              </h2>
              <StatusBadge status={payment.status} />
              <StatusBadge status={payment.reconciliationStatus} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {payment.transactionId} · {payment.customerName} · {payment.paymentDate}
            </p>
          </div>
        </div>
      }
      headerActions={
        payment.status === 'Pending' && (
          <button
            type="button"
            onClick={() => onVerifyWebhook?.(payment)}
            className="inline-flex items-center gap-1 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verify via Gateway</span>
          </button>
        )
      }
    >
      <div className="flex flex-col h-full">
        <div className="px-5 pt-2 border-b border-slate-200 flex items-center gap-5 overflow-x-auto bg-white shrink-0">
          {[
            { key: 'details', label: 'Transaction & Gateway Details' },
            { key: 'history', label: `Payment History (${payment.history.length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setDrawerTab(tab.key)}
              className={`py-2.5 text-xs sm:text-[13px] font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${drawerTab === tab.key
                ? 'border-[#00397F] text-[#00397F]'
                : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F8FAFC]">
          {drawerTab === 'details' && (
            <>
              <div
                className={`rounded-xl border p-3.5 flex items-start gap-2.5 text-xs ${payment.webhookVerified
                  ? 'bg-blue-50/70 border-blue-200 text-[#00224D]'
                  : 'bg-amber-50 border-amber-200 text-amber-900'}`}
              >
                <ShieldCheck
                  className={`w-4 h-4 shrink-0 mt-0.5 ${payment.webhookVerified ? 'text-[#00397F]' : 'text-amber-600'}`}
                />
                <span>
                  {payment.webhookVerified
                    ? `Backend Gateway Webhook Verified (${payment.gatewayRef}) — settlement confirmed.`
                    : 'Awaiting backend payment gateway webhook confirmation. Do not treat client checkout UI alone as settled.'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#00397F]" />
                    Customer Information
                  </h3>
                  <p className="font-bold text-slate-900 text-sm">{payment.customerName}</p>
                  <p className="text-slate-500">
                    {payment.customerId} · {payment.customerMobile}
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-sky-600" />
                    Subscription Details
                  </h3>
                  <p className="font-bold text-slate-900 text-sm">{payment.subscriptionId}</p>
                  <p className="text-slate-500">
                    {payment.planName} · {payment.panels} panels
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Gateway & Reconciliation Snapshot
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-slate-400 block">Transaction ID</span>
                    <span className="font-semibold text-slate-800">{payment.transactionId}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Gateway Reference</span>
                    <span className="font-semibold text-slate-800">{payment.gatewayRef}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Payment Method</span>
                    <span className="font-semibold text-slate-800">{payment.paymentMethod}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Payment Date</span>
                    <span className="font-semibold text-slate-800">{payment.paymentDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Payment Status</span>
                    <div className="mt-0.5">
                      <StatusBadge status={payment.status} />
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Reconciliation Status</span>
                    <div className="mt-0.5">
                      <StatusBadge status={payment.reconciliationStatus} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Amount Breakdown
                </h3>
                <div className="flex justify-between text-slate-600">
                  <span>Base Amount</span>
                  <span className="font-medium text-slate-800">
                    ₹{payment.baseAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Discount</span>
                  <span className="text-[#00397F]">
                    -₹{payment.discountAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST (18%)</span>
                  <span>+₹{payment.taxAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex justify-between text-sm font-bold text-slate-900">
                  <span>Paid Amount</span>
                  <span>₹{payment.amount.toLocaleString('en-IN')}</span>
                </div>
                {payment.refundedAmount > 0 && (
                  <div className="flex justify-between text-xs font-semibold text-violet-700 pt-1">
                    <span>Refunded Amount</span>
                    <span>-₹{payment.refundedAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 flex flex-wrap gap-2">
                {payment.status === 'Pending' && (
                  <button
                    type="button"
                    onClick={() => onVerifyWebhook?.(payment)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verify Gateway Status</span>
                  </button>
                )}
                {payment.status === 'Successful' && (
                  <button
                    type="button"
                    onClick={() => onOpenModal?.('refund', payment)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Process Refund</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenModal?.('adjustment', payment)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Record Payment Adjustment</span>
                </button>
              </div>
            </>
          )}

          {drawerTab === 'history' && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-[#00397F]" />
                Payment & Reconciliation History
              </h3>
              {payment.history.map((log, idx) => (
                <div
                  key={`${log.at}-${idx}`}
                  className="bg-white rounded-xl border border-slate-200/80 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-semibold text-slate-600">{log.actor}</span>
                    <span>{log.at}</span>
                  </div>
                  <p className="text-slate-700 mt-1">{log.note}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </SideModel>
  );
};

export default ViewPayment;