import { useState } from 'react';
import {
  Ban,
  CalendarClock,
  CheckCircle2,
  Edit3,
  History,
  MapPin,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';


const ViewPlan = ({ plan, onClose, onEdit }) => {
  const [drawerTab, setDrawerTab] = useState('details');

  if (!plan) return null;

  const samplePanels = plan.category === 'Industrial' ? 100 : 15;
  const isMonthly = plan.billingBasis === 'Monthly' || plan.billingBasis.includes('Monthly');
  const baseAmount = isMonthly
    ? samplePanels * plan.ratePerPanel * 12
    : samplePanels * plan.ratePerPanel;
  const discountAmount = Math.round((baseAmount * (plan.discountPercent || 0)) / 100);
  const taxableAmount = Math.max(plan.minCharge || 0, baseAmount - discountAmount);
  const taxAmount = Math.round((taxableAmount * (plan.taxPercent || 0)) / 100);
  const finalPayable = taxableAmount + taxAmount;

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
                {plan.name}
              </h2>
              <StatusBadge status={plan.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {plan.id} · {plan.code} · {plan.category} · ₹{plan.ratePerPanel}/panel (
              {plan.billingBasis})
            </p>
          </div>
        </div>
      }
      headerActions={
        <button
          type="button"
          onClick={() => onEdit?.(plan)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Edit Plan</span>
        </button>
      }
    >
      <div className="flex flex-col h-full">
        <div className="px-5 pt-2 border-b border-slate-200 flex items-center gap-5 overflow-x-auto bg-white shrink-0">
          {[
            {
              key: 'details',
              label: 'Plan Rates & Policies'
            },
            {
              key: 'audit',
              label: `Pricing Audit History (${plan.auditLog.length})`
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
          {drawerTab === 'details' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Description
                  </span>
                  <p className="text-xs sm:text-[13px] text-slate-700 mt-1">
                    {plan.description || 'Scheduled solar panel cleaning and preventive check plan.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-xs">
                  <div>
                    <span className="text-slate-400 block">Plan ID & Code</span>
                    <span className="font-semibold text-slate-800">
                      {plan.id} ({plan.code})
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Category</span>
                    <span className="font-semibold text-slate-800">{plan.category}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Rate Per Panel</span>
                    <span className="text-sm font-bold text-[#00397F]">₹{plan.ratePerPanel}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Billing Basis / Frequency</span>
                    <span className="font-semibold text-slate-800">
                      {plan.billingBasis} · {plan.billingFrequency}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Service Frequency</span>
                    <span className="font-semibold text-slate-800">{plan.serviceFrequency}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Tax, Discount & Min Charge</span>
                    <span className="font-semibold text-slate-800">
                      {plan.taxPercent}% GST · {plan.discountPercent}% off · Min ₹{plan.minCharge}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Effective Date</span>
                    <span className="font-semibold text-slate-800">{plan.effectiveFrom}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Sample Price Calculation ({samplePanels} panels)
                </h3>
                <div className="flex justify-between text-slate-600">
                  <span>
                    Base ({samplePanels} × ₹{plan.ratePerPanel}
                    {isMonthly ? ' × 12 mo' : ''})
                  </span>
                  <span className="font-medium text-slate-800">
                    ₹{baseAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Discount ({plan.discountPercent}%)</span>
                  <span className="text-[#00397F]">
                    -₹{discountAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST ({plan.taxPercent}%)</span>
                  <span>+₹{taxAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex justify-between text-sm font-bold text-slate-900">
                  <span>Total Payable</span>
                  <span>₹{finalPayable.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#00397F]" />
                    Included Services
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {plan.inclusions.map((inc, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Ban className="w-3.5 h-3.5 text-rose-500" />
                    Excluded Services
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {plan.exclusions.map((exc, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 shrink-0" />
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#00397F]" />
                  Eligible Service Areas
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {(plan.eligibleZones || []).map((zone) => (
                    <span
                      key={zone}
                      className="inline-flex items-center rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-xs font-medium"
                    >
                      {zone}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3 text-xs">
                <div>
                  <p className="font-bold text-slate-800 flex items-center gap-1.5">
                    <CalendarClock className="w-3.5 h-3.5 text-sky-600" />
                    Rescheduling Policy
                  </p>
                  <p className="text-slate-600 mt-0.5">{plan.reschedulingPolicy}</p>
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <p className="font-bold text-slate-800">Cancellation Policy</p>
                  <p className="text-slate-600 mt-0.5">{plan.cancellationPolicy}</p>
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <p className="font-bold text-slate-800 flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5 text-[#00397F]" />
                    Renewal Terms
                  </p>
                  <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-slate-600">
                    <span>
                      Auto-renewal:{' '}
                      <strong className="text-slate-800">
                        {plan.renewalSettings?.autoRenewalOptional
                          ? 'Optional (customer consent)'
                          : 'Manual only'}
                      </strong>
                    </span>
                    <span>
                      Reminder:{' '}
                      <strong className="text-slate-800">
                        {plan.renewalSettings?.reminderDaysBeforeExpiry ?? 15} days before expiry
                      </strong>
                    </span>
                    <span>
                      Grace Period:{' '}
                      <strong className="text-slate-800">
                        {plan.renewalSettings?.gracePeriodDays ?? 7} days
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  Paid contract safeguard: editing active plan pricing requires confirmation and
                  applies only to new or renewal contracts from {plan.effectiveFrom}.
                </span>
              </div>
            </div>
          )}

          {drawerTab === 'audit' && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" />
                Pricing & Policy Change History
              </h3>
              {plan.auditLog.length === 0 ? (
                <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                  No rate or policy changes recorded yet.
                </p>
              ) : (
                plan.auditLog.map((log, idx) => (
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

export default ViewPlan;