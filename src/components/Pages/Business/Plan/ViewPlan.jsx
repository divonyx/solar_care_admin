import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Ban, CalendarClock,
  CheckCircle2, Edit3,
  MapPin, RefreshCw,
  ShieldAlert, ShieldCheck,
} from 'lucide-react';
import Loader from '../../../UI/Loader';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';
import { calculatePlanPrice, getPlanById } from '../../../Redux/Services/planServices';
import { mapApiPlan } from './planHelpers';
import { useTranslation } from '../../../../i18n/languageContextValue';

const ViewPlan = ({ plan, onClose, onEdit }) => {
  const { t } = useTranslation();
  const [freshPlan, setFreshPlan] = useState(plan);
  const [loading, setLoading] = useState(false);
  const [samplePanels, setSamplePanels] = useState(
    plan?.category === 'Industrial' ? 100 : 15
  );
  const [debouncedPanels, setDebouncedPanels] = useState(
    plan?.category === 'Industrial' ? 100 : 15
  );
  const [breakdown, setBreakdown] = useState(null);
  const [calcLoading, setCalcLoading] = useState(false);

  const planRawId = plan?.rawId;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedPanels(Math.max(1, Number(samplePanels) || 1));
    }, 300);
    return () => clearTimeout(timer);
  }, [samplePanels]);

  useEffect(() => {
    if (!planRawId) return;
    const controller = new AbortController();

    const loadDetail = async () => {
      setLoading(true);
      try {
        const res = await getPlanById(planRawId, controller.signal);
        if (res?.data) {
          setFreshPlan(mapApiPlan(res.data));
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
  }, [planRawId]);

  useEffect(() => {
    if (!planRawId) return;
    const controller = new AbortController();

    const runCalc = async () => {
      setCalcLoading(true);
      try {
        const res = await calculatePlanPrice(planRawId, debouncedPanels, controller.signal);
        setBreakdown(res?.data?.breakdown || null);
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        setBreakdown(null);
      } finally {
        if (!controller.signal.aborted) {
          setCalcLoading(false);
        }
      }
    };

    runCalc();
    return () => controller.abort();
  }, [planRawId, debouncedPanels]);

  if (!plan) return null;

  const activePlan = freshPlan || plan;
  const policy = activePlan.reschedulePolicy || {};

  return (
    <SideModel
      isOpen={Boolean(plan)}
      onClose={onClose}
      size="xl"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200/80 text-[#00397F] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {activePlan.name}
              </h2>
              <StatusBadge status={activePlan.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {activePlan.id} · {activePlan.code} · {activePlan.category === 'Industrial' ? t('common.industrial') : t('common.residential')} · ₹
              {activePlan.ratePerPanel}/{t('plans.panelUnit')} ({activePlan.billingBasis})
            </p>
          </div>
        </div>
      }
      headerActions={
        <button
          type="button"
          onClick={() => onEdit?.(activePlan)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>{t('plans.view.editPlan')}</span>
        </button>
      }
    >
      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F8FAFC] h-full">
        {loading && (
          <div className="bg-white rounded-xl border border-slate-200/80 px-3.5 py-2.5">
            <Loader variant="inline" size="sm" text={t('plans.view.refreshingDetails')} />
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {t('plans.view.description')}
            </span>
            <p className="text-xs sm:text-[13px] text-slate-700 mt-1">
              {activePlan.description || t('plans.view.defaultDescription')}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-xs">
            <div>
              <span className="text-slate-400 block">{t('plans.view.planIdCode')}</span>
              <span className="font-semibold text-slate-800">
                {activePlan.id} ({activePlan.code || '—'})
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">{t('plans.view.category')}</span>
              <span className="font-semibold text-slate-800">
                {activePlan.category === 'Industrial' ? t('common.industrial') : t('common.residential')}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">{t('plans.view.ratePerPanel')}</span>
              <span className="text-sm font-bold text-[#00397F]">₹{activePlan.ratePerPanel}</span>
            </div>
            <div>
              <span className="text-slate-400 block">{t('plans.view.billingBasisFreq')}</span>
              <span className="font-semibold text-slate-800">
                {activePlan.billingBasis} · {activePlan.billingFrequency}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">{t('plans.view.serviceFreqDuration')}</span>
              <span className="font-semibold text-slate-800">
                {activePlan.serviceFrequency} · {activePlan.durationMonths} {t('plans.form.moShort')}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">{t('plans.view.taxDiscountMin')}</span>
              <span className="font-semibold text-slate-800">
                {activePlan.taxPercent}% GST · {activePlan.discountLabel} · Min ₹
                {activePlan.minCharge}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">{t('plans.view.minPanels')}</span>
              <span className="font-semibold text-slate-800">{activePlan.minPanels}</span>
            </div>
            <div>
              <span className="text-slate-400 block">{t('plans.view.effectivePeriod')}</span>
              <span className="font-semibold text-slate-800">
                {activePlan.effectiveFrom || '—'} → {activePlan.effectiveTo || '—'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">{t('plans.view.lastUpdated')}</span>
              <span className="font-semibold text-slate-800">{activePlan.updatedAt || '—'}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {t('plans.view.livePriceBreakdown')}
            </h3>
            <div className="flex items-center gap-2">
              <label className="text-slate-500 font-medium">{t('plans.view.panelsLabel')}</label>
              <input
                type="number"
                min={1}
                value={samplePanels}
                onChange={(e) => setSamplePanels(e.target.value)}
                className="w-20 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-800 focus:border-[#00397F] focus:outline-none"
              />
            </div>
          </div>

          {calcLoading ? (
            <Loader variant="inline" size="sm" text={t('plans.view.calculatingBreakdown')} />
          ) : breakdown ? (
            <div className="space-y-2">
              {breakdown.formula && (
                <p className="text-[11.5px] text-slate-500 bg-slate-50 rounded-lg px-2.5 py-1.5">
                  {breakdown.formula}
                </p>
              )}
              <div className="flex justify-between text-slate-600">
                <span>{t('plans.view.baseAmount')}</span>
                <span className="font-medium text-slate-800">
                  ₹{Number(breakdown.base_amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>
                  {t('plans.view.discount')} ({breakdown.discount_type === 'percentage'
                    ? `${breakdown.discount_value}%`
                    : breakdown.discount_type === 'fixed'
                      ? `₹${breakdown.discount_value}`
                      : t('plans.view.none')})
                </span>
                <span className="text-emerald-700 font-medium">
                  -₹{Number(breakdown.discount_amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{t('plans.view.taxableAmount')}</span>
                <span className="font-medium text-slate-800">
                  ₹{Number(breakdown.taxable_amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{t('plans.view.gst')} ({breakdown.tax_percent ?? activePlan.taxPercent}%)</span>
                <span>+₹{Number(breakdown.tax_amount || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-2 border-t border-slate-100 flex justify-between text-sm font-bold text-[#00397F]">
                <span>{t('plans.view.totalPayable')}</span>
                <span>₹{Number(breakdown.total_payable || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>
          ) : (
            <p className="text-slate-400">{t('plans.view.breakdownUnavailable')}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#00397F]" />
              {t('plans.view.includedServices')} ({activePlan.inclusions.length})
            </h3>
            {activePlan.inclusions.length === 0 ? (
              <p className="text-xs text-slate-400">{t('plans.view.noInclusions')}</p>
            ) : (
              <ul className="space-y-1.5 text-xs text-slate-700">
                {activePlan.inclusions.map((inc, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Ban className="w-3.5 h-3.5 text-rose-500" />
              {t('plans.view.excludedServices')} ({activePlan.exclusions.length})
            </h3>
            {activePlan.exclusions.length === 0 ? (
              <p className="text-xs text-slate-400">{t('plans.view.noExclusions')}</p>
            ) : (
              <ul className="space-y-1.5 text-xs text-slate-700">
                {activePlan.exclusions.map((exc, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 shrink-0" />
                    <span>{exc}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#00397F]" />
            {t('plans.view.eligibleServiceAreas')}
          </h3>
          {activePlan.eligibleAreas.length === 0 ? (
            <p className="text-slate-400">{t('plans.view.allServiceAreas')}</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {activePlan.eligibleAreas.map((zone) => (
                <span
                  key={zone}
                  className="inline-flex items-center rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-xs font-medium"
                >
                  {zone}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3 text-xs">
          <div>
            <p className="font-bold text-slate-800 flex items-center gap-1.5">
              <CalendarClock className="w-3.5 h-3.5 text-sky-600" />
              {t('plans.view.reschedulingPolicy')}
            </p>
            <p className="text-slate-600 mt-1">
              {t('plans.view.cutoff')}: <strong>{policy.cutoff_hours ?? 24} {t('plans.view.hours')}</strong> · {t('plans.view.maxReschedules')}:{' '}
              <strong>{policy.max_reschedules_per_month ?? 2}/{t('plans.view.perMonth')}</strong>
            </p>
            {policy.notes && <p className="text-slate-500 mt-0.5">{policy.notes}</p>}
          </div>
          <div className="pt-2 border-t border-slate-100">
            <p className="font-bold text-slate-800">{t('plans.view.cancellationPolicy')}</p>
            <p className="text-slate-600 mt-0.5">{activePlan.cancellationPolicy || '—'}</p>
          </div>
          <div className="pt-2 border-t border-slate-100">
            <p className="font-bold text-slate-800 flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5 text-[#00397F]" />
              {t('plans.view.renewalTerms')}
            </p>
            <p className="text-slate-600 mt-0.5">{activePlan.renewalTerms || '—'}</p>
          </div>
        </div>

        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <span>
            {t('plans.view.safeguardNote')}
            {activePlan.effectiveFrom ? ` (${t('plans.view.fromLabel')} ${activePlan.effectiveFrom})` : ''}.
          </span>
        </div>
      </div>
    </SideModel>
  );
};

export default ViewPlan;