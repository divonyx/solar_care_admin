import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Ban, CalendarClock,
  CalendarDays,
  CheckCircle2,
  CreditCard, Trash2,
} from 'lucide-react';
import Loader from '../../../UI/Loader';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';
import { getSubscriptionById } from '../../../Redux/Services/subscriptionServices';
import { mapApiSubscription } from './subscriptionHelpers';
import { useTranslation } from '../../../../i18n/languageContextValue';

const ViewSubscription = ({
  subscription,
  initialTab = 'contract',
  onClose,
  onOpenStatusModal,
  onDelete,
}) => {
  const { t } = useTranslation();
  const [drawerTab, setDrawerTab] = useState(initialTab);
  const [freshSub, setFreshSub] = useState(subscription);
  const [loading, setLoading] = useState(false);

  const subRawId = subscription?.rawId;

  useEffect(() => {
    if (!subRawId) return;
    const controller = new AbortController();

    const loadDetail = async () => {
      setLoading(true);
      try {
        const res = await getSubscriptionById(subRawId, controller.signal);
        if (res?.data) {
          setFreshSub(mapApiSubscription(res.data));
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
  }, [subRawId]);

  if (!subscription) return null;

  const activeSub = freshSub || subscription;
  const pricing = activeSub.pricing || {};
  const isEntitledActive = ['active', 'renewal_due', 'expired'].includes(activeSub.statusRaw);
  const totalEntitlements = activeSub.visitsTotal || 12;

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
                {activeSub.id} · {activeSub.customerName}
              </h2>
              <StatusBadge status={activeSub.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {activeSub.planName} · {activeSub.siteName} · {activeSub.installationId}
            </p>
          </div>
        </div>
      }
    >
      <div className="flex flex-col h-full">
        <div className="px-5 pt-2 border-b border-slate-200 flex items-center gap-5 overflow-x-auto bg-white shrink-0">
          {[
            {
              key: 'contract',
              label: t('subscriptions.view.tabContract'),
            },
            {
              key: 'entitlement',
              label: `${t('subscriptions.view.tabEntitlement')} (${activeSub.visitsCompleted}/${totalEntitlements})`,
            },
            {
              key: 'policies',
              label: t('subscriptions.view.tabPolicies'),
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
          {loading && (
            <div className="bg-white rounded-xl border border-slate-200/80 px-3.5 py-2.5">
              <Loader variant="inline" size="sm" text={t('subscriptions.view.refreshingDetails')} />
            </div>
          )}

          {drawerTab === 'contract' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-slate-400 block">{t('subscriptions.view.customer')}</span>
                    <span className="font-semibold text-slate-800 block">
                      {activeSub.customerName}
                    </span>
                    <span className="text-slate-500">
                      {activeSub.customerId} · {activeSub.customerMobile}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{t('subscriptions.view.property')}</span>
                    <span className="font-semibold text-slate-800 block">
                      {activeSub.siteName}
                    </span>
                    <span className="text-slate-500">
                      {activeSub.propertyId} · {activeSub.propertyAddress}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{t('subscriptions.view.solarInstallation')}</span>
                    <span className="font-semibold text-slate-800 block">
                      {activeSub.installationName || activeSub.installationId}
                    </span>
                    <span className="text-slate-500">
                      {activeSub.panels} {t('subscriptions.view.panels')} · {activeSub.capacityKw}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  {t('subscriptions.view.contractInfoDates')}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-slate-400 block">{t('subscriptions.view.subscriptionNumber')}</span>
                    <span className="font-semibold text-slate-800">{activeSub.id}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{t('subscriptions.view.selectedPlan')}</span>
                    <span className="font-semibold text-slate-800">
                      {activeSub.planName}
                      {activeSub.planCode ? ` (${activeSub.planCode})` : ''}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{t('subscriptions.view.panelSnapshot')}</span>
                    <span className="font-semibold text-slate-800">
                      {activeSub.panels} {t('subscriptions.panelsShort')} @ ₹{activeSub.ratePerPanel}/{t('subscriptions.view.panelUnit')}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{t('subscriptions.view.startDate')}</span>
                    <span className="font-semibold text-slate-800">{activeSub.startDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{t('subscriptions.view.expiryDate')}</span>
                    <span className="font-semibold text-slate-800">{activeSub.expiryDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{t('subscriptions.view.renewalDueDate')}</span>
                    <span className="font-semibold text-slate-800">
                      {activeSub.renewalDueDate}
                      {activeSub.daysRemaining !== null ? ` (${activeSub.daysRemaining} ${t('subscriptions.view.daysLeft')})` : ''}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{t('subscriptions.view.paymentStatus')}</span>
                    <div className="mt-0.5">
                      <StatusBadge status={activeSub.paymentStatus} />
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{t('subscriptions.view.paymentMethod')}</span>
                    <span className="font-semibold text-slate-800">{activeSub.paymentMethod}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{t('subscriptions.view.paymentReference')}</span>
                    <span className="font-semibold text-slate-800">
                      {activeSub.paymentRef || '—'}
                      {activeSub.paidAt ? ` (${activeSub.paidAt})` : ''}
                    </span>
                  </div>
                </div>
                {activeSub.notes && (
                  <div className="pt-2 border-t border-slate-100">
                    <span className="text-slate-400 block">{t('subscriptions.view.notes')}</span>
                    <p className="text-slate-700 mt-0.5">{activeSub.notes}</p>
                  </div>
                )}
                {activeSub.cancelledReason && (
                  <div className="pt-2 border-t border-rose-100 text-rose-700">
                    <span className="font-semibold">{t('subscriptions.view.cancelledReason')}:</span>{' '}
                    {activeSub.cancelledReason}
                    {activeSub.cancelledAt ? ` (${activeSub.cancelledAt})` : ''}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {t('subscriptions.view.priceBreakdown')}
                </h3>
                {pricing.formula && (
                  <p className="text-[11.5px] text-slate-500 bg-slate-50 rounded-lg px-2.5 py-1.5">
                    {pricing.formula}
                  </p>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>{t('subscriptions.view.baseAmount')}</span>
                  <span className="font-medium text-slate-800">
                    ₹{Number(pricing.baseAmount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{t('subscriptions.view.discount')}</span>
                  <span className="text-emerald-700 font-medium">
                    -₹{Number(pricing.discountAmount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{t('subscriptions.view.gst')} ({pricing.taxPercent ?? 18}%)</span>
                  <span>+₹{Number(pricing.taxAmount || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex justify-between text-sm font-bold text-[#00397F]">
                  <span>{t('subscriptions.view.totalAmount')}</span>
                  <span>₹{Number(pricing.totalAmount || 0).toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {t('subscriptions.view.subscriptionActions')}
                </h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenStatusModal?.(activeSub, 'active')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t('subscriptions.view.activateVerifyPayment')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete?.(activeSub)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t('subscriptions.view.delete')}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {drawerTab === 'entitlement' && (
            <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-[#00397F]" />
                  {totalEntitlements} {t('subscriptions.view.serviceVisitEntitlements')}
                </span>
                <span className="text-xs font-semibold text-[#00397F]">
                  {isEntitledActive
                    ? `${activeSub.visitsCompleted} / ${totalEntitlements} ${t('subscriptions.view.completedSuffix')} (${activeSub.visitsRemaining} ${t('subscriptions.view.remainingSuffix')})`
                    : `${t('subscriptions.view.onHold')} (${activeSub.status})`}
                </span>
              </div>

              {!isEntitledActive && (
                <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                  {t('subscriptions.view.pendingActivationNote')}{' '}
                  <strong>{t('subscriptions.view.activeWord')}</strong>.
                </div>
              )}

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {Array.from({ length: totalEntitlements }, (_, idx) => {
                  const monthNum = idx + 1;
                  const done = monthNum <= activeSub.visitsCompleted;
                  const current = isEntitledActive && monthNum === activeSub.visitsCompleted + 1;
                  const label = done
                    ? t('subscriptions.view.visitCompleted')
                    : !isEntitledActive
                      ? activeSub.statusRaw === 'cancelled'
                        ? t('subscriptions.view.visitCancelled')
                        : activeSub.statusRaw === 'suspended'
                          ? t('subscriptions.view.visitOnHold')
                          : t('subscriptions.view.visitPendingActivation')
                      : current
                        ? t('subscriptions.view.visitNext')
                        : t('subscriptions.view.visitUpcoming');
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
                      <div className="font-bold">{t('subscriptions.view.visitLabel')} {monthNum}</div>
                      <div className="text-[10.5px] mt-0.5">{label}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {drawerTab === 'policies' && (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
                  <h3 className="font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#00397F]" />
                    {t('subscriptions.view.inclusions')} ({activeSub.inclusions.length})
                  </h3>
                  {activeSub.inclusions.length === 0 ? (
                    <p className="text-slate-400">{t('subscriptions.view.noInclusions')}</p>
                  ) : (
                    <ul className="space-y-1.5 text-slate-700">
                      {activeSub.inclusions.map((inc, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
                  <h3 className="font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Ban className="w-3.5 h-3.5 text-rose-500" />
                    {t('subscriptions.view.exclusions')} ({activeSub.exclusions.length})
                  </h3>
                  {activeSub.exclusions.length === 0 ? (
                    <p className="text-slate-400">{t('subscriptions.view.noExclusions')}</p>
                  ) : (
                    <ul className="space-y-1.5 text-slate-700">
                      {activeSub.exclusions.map((exc, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 shrink-0" />
                          <span>{exc}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                {activeSub.reschedulePolicy && (
                  <div>
                    <p className="font-bold text-slate-800 flex items-center gap-1.5">
                      <CalendarClock className="w-3.5 h-3.5 text-sky-600" />
                      {t('subscriptions.view.reschedulePolicy')}
                    </p>
                    <p className="text-slate-600 mt-1">
                      {t('subscriptions.view.cutoff')}: <strong>{activeSub.reschedulePolicy.cutoff_hours ?? 24} {t('subscriptions.view.hours')}</strong>{' '}
                      · {t('subscriptions.view.maxReschedules')}:{' '}
                      <strong>
                        {activeSub.reschedulePolicy.max_reschedules_per_month ?? 2}/{t('subscriptions.view.perMonth')}
                      </strong>
                    </p>
                    {activeSub.reschedulePolicy.notes && (
                      <p className="text-slate-500 mt-0.5">{activeSub.reschedulePolicy.notes}</p>
                    )}
                  </div>
                )}
                {activeSub.cancellationPolicy && (
                  <div className="pt-2 border-t border-slate-100">
                    <p className="font-bold text-slate-800">{t('subscriptions.view.cancellationPolicy')}</p>
                    <p className="text-slate-600 mt-0.5">{activeSub.cancellationPolicy}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </SideModel>
  );
};

export default ViewSubscription;