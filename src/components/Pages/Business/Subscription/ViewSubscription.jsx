import { useState } from 'react';
import {
  Ban,
  Building2,
  CalendarDays,
  CreditCard,
  Edit3,
  FileText,
  History,
  PauseCircle,
  RefreshCw,
  ShieldAlert,
  Sun,
  User,
} from 'lucide-react';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';


const ViewSubscription = ({
  subscription,
  initialTab = 'contract',
  onClose,
  onAmend,
  onLifecycleAction,
}) => {
  const [drawerTab, setDrawerTab] = useState(initialTab);

  if (!subscription) return null;

  const baseAmount = subscription.panels * subscription.ratePerPanel * 12;
  const discountAmount = Math.round((baseAmount * (subscription.discountPercent || 0)) / 100);
  const taxable = Math.max(0, baseAmount - discountAmount);
  const taxAmount = Math.round((taxable * (subscription.taxPercent || 18)) / 100);
  const totalPayable = taxable + taxAmount;

  return (
    <SideModel
      isOpen={Boolean(subscription)}
      onClose={onClose}
      size="xl"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200/80 text-[#00397F] flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {subscription.id} · {subscription.customerName}
              </h2>
              <StatusBadge status={subscription.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {subscription.planName} · {subscription.siteName} · {subscription.installationId}
            </p>
          </div>
        </div>
      }
      headerActions={
        <button
          type="button"
          onClick={() => onAmend?.(subscription)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Adjust Subscription</span>
        </button>
      }
    >
      <div className="flex flex-col h-full">
        <div className="px-5 pt-2 border-b border-slate-200 flex items-center gap-5 overflow-x-auto bg-white shrink-0">
          {[
            {
              key: 'contract',
              label: 'Contract & Pricing Details'
            },
            {
              key: 'entitlement',
              label: `12 Monthly Entitlements (${subscription.visitsCompleted}/12)`,
            },
            {
              key: 'history',
              label: `Contract History (${subscription.auditLog.length})`,
            },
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
          {drawerTab === 'contract' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Customer, Property & Solar Installation
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex items-start gap-2">
                    <User className="w-4 h-4 text-[#00397F] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-slate-400 block">Customer Information</span>
                      <span className="font-semibold text-slate-800 block">
                        {subscription.customerName}
                      </span>
                      <span className="text-slate-500">
                        {subscription.customerId} · {subscription.customerMobile}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Building2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-slate-400 block">Property Information</span>
                      <span className="font-semibold text-slate-800 block">
                        {subscription.siteName}
                      </span>
                      <span className="text-slate-500">
                        {subscription.propertyId} · {subscription.propertyAddress || subscription.category}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Sun className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-slate-400 block">Solar Installation</span>
                      <span className="font-semibold text-slate-800 block">
                        {subscription.installationId}
                      </span>
                      <span className="text-slate-500">
                        {subscription.panels} Panels · {subscription.capacityKw || 'Standard'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#00397F]" />
                  Contract Information & Dates
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-slate-400 block">Subscription ID</span>
                    <span className="font-semibold text-slate-800">{subscription.id}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Selected Plan</span>
                    <span className="font-semibold text-slate-800">
                      {subscription.planName} ({subscription.planCode || 'PLAN'})
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Panel Count Snapshot</span>
                    <span className="font-semibold text-slate-800">
                      {subscription.panels} panels @ ₹{subscription.ratePerPanel}/panel
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Subscription Start Date</span>
                    <span className="font-semibold text-slate-800">{subscription.startDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Subscription Expiry Date</span>
                    <span className="font-semibold text-slate-800">{subscription.endDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Renewal Date</span>
                    <span className="font-semibold text-slate-800">{subscription.renewalDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Payment Status</span>
                    <div className="mt-0.5">
                      <StatusBadge status={subscription.paymentStatus} />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-400 block">Payment Reference</span>
                    <span className="font-semibold text-slate-800">
                      {subscription.paymentRef || 'Pending'} ({subscription.paymentMethod})
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Price Breakdown
                </h3>
                <div className="flex justify-between text-slate-600">
                  <span>
                    Base ({subscription.panels} panels × ₹{subscription.ratePerPanel} × 12 mo)
                  </span>
                  <span className="font-medium text-slate-800">
                    ₹{baseAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Discount ({subscription.discountPercent || 0}%)</span>
                  <span className="text-[#00397F]">
                    -₹{discountAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST ({subscription.taxPercent || 18}%)</span>
                  <span>+₹{taxAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex justify-between text-sm font-bold text-slate-900">
                  <span>Total Subscription Amount</span>
                  <span>₹{totalPayable.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  Contract rate lock: snapped rate on a paid contract cannot be altered unless an
                  explicit contract adjustment is recorded with an audit reason.
                </span>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Subscription Actions
                </h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onLifecycleAction?.('renew', subscription)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Renew Subscription</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAmend?.(subscription)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 text-xs font-semibold text-sky-800 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Adjust Subscription</span>
                  </button>
                  {subscription.status !== 'Suspended' && (
                    <button
                      type="button"
                      onClick={() => onLifecycleAction?.('suspend', subscription)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800 cursor-pointer"
                    >
                      <PauseCircle className="w-3.5 h-3.5" />
                      <span>Suspend</span>
                    </button>
                  )}
                  {subscription.status !== 'Cancelled' && (
                    <button
                      type="button"
                      onClick={() => onLifecycleAction?.('cancel', subscription)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>Cancel Subscription</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {drawerTab === 'entitlement' && (() => {
            const isEntitledActive = ['Active', 'Renewal Due', 'Expired'].includes(subscription.status);
            return (
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <CalendarDays className="w-4 h-4 text-[#00397F]" />
                    12 Monthly Service Visit Entitlements
                  </span>
                  <span className="text-xs font-semibold text-[#00397F]">
                    {isEntitledActive
                      ? `${subscription.visitsCompleted} / 12 Completed`
                      : `On Hold (${subscription.status})`}
                  </span>
                </div>

                {!isEntitledActive && (
                  <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                    Per PRD 3.5, 12 monthly service visits are only generated & active once payment
                    is verified and the subscription is <strong>Active</strong>.
                  </div>
                )}

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {Array.from({ length: 12 }, (_, idx) => {
                    const monthNum = idx + 1;
                    const done = monthNum <= subscription.visitsCompleted;
                    const current = isEntitledActive && monthNum === subscription.visitsCompleted + 1;
                    const label = done
                      ? 'Completed'
                      : !isEntitledActive
                        ? subscription.status === 'Cancelled'
                          ? 'Cancelled'
                          : subscription.status === 'Suspended'
                            ? 'On Hold'
                            : 'Not Generated'
                        : current
                          ? 'Not Scheduled'
                          : 'Upcoming';
                    return (
                      <div
                        key={monthNum}
                        className={`rounded-lg border p-2.5 text-center text-xs ${done
                          ? 'bg-blue-50 border-blue-200 text-[#00397F]'
                          : !isEntitledActive
                            ? 'bg-slate-50 border-slate-200 text-slate-400'
                            : current
                              ? 'bg-sky-50 border-sky-200 text-sky-800'
                              : 'bg-slate-50 border-slate-200 text-slate-500'}`}
                      >
                        <div className="font-bold">Month {monthNum}</div>
                        <div className="text-[10.5px] mt-0.5">{label}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {drawerTab === 'history' && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-[#00397F]" />
                Contract & Amendment History
              </h3>
              {subscription.auditLog.length === 0 ? (
                <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                  No contract adjustments or lifecycle events recorded yet.
                </p>
              ) : (
                subscription.auditLog.map((log, idx) => (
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
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </SideModel>
  );
};

export default ViewSubscription;