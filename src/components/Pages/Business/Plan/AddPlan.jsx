import { useState } from 'react';
import { Loader2, ShieldCheck, Sparkles } from 'lucide-react';
import Model from '../../../UI/Model';
import { useTranslation } from '../../../../i18n/languageContextValue';

const EMPTY_FORM = {
  name: '',
  code: '',
  description: '',
  category: 'residential',
  rate_per_panel: 50,
  billing_basis: 'per_panel_per_month',
  billing_frequency: 'annual',
  service_frequency_per_year: 12,
  duration_months: 12,
  min_charge: 0,
  min_panels: 1,
  tax_percent: 18,
  discount_type: 'none',
  discount_value: 0,
  inclusions:
    'Monthly solar panel cleaning, Visual panel condition check, Before and after service photos, Inverter display reading check',
  exclusions: 'Major electrical repairs, Spare parts and panel replacements',
  eligible_areas: 'Surat',
  reschedule_cutoff_hours: 24,
  reschedule_max_per_month: 2,
  reschedule_notes: 'Rescheduling one month does not change other months.',
  cancellation_policy: 'Refunds calculated on remaining unused visits as per policy.',
  renewal_terms: 'Optional annual renewal with explicit customer consent.',
  effective_from: '2026-01-01',
  effective_to: '2026-12-31',
  is_default: false,
  status: 'active',
};

const inputCls = () => `w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 border-slate-200 focus:border-[#00397F] focus:ring-[#00397F]/15`;

const AddPlan = ({
  isOpen,
  onClose,
  plan = null,
  submitting = false,
  onSave
}) => {
  const { t } = useTranslation();
  const isEdit = Boolean(plan);

  const [formState, setFormState] = useState(() =>
    plan
      ? {
        name: plan.name || '',
        code: plan.code || '',
        description: plan.description || '',
        category: plan.categoryRaw || 'residential',
        rate_per_panel: plan.ratePerPanel ?? 50,
        billing_basis: plan.billingBasisRaw || 'per_panel_per_month',
        billing_frequency: plan.billingFrequencyRaw || 'annual',
        service_frequency_per_year: plan.serviceFrequencyPerYear ?? 12,
        duration_months: plan.durationMonths ?? 12,
        min_charge: plan.minCharge ?? 0,
        min_panels: plan.minPanels ?? 1,
        tax_percent: plan.taxPercent ?? 18,
        discount_type: plan.discountType || 'none',
        discount_value: plan.discountValue ?? 0,
        inclusions: Array.isArray(plan.inclusions) ? plan.inclusions.join(', ') : '',
        exclusions: Array.isArray(plan.exclusions) ? plan.exclusions.join(', ') : '',
        eligible_areas: Array.isArray(plan.eligibleAreas) ? plan.eligibleAreas.join(', ') : '',
        reschedule_cutoff_hours: plan.reschedulePolicy?.cutoff_hours ?? 24,
        reschedule_max_per_month: plan.reschedulePolicy?.max_reschedules_per_month ?? 2,
        reschedule_notes: plan.reschedulePolicy?.notes || '',
        cancellation_policy: plan.cancellationPolicy || '',
        renewal_terms: plan.renewalTerms || '',
        effective_from: plan.effectiveFrom || '',
        effective_to: plan.effectiveTo || '',
        is_default: Boolean(plan.isDefault),
        status: plan.statusRaw || 'active',
      }
      : EMPTY_FORM
  );

  const [errors, setErrors] = useState({});
  const clearFieldError = (key) => {
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!formState.name.trim()) {
      nextErrors.name = t('plans.form.errNameRequired');
    }
    if (!formState.code.trim()) {
      nextErrors.code = t('plans.form.errCodeRequired');
    }
    const rate = Number(formState.rate_per_panel);
    if (!rate || rate <= 0) {
      nextErrors.rate_per_panel = t('plans.form.errRatePositive');
    }
    const duration = Number(formState.duration_months);
    if (!duration || duration < 1) {
      nextErrors.duration_months = t('plans.form.errDurationMin');
    }
    const minPanels = Number(formState.min_panels);
    if (!minPanels || minPanels < 1) {
      nextErrors.min_panels = t('plans.form.errMinPanels');
    }
    if (formState.discount_type === 'percentage' && Number(formState.discount_value) > 100) {
      nextErrors.discount_value = t('plans.form.errDiscountMax');
    }
    if (
      formState.effective_from &&
      formState.effective_to &&
      formState.effective_to < formState.effective_from
    ) {
      nextErrors.effective_to = t('plans.form.errEffectiveTo');
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});

    const payload = {
      name: formState.name.trim(),
      code: formState.code.trim(),
      description: formState.description.trim(),
      category: formState.category,
      rate_per_panel: rate,
      billing_basis: formState.billing_basis,
      billing_frequency: formState.billing_frequency,
      service_frequency_per_year: Math.max(1, Number(formState.service_frequency_per_year) || 12),
      duration_months: Math.max(1, duration),
      min_charge: Math.max(0, Number(formState.min_charge) || 0),
      min_panels: Math.max(1, minPanels),
      tax_percent: Math.max(0, Number(formState.tax_percent) || 0),
      discount_type: formState.discount_type,
      discount_value: formState.discount_type === 'none' ? 0 : Math.max(0, Number(formState.discount_value) || 0),
      inclusions: formState.inclusions.split(',').map((item) => item.trim()).filter(Boolean),
      exclusions: formState.exclusions.split(',').map((item) => item.trim()).filter(Boolean),
      eligible_areas: formState.eligible_areas.split(',').map((z) => z.trim()).filter(Boolean),
      reschedule_policy: {
        cutoff_hours: Math.max(0, Number(formState.reschedule_cutoff_hours) || 0),
        max_reschedules_per_month: Math.max(0, Number(formState.reschedule_max_per_month) || 0),
        notes: formState.reschedule_notes.trim(),
      },
      cancellation_policy: formState.cancellation_policy.trim(),
      renewal_terms: formState.renewal_terms.trim(),
      effective_from: formState.effective_from || undefined,
      effective_to: formState.effective_to || undefined,
      is_default: Boolean(formState.is_default),
      status: formState.status,
    };

    try {
      await onSave?.(payload, plan?.rawId || null);
    } catch {
    }
  };

  const samplePanels = formState.category === 'industrial' ? 100 : 15;
  const isMonthlyBasis = formState.billing_basis === 'per_panel_per_month';
  const sampleBase = isMonthlyBasis
    ? samplePanels * (Number(formState.rate_per_panel) || 0) * (Number(formState.duration_months) || 12)
    : samplePanels * (Number(formState.rate_per_panel) || 0);
  const sampleAfterMin = Math.max(Number(formState.min_charge) || 0, sampleBase);
  const sampleDiscount =
    formState.discount_type === 'percentage'
      ? Math.round((sampleAfterMin * (Number(formState.discount_value) || 0)) / 100)
      : formState.discount_type === 'fixed'
        ? Math.min(sampleAfterMin, Number(formState.discount_value) || 0)
        : 0;
  const sampleTaxable = Math.max(0, sampleAfterMin - sampleDiscount);
  const sampleTotal =
    sampleTaxable + Math.round((sampleTaxable * (Number(formState.tax_percent) || 0)) / 100);

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={isEdit ? ShieldCheck : Sparkles}
      title={isEdit ? `${t('plans.form.editTitle')} (${plan.id})` : t('plans.form.addTitle')}
      subtitle={t('plans.form.subtitle')}
      size="xl"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('plans.form.planName')}</label>
            <input
              type="text"
              value={formState.name}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  name: e.target.value
                }));
                clearFieldError('name');
              }}
              placeholder={t('plans.form.planNamePlaceholder')}
              className={inputCls(errors.name)}
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('plans.form.planCode')}</label>
            <input
              type="text"
              value={formState.code}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  code: e.target.value
                }));
                clearFieldError('code');
              }}
              placeholder="RES-ANNUAL-50"
              className={inputCls(errors.code)}
            />
            {errors.code && <p className="mt-1 text-xs text-red-600">{errors.code}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">{t('plans.form.description')}</label>
          <input
            type="text"
            value={formState.description}
            onChange={(e) => setFormState((s) => ({
              ...s,
              description: e.target.value
            }))}
            placeholder={t('plans.form.descriptionPlaceholder')}
            className={inputCls(false)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('plans.form.category')}</label>
            <select
              value={formState.category}
              onChange={(e) =>
                setFormState((s) => ({
                  ...s,
                  category: e.target.value,
                  rate_per_panel: isEdit ? s.rate_per_panel : e.target.value === 'industrial' ? 30 : 50,
                }))
              }
              className={`${inputCls(false)} bg-white`}
            >
              <option value="residential">{t('common.residential')}</option>
              <option value="industrial">{t('common.industrial')}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('plans.form.ratePerPanel')}
            </label>
            <input
              type="number"
              min={1}
              value={formState.rate_per_panel}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  rate_per_panel: e.target.value
                }));
                clearFieldError('rate_per_panel');
              }}
              className={inputCls(errors.rate_per_panel)}
            />
            {errors.rate_per_panel && (
              <p className="mt-1 text-xs text-red-600">{errors.rate_per_panel}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('plans.form.billingBasis')}</label>
            <select
              value={formState.billing_basis}
              onChange={(e) => setFormState((s) => ({
                ...s,
                billing_basis: e.target.value
              }))}
              className={`${inputCls(false)} bg-white`}
            >
              <option value="per_panel_per_month">{t('plans.form.billingBasisMonthly')}</option>
              <option value="per_panel_per_year">{t('plans.form.billingBasisYearly')}</option>
              <option value="per_visit">{t('plans.form.billingBasisVisit')}</option>
              <option value="flat">{t('plans.form.billingBasisFlat')}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('plans.form.billingFrequency')}
            </label>
            <select
              value={formState.billing_frequency}
              onChange={(e) => setFormState((s) => ({
                ...s,
                billing_frequency: e.target.value
              }))}
              className={`${inputCls(false)} bg-white`}
            >
              <option value="annual">{t('plans.form.freqAnnual')}</option>
              <option value="monthly">{t('plans.form.freqMonthly')}</option>
              <option value="quarterly">{t('plans.form.freqQuarterly')}</option>
              <option value="one_time">{t('plans.form.freqOneTime')}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('plans.form.visitsPerYear')}</label>
            <input
              type="number"
              min={1}
              value={formState.service_frequency_per_year}
              onChange={(e) =>
                setFormState((s) => ({
                  ...s,
                  service_frequency_per_year: e.target.value
                }))
              }
              className={inputCls(false)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('plans.form.durationMonths')}
            </label>
            <input
              type="number"
              min={1}
              value={formState.duration_months}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  duration_months: e.target.value
                }));
                clearFieldError('duration_months');
              }}
              className={inputCls(errors.duration_months)}
            />
            {errors.duration_months && (
              <p className="mt-1 text-xs text-red-600">{errors.duration_months}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('plans.form.minPanels')}</label>
            <input
              type="number"
              min={1}
              value={formState.min_panels}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  min_panels: e.target.value
                }));
                clearFieldError('min_panels');
              }}
              className={inputCls(errors.min_panels)}
            />
            {errors.min_panels && (
              <p className="mt-1 text-xs text-red-600">{errors.min_panels}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('plans.form.minCharge')}</label>
            <input
              type="number"
              min={0}
              value={formState.min_charge}
              onChange={(e) => setFormState((s) => ({
                ...s,
                min_charge: e.target.value
              }))}
              className={inputCls(false)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('plans.form.taxPercent')}</label>
            <input
              type="number"
              min={0}
              value={formState.tax_percent}
              onChange={(e) => setFormState((s) => ({
                ...s,
                tax_percent: e.target.value
              }))}
              className={inputCls(false)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('plans.form.discountType')}</label>
            <select
              value={formState.discount_type}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  discount_type: e.target.value,
                  discount_value: e.target.value === 'none' ? 0 : s.discount_value,
                }));
                clearFieldError('discount_value');
              }}
              className={`${inputCls(false)} bg-white`}
            >
              <option value="none">{t('plans.form.discountNone')}</option>
              <option value="percentage">{t('plans.form.discountPercentage')}</option>
              <option value="fixed">{t('plans.form.discountFixed')}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('plans.form.discountValue')}
            </label>
            <input
              type="number"
              min={0}
              disabled={formState.discount_type === 'none'}
              value={formState.discount_value}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  discount_value: e.target.value
                }));
                clearFieldError('discount_value');
              }}
              className={`${inputCls(errors.discount_value)} disabled:bg-slate-50`}
            />
            {errors.discount_value && (
              <p className="mt-1 text-xs text-red-600">{errors.discount_value}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('plans.form.status')}</label>
            <select
              value={formState.status}
              onChange={(e) => setFormState((s) => ({
                ...s,
                status: e.target.value
              }))}
              className={`${inputCls(false)} bg-white`}
            >
              <option value="active">{t('common.active')}</option>
              <option value="inactive">{t('common.inactive')}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('plans.form.inclusions')}
            </label>
            <textarea
              rows={2}
              value={formState.inclusions}
              onChange={(e) => setFormState((s) => ({
                ...s,
                inclusions: e.target.value
              }))}
              className={inputCls(false)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('plans.form.exclusions')}
            </label>
            <textarea
              rows={2}
              value={formState.exclusions}
              onChange={(e) => setFormState((s) => ({
                ...s,
                exclusions: e.target.value
              }))}
              className={inputCls(false)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('plans.form.eligibleAreas')}
            </label>
            <input
              type="text"
              value={formState.eligible_areas}
              onChange={(e) => setFormState((s) => ({
                ...s,
                eligible_areas: e.target.value
              }))}
              placeholder={t('plans.form.eligibleAreasPlaceholder')}
              className={inputCls(false)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('plans.form.effectiveFrom')}</label>
            <input
              type="date"
              value={formState.effective_from}
              onChange={(e) => setFormState((s) => ({
                ...s,
                effective_from: e.target.value
              }))}
              className={inputCls(false)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('plans.form.effectiveTo')}</label>
            <input
              type="date"
              value={formState.effective_to}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  effective_to: e.target.value
                }));
                clearFieldError('effective_to');
              }}
              className={inputCls(errors.effective_to)}
            />
            {errors.effective_to && (
              <p className="mt-1 text-xs text-red-600">{errors.effective_to}</p>
            )}
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {t('plans.form.reschedulePolicy')}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {t('plans.form.cutoffHours')}
              </label>
              <input
                type="number"
                min={0}
                value={formState.reschedule_cutoff_hours}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    reschedule_cutoff_hours: e.target.value
                  }))
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#00397F] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {t('plans.form.maxPerMonth')}
              </label>
              <input
                type="number"
                min={0}
                value={formState.reschedule_max_per_month}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    reschedule_max_per_month: e.target.value
                  }))
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#00397F] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-slate-600 mb-1">{t('plans.form.notes')}</label>
              <input
                type="text"
                value={formState.reschedule_notes}
                onChange={(e) => setFormState((s) => ({
                  ...s,
                  reschedule_notes: e.target.value
                }))}
                placeholder={t('plans.form.rescheduleNotesPlaceholder')}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#00397F] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('plans.form.cancellationPolicy')}
            </label>
            <input
              type="text"
              value={formState.cancellation_policy}
              onChange={(e) => setFormState((s) => ({
                ...s,
                cancellation_policy: e.target.value
              }))}
              className={inputCls(false)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('plans.form.renewalTerms')}</label>
            <input
              type="text"
              value={formState.renewal_terms}
              onChange={(e) => setFormState((s) => ({
                ...s,
                renewal_terms: e.target.value
              }))}
              className={inputCls(false)}
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={formState.is_default}
            onChange={(e) => setFormState((s) => ({
              ...s,
              is_default: e.target.checked
            }))}
            className="w-4 h-4 rounded border-slate-300 text-[#00397F] focus:ring-[#00397F]"
          />
          {t('plans.form.setDefaultPrefix')} {formState.category === 'industrial' ? t('common.industrial') : t('common.residential')} {t('plans.form.setDefaultSuffix')}
        </label>

        <div className="rounded-xl bg-blue-50/70 border border-blue-200/70 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[#00224D]">
            {t('plans.form.preview')} ({samplePanels} {formState.category === 'industrial' ? t('common.industrial') : t('common.residential')} {t('plans.panelsLabel')} × ₹{formState.rate_per_panel || 0}
            {isMonthlyBasis ? ` × ${formState.duration_months || 12} ${t('plans.form.moShort')}` : ''})
          </span>
          <span className="font-bold text-[#00397F] text-sm">
            ₹{sampleTaxable.toLocaleString('en-IN')} {t('plans.form.taxableLabel')} → ₹
            {sampleTotal.toLocaleString('en-IN')} {t('plans.form.inclGst')}
          </span>
        </div>

        <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
          >
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] disabled:opacity-60 px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{submitting ? t('plans.form.saving') : isEdit ? t('plans.form.saveChanges') : t('plans.form.createPlan')}</span>
          </button>
        </div>
      </form>
    </Model>
  );
};

export default AddPlan;