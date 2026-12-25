import { useState } from 'react';
import { Loader2, ShieldCheck, Sparkles } from 'lucide-react';
import Model from '../../../UI/Model';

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

const inputCls = () =>
  `w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 border-slate-200 focus:border-[#00397F] focus:ring-[#00397F]/15`;

const AddPlan = ({
  isOpen,
  onClose,
  plan = null,
  submitting = false,
  onSave
}) => {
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
      nextErrors.name = 'Plan name is required.';
    }
    if (!formState.code.trim()) {
      nextErrors.code = 'Plan code is required.';
    }
    const rate = Number(formState.rate_per_panel);
    if (!rate || rate <= 0) {
      nextErrors.rate_per_panel = 'Rate per panel must be greater than 0.';
    }
    const duration = Number(formState.duration_months);
    if (!duration || duration < 1) {
      nextErrors.duration_months = 'Duration must be at least 1 month.';
    }
    const minPanels = Number(formState.min_panels);
    if (!minPanels || minPanels < 1) {
      nextErrors.min_panels = 'Minimum panels must be at least 1.';
    }
    if (formState.discount_type === 'percentage' && Number(formState.discount_value) > 100) {
      nextErrors.discount_value = 'Percentage discount cannot exceed 100%.';
    }
    if (
      formState.effective_from &&
      formState.effective_to &&
      formState.effective_to < formState.effective_from
    ) {
      nextErrors.effective_to = 'End date must be after start date.';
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
      title={isEdit ? `Edit Plan (${plan.id})` : 'Add New Service Plan'}
      subtitle="Configure rates, tax, discounts, minimum charges, service areas & policy terms"
      size="xl"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Plan Name *</label>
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
              placeholder="e.g. Residential Annual Solar Care"
              className={inputCls(errors.name)}
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Plan Code *</label>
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
          <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
          <input
            type="text"
            value={formState.description}
            onChange={(e) => setFormState((s) => ({
              ...s,
              description: e.target.value
            }))}
            placeholder="Brief description of what this cleaning & maintenance plan covers"
            className={inputCls(false)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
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
              <option value="residential">Residential</option>
              <option value="industrial">Industrial</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Rate / Panel (₹) *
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
            <label className="block text-xs font-medium text-slate-700 mb-1">Billing Basis</label>
            <select
              value={formState.billing_basis}
              onChange={(e) => setFormState((s) => ({
                ...s,
                billing_basis: e.target.value
              }))}
              className={`${inputCls(false)} bg-white`}
            >
              <option value="per_panel_per_month">Per Panel / Month</option>
              <option value="per_panel_per_year">Per Panel / Year</option>
              <option value="per_visit">Per Visit</option>
              <option value="flat">Flat</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Billing Frequency
            </label>
            <select
              value={formState.billing_frequency}
              onChange={(e) => setFormState((s) => ({
                ...s,
                billing_frequency: e.target.value
              }))}
              className={`${inputCls(false)} bg-white`}
            >
              <option value="annual">Annual</option>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="one_time">One-Time</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Visits / Year</label>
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
              Duration (Months) *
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
            <label className="block text-xs font-medium text-slate-700 mb-1">Min Panels *</label>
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
            <label className="block text-xs font-medium text-slate-700 mb-1">Min Charge (₹)</label>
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
            <label className="block text-xs font-medium text-slate-700 mb-1">Tax (%)</label>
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
            <label className="block text-xs font-medium text-slate-700 mb-1">Discount Type</label>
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
              <option value="none">None</option>
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed (₹)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Discount Value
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
            <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
            <select
              value={formState.status}
              onChange={(e) => setFormState((s) => ({
                ...s,
                status: e.target.value
              }))}
              className={`${inputCls(false)} bg-white`}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Inclusions (comma-separated)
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
              Exclusions (comma-separated)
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
              Eligible Areas (comma-separated)
            </label>
            <input
              type="text"
              value={formState.eligible_areas}
              onChange={(e) => setFormState((s) => ({
                ...s,
                eligible_areas: e.target.value
              }))}
              placeholder="Surat, Vadodara"
              className={inputCls(false)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Effective From</label>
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
            <label className="block text-xs font-medium text-slate-700 mb-1">Effective To</label>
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
            Reschedule Policy
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Cutoff Hours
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
                Max / Month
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
              <label className="block text-[11px] font-medium text-slate-600 mb-1">Notes</label>
              <input
                type="text"
                value={formState.reschedule_notes}
                onChange={(e) => setFormState((s) => ({
                  ...s,
                  reschedule_notes: e.target.value
                }))}
                placeholder="Rescheduling policy notes"
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#00397F] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Cancellation Policy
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
            <label className="block text-xs font-medium text-slate-700 mb-1">Renewal Terms</label>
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
          Set as default plan for {formState.category === 'industrial' ? 'Industrial' : 'Residential'} category
        </label>

        <div className="rounded-xl bg-blue-50/70 border border-blue-200/70 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[#00224D]">
            Preview ({samplePanels} {formState.category} panels × ₹{formState.rate_per_panel || 0}
            {isMonthlyBasis ? ` × ${formState.duration_months || 12} mo` : ''})
          </span>
          <span className="font-bold text-[#00397F] text-sm">
            ₹{sampleTaxable.toLocaleString('en-IN')} taxable → ₹
            {sampleTotal.toLocaleString('en-IN')} incl. GST
          </span>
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
            <span>{submitting ? 'Saving...' : isEdit ? 'Save Plan Changes' : 'Create Plan'}</span>
          </button>
        </div>
      </form>
    </Model>
  );
};

export default AddPlan;