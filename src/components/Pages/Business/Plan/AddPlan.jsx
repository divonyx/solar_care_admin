import { useState } from 'react';
import { ShieldCheck, Sparkles } from 'lucide-react';
import Model from '../../../UI/Model';

const EMPTY_FORM = {
  name: '',
  code: '',
  description: '',
  category: 'Residential',
  ratePerPanel: 50,
  billingFrequency: 'Annual',
  billingBasis: 'Monthly',
  serviceFrequency: 'Monthly (12 visits/yr)',
  visitsPerYear: 12,
  taxPercent: 18,
  discountPercent: 0,
  minCharge: 500,
  effectiveFrom: '2026-04-01',
  eligibleZones: 'Adajan, Vesu, Piplod, Katargam, Varachha',
  reschedulingPolicy: 'Reschedule allowed up to 24 hours before visit (max 2 times/month).',
  inclusions:
    'Monthly solar panel cleaning, Visual crack & debris check, Before/after photos, Inverter status reading, Minor included labour (up to 30 mins)',
  exclusions:
    'Spare parts replacement, Major electrical/inverter repair (separate quotation), Unauthorized live electrical work',
  cancellationPolicy:
    'Prorated refund for unused months minus 10% administrative charge after 15-day notice.',
  renewalAutoOptional: true,
  renewalReminderDays: 15,
  renewalGraceDays: 7,
  status: 'Active',
  auditNote: '',
};


const AddPlan = ({ isOpen, onClose, plan = null, onSave }) => {
  const isEdit = Boolean(plan);

  const [formState, setFormState] = useState(() =>
    plan
      ? {
        name: plan.name || '',
        code: plan.code || '',
        description: plan.description || '',
        category: plan.category || 'Residential',
        ratePerPanel: plan.ratePerPanel ?? 50,
        billingFrequency: plan.billingFrequency || 'Annual',
        billingBasis: plan.billingBasis || 'Monthly',
        serviceFrequency: plan.serviceFrequency || 'Monthly (12 visits/yr)',
        visitsPerYear: plan.visitsPerYear ?? 12,
        taxPercent: plan.taxPercent ?? 18,
        discountPercent: plan.discountPercent ?? 0,
        minCharge: plan.minCharge ?? 500,
        effectiveFrom: plan.effectiveFrom || '2026-04-01',
        eligibleZones: Array.isArray(plan.eligibleZones)
          ? plan.eligibleZones.join(', ')
          : plan.eligibleZones || '',
        reschedulingPolicy:
          plan.reschedulingPolicy ||
          `Reschedule allowed up to ${plan.rescheduleCutoffHours ?? 24}h prior (max ${plan.maxReschedulesPerMonth ?? 2
          }/month).`,
        inclusions: Array.isArray(plan.inclusions)
          ? plan.inclusions.join(', ')
          : plan.inclusions || '',
        exclusions: Array.isArray(plan.exclusions)
          ? plan.exclusions.join(', ')
          : plan.exclusions || '',
        cancellationPolicy: plan.cancellationPolicy || '',
        renewalAutoOptional: plan.renewalSettings?.autoRenewalOptional ?? true,
        renewalReminderDays: plan.renewalSettings?.reminderDaysBeforeExpiry ?? 15,
        renewalGraceDays: plan.renewalSettings?.gracePeriodDays ?? 7,
        status: plan.status || 'Active',
        auditNote: '',
      }
      : EMPTY_FORM
  );
  const [formError, setFormError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    if (!formState.name.trim()) {
      setFormError('Plan name is required.');
      return;
    }
    const rate = Number(formState.ratePerPanel);
    if (!rate || rate <= 0) {
      setFormError('Rate per panel must be greater than zero.');
      return;
    }
    if (isEdit && !formState.auditNote.trim()) {
      setFormError('Audit note is required when editing a plan.');
      return;
    }

    onSave?.(
      {
        name: formState.name.trim(),
        code: formState.code.trim(),
        description: formState.description.trim(),
        category: formState.category,
        ratePerPanel: rate,
        billingFrequency: formState.billingFrequency,
        billingBasis: formState.billingBasis,
        serviceFrequency: formState.serviceFrequency,
        visitsPerYear: Math.max(1, Number(formState.visitsPerYear) || 12),
        taxPercent: Math.max(0, Number(formState.taxPercent) || 0),
        discountPercent: Math.max(0, Number(formState.discountPercent) || 0),
        minCharge: Math.max(0, Number(formState.minCharge) || 0),
        effectiveFrom: formState.effectiveFrom,
        eligibleZones: formState.eligibleZones
          .split(',')
          .map((z) => z.trim())
          .filter(Boolean),
        reschedulingPolicy: formState.reschedulingPolicy.trim(),
        inclusions: formState.inclusions
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        exclusions: formState.exclusions
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        cancellationPolicy: formState.cancellationPolicy.trim(),
        renewalSettings: {
          autoRenewalOptional: formState.renewalAutoOptional,
          reminderDaysBeforeExpiry: Math.max(1, Number(formState.renewalReminderDays) || 15),
          gracePeriodDays: Math.max(0, Number(formState.renewalGraceDays) || 7),
        },
        status: formState.status,
        auditNote: formState.auditNote.trim(),
      },
      plan?.id || null
    );
  };

  const samplePanels = formState.category === 'Industrial' ? 100 : 15;
  const isMonthlyBasis = String(formState.billingBasis).includes('Monthly');
  const sampleBase = isMonthlyBasis
    ? samplePanels * (Number(formState.ratePerPanel) || 0) * 12
    : samplePanels * (Number(formState.ratePerPanel) || 0);
  const sampleDiscount = Math.round((sampleBase * (Number(formState.discountPercent) || 0)) / 100);
  const sampleTaxable = Math.max(Number(formState.minCharge) || 0, sampleBase - sampleDiscount);
  const sampleTotal = sampleTaxable + Math.round((sampleTaxable * (Number(formState.taxPercent) || 0)) / 100);

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={isEdit ? ShieldCheck : Sparkles}
      title={isEdit ? `Edit Plan (${plan.id})` : 'Add New Service Plan'}
      subtitle="Configure rates, tax, discounts, minimum charges, service areas & policy terms"
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Plan Name *</label>
            <input
              type="text"
              value={formState.name}
              onChange={(e) => setFormState((s) => ({
                ...s,
                name: e.target.value
              }))}
              placeholder="e.g. Annual Residential Care"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Plan Code</label>
            <input
              type="text"
              value={formState.code}
              onChange={(e) => setFormState((s) => ({
                ...s,
                code: e.target.value
              }))}
              placeholder="PLAN-RES-01"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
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
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Property Category
            </label>
            <select
              value={formState.category}
              onChange={(e) =>
                setFormState((s) => ({
                  ...s,
                  category: e.target.value,
                  ratePerPanel: isEdit ? s.ratePerPanel : e.target.value === 'Industrial' ? 30 : 50,
                }))
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="Residential">Residential</option>
              <option value="Industrial">Industrial</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Rate Per Panel (₹) *
            </label>
            <input
              type="number"
              min={1}
              value={formState.ratePerPanel}
              onChange={(e) => setFormState((s) => ({
                ...s,
                ratePerPanel: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Billing Basis
            </label>
            <select
              value={formState.billingBasis}
              onChange={(e) => setFormState((s) => ({
                ...s,
                billingBasis: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="Monthly">Monthly</option>
              <option value="Annual">Annual</option>
              <option value="Per Visit">Per Visit</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Billing Frequency
            </label>
            <select
              value={formState.billingFrequency}
              onChange={(e) => setFormState((s) => ({
                ...s,
                billingFrequency: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="Annual">Annual</option>
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
              <option value="Per Visit">Per Visit</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Service Frequency
            </label>
            <select
              value={formState.serviceFrequency}
              onChange={(e) => {
                const val = e.target.value;
                setFormState((s) => ({
                  ...s,
                  serviceFrequency: val,
                  visitsPerYear: val.includes('12') ? 12 : val.includes('4') ? 4 : 1,
                }));
              }}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs sm:text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="Monthly (12 visits/yr)">Monthly (12 visits/yr)</option>
              <option value="Quarterly (4 visits/yr)">Quarterly (4 visits/yr)</option>
              <option value="Other (One-Time)">Other (One-Time)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Tax (%)</label>
            <input
              type="number"
              min={0}
              value={formState.taxPercent}
              onChange={(e) => setFormState((s) => ({
                ...s,
                taxPercent: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Discount (%)</label>
            <input
              type="number"
              min={0}
              max={100}
              value={formState.discountPercent}
              onChange={(e) => setFormState((s) => ({
                ...s,
                discountPercent: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Min Charges (₹)
            </label>
            <input
              type="number"
              min={0}
              value={formState.minCharge}
              onChange={(e) => setFormState((s) => ({
                ...s,
                minCharge: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
            <select
              value={formState.status}
              onChange={(e) => setFormState((s) => ({
                ...s,
                status: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Included Services (comma-separated)
            </label>
            <textarea
              rows={2}
              value={formState.inclusions}
              onChange={(e) => setFormState((s) => ({
                ...s,
                inclusions: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs sm:text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Excluded Services (comma-separated)
            </label>
            <textarea
              rows={2}
              value={formState.exclusions}
              onChange={(e) => setFormState((s) => ({
                ...s,
                exclusions: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs sm:text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Eligible Service Areas (comma-separated)
            </label>
            <input
              type="text"
              value={formState.eligibleZones}
              onChange={(e) => setFormState((s) => ({
                ...s,
                eligibleZones: e.target.value
              }))}
              placeholder="Adajan, Vesu, Piplod, Sachin GIDC"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Effective Date</label>
            <input
              type="date"
              value={formState.effectiveFrom}
              onChange={(e) => setFormState((s) => ({
                ...s,
                effectiveFrom: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Rescheduling Policy
            </label>
            <input
              type="text"
              value={formState.reschedulingPolicy}
              onChange={(e) => setFormState((s) => ({
                ...s,
                reschedulingPolicy: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Cancellation Policy
            </label>
            <input
              type="text"
              value={formState.cancellationPolicy}
              onChange={(e) => setFormState((s) => ({
                ...s,
                cancellationPolicy: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Renewal Terms
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={formState.renewalAutoOptional}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    renewalAutoOptional: e.target.checked
                  }))
                }
                className="w-4 h-4 rounded border-slate-300 text-[#00397F] focus:ring-[#00397F]"
              />
              Allow optional auto-renewal
            </label>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Reminder Before Expiry (days)
              </label>
              <input
                type="number"
                min={1}
                value={formState.renewalReminderDays}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    renewalReminderDays: e.target.value
                  }))
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#00397F] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Renewal Grace Period (days)
              </label>
              <input
                type="number"
                min={0}
                value={formState.renewalGraceDays}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    renewalGraceDays: e.target.value
                  }))
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#00397F] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Audit Note {isEdit && <span className="text-rose-500">*</span>}
          </label>
          <input
            type="text"
            value={formState.auditNote}
            onChange={(e) => setFormState((s) => ({
              ...s,
              auditNote: e.target.value
            }))}
            placeholder="Reason for rate or policy configuration update"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
          />
        </div>

        <div className="rounded-xl bg-blue-50/70 border border-blue-200/70 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[#00224D]">
            Example ({samplePanels} {formState.category.toLowerCase()} panels × ₹
            {formState.ratePerPanel || 0}
            {isMonthlyBasis ? ' × 12 mo' : ''})
          </span>
          <span className="font-bold text-[#00397F] text-sm">
            ₹{sampleTaxable.toLocaleString('en-IN')} taxable ({formState.discountPercent || 0}% off, min ₹{formState.minCharge || 0}) → ₹{sampleTotal.toLocaleString('en-IN')} incl. GST
          </span>
        </div>

        <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#00397F] hover:bg-[#002B61] px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
          >
            {isEdit ? 'Save Plan Changes' : 'Create Plan'}
          </button>
        </div>
      </form>
    </Model>
  );
};

export default AddPlan;