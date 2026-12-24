import { useState } from 'react';
import {
  Ban,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Edit3,
  History,
  Layers,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
  UserCog,
} from 'lucide-react';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';


const ViewJob = ({ job, onClose, onEdit, onQuickAction }) => {
  const [drawerTab, setDrawerTab] = useState('details');

  if (!job) return null;

  return (
    <SideModel
      isOpen={Boolean(job)}
      onClose={onClose}
      size="xl"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200/80 text-[#00397F] flex items-center justify-center shrink-0">
            <CalendarClock className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {job.id} · {job.customerName}
              </h2>
              <StatusBadge status={job.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {job.date} · {job.slot} · {job.siteName}
            </p>
          </div>
        </div>
      }
      headerActions={
        <button
          type="button"
          onClick={() => onEdit?.(job)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Reschedule / Assign</span>
        </button>
      }
    >
      <div className="flex flex-col h-full">
        <div className="px-5 pt-2 border-b border-slate-200 flex items-center gap-5 overflow-x-auto bg-white shrink-0">
          {[
            { key: 'details', label: 'Booking & Service Details' },
            { key: 'history', label: `Booking History (${(job.auditLog || []).length})` },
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#00397F]" />
                    Requested Date & Time
                  </h3>
                  <p className="text-sm font-bold text-slate-900">
                    {job.date} · {job.slot}
                  </p>
                  <p className="text-slate-500">
                    Monthly Occurrence: <strong className="text-slate-700">Month {job.monthIndex || 1} / 12</strong>
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <UserCog className="w-3.5 h-3.5 text-sky-600" />
                    Assigned Technician
                  </h3>
                  <p className="text-sm font-bold text-slate-900">{job.technician}</p>
                  <p className="text-slate-500">
                    Zone: <strong className="text-slate-700">{job.zone}</strong>
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#00397F]" />
                  Customer Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-slate-400 block">Customer Name</span>
                    <span className="font-semibold text-slate-800">{job.customerName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Customer ID</span>
                    <span className="font-semibold text-slate-800">{job.customerId || 'CUST-001'}</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#00397F] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-slate-400 block">Contact Mobile</span>
                      <span className="font-semibold text-slate-800">
                        {job.customerMobile || '+91 98765 43210'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-amber-600" />
                  Property Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 block">Property Name</span>
                    <span className="font-semibold text-slate-800">{job.siteName}</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#00397F] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-slate-400 block">Location & Zone</span>
                      <span className="font-semibold text-slate-800">
                        {job.location || `${job.siteName}, ${job.zone}`}
                      </span>
                    </div>
                  </div>
                </div>
                {job.notes && (
                  <p className="pt-2 border-t border-slate-100 text-slate-600">
                    <strong className="text-slate-700">Access / Service Notes:</strong> {job.notes}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-violet-600" />
                    Solar Installation Details
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-slate-400 block">Category</span>
                      <span className="font-semibold text-slate-800">{job.category}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Panels</span>
                      <span className="font-semibold text-slate-800">{job.panels} Panels</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Capacity</span>
                      <span className="font-semibold text-slate-800">
                        {job.capacityKw || `${(job.panels * 0.54).toFixed(1)} kW`}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Roof Type</span>
                      <span className="font-semibold text-slate-800">
                        {job.roofType || (job.category === 'Industrial' ? 'Industrial Shed' : 'RCC Terrace')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#00397F]" />
                    Subscription Information
                  </h3>
                  <div className="space-y-1.5">
                    <div>
                      <span className="text-slate-400 block">Subscription ID</span>
                      <span className="font-semibold text-slate-800">
                        {job.subscriptionId || 'SUB-1001'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Plan Name</span>
                      <span className="font-semibold text-slate-800">
                        {job.planName ||
                          (job.category === 'Industrial'
                            ? 'Annual Industrial Care'
                            : 'Annual Residential Care')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Booking Actions
                </p>
                <div className="flex flex-wrap gap-2">
                  {(job.status === 'Scheduled' || job.status === 'Pending') && (
                    <button
                      type="button"
                      onClick={() => onQuickAction?.('confirm', job)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Confirm Booking</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onEdit?.(job)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 text-xs font-semibold text-[#00397F] cursor-pointer"
                  >
                    <UserCog className="w-3.5 h-3.5" />
                    <span>Reassign Technician</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEdit?.(job)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 text-xs font-semibold text-sky-800 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reschedule Booking</span>
                  </button>
                  {job.status !== 'Cancelled' && job.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => onQuickAction?.('cancel', job)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>Cancel Booking</span>
                    </button>
                  )}
                </div>
              </div>
            </>
          )}

          {drawerTab === 'history' && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" />
                Booking History
              </h3>
              {(job.auditLog || []).length === 0 ? (
                <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                  No booking changes recorded yet.
                </p>
              ) : (
                job.auditLog.map((log, idx) => (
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

export default ViewJob;