import { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Clock,
  FilePlus2,
  History,
  ShieldAlert,
  User,
  UserCog,
  Wrench,
} from 'lucide-react';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';


const ViewService = ({
  service,
  initialTab = 'execution',
  onClose,
  onAdvanceStatus,
  onEscalate,
  onCreateFollowUp,
  onRequestQuotation,
}) => {
  const [drawerTab, setDrawerTab] = useState(initialTab);

  if (!service) return null;

  return (
    <SideModel
      isOpen={Boolean(service)}
      onClose={onClose}
      size="xl"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200/80 text-[#00397F] flex items-center justify-center shrink-0">
            <Wrench className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {service.id} · {service.customerName}
              </h2>
              <StatusBadge status={service.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              Booking {service.bookingId} · {service.propertyName} · {service.scheduledDate}
            </p>
          </div>
        </div>
      }
      headerActions={
        service.nextLifecycleLabel && (
          <button
            type="button"
            onClick={() => onAdvanceStatus?.(service)}
            className="inline-flex items-center gap-1 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{service.nextLifecycleLabel}</span>
          </button>
        )
      }
    >
      <div className="flex flex-col h-full">
        <div className="px-5 pt-2 border-b border-slate-200 flex items-center gap-5 overflow-x-auto bg-white shrink-0">
          {[
            {
              key: 'execution',
              label: 'Execution & Timeline'
            },
            {
              key: 'history',
              label: `Execution Log (${(service.auditLog || []).length})`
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
          {drawerTab === 'execution' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                  <span className="text-[11px] text-slate-400 block">Job Status</span>
                  <div className="mt-1">
                    <StatusBadge status={service.status} />
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                  <span className="text-[11px] text-slate-400 block">Scheduled Date</span>
                  <span className="text-xs font-bold text-slate-900 mt-1 block">
                    {service.scheduledDate}
                  </span>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                  <span className="text-[11px] text-slate-400 block">Start Time</span>
                  <span className="text-xs font-bold text-slate-900 mt-1 block">
                    {service.startTime || '—'}
                  </span>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                  <span className="text-[11px] text-slate-400 block">Completion Time</span>
                  <span className="text-xs font-bold text-slate-900 mt-1 block">
                    {service.completionTime || '—'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <CalendarCheck className="w-3.5 h-3.5 text-[#00397F]" />
                    Booking & Customer Info
                  </h3>
                  <p className="font-bold text-slate-900">
                    {service.bookingId} · {service.subscriptionId}
                  </p>
                  <p className="text-slate-700 inline-flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {service.customerName} ({service.customerMobile})
                    </span>
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-sky-600" />
                    Property & Technician
                  </h3>
                  <p className="font-bold text-slate-900">
                    {service.propertyName} ({service.panels} panels)
                  </p>
                  <p className="text-slate-600">{service.propertyAddress}</p>
                  <p className="text-slate-700 inline-flex items-center gap-1.5 pt-0.5">
                    <UserCog className="w-3.5 h-3.5 text-[#00397F]" />
                    <span>
                      {service.technicianName} ({service.technicianMobile})
                    </span>
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#00397F]" />
                  Service Lifecycle Timeline
                </h3>
                <ol className="relative border-l-2 border-blue-200 ml-2.5 space-y-3.5 pl-5">
                  {service.timeline.map((step, idx) => (
                    <li key={`${step.step}-${idx}`} className="relative">
                      <span
                        className={`absolute -left-[27px] top-0.5 w-3.5 h-3.5 rounded-full ring-4 ring-white ${step.done ? 'bg-[#00397F]' : 'bg-slate-300'}`}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-800">{step.step}</span>
                        <span className="text-slate-400">{step.time}</span>
                      </div>
                      {step.note && (
                        <p className="text-[11.5px] text-slate-500 mt-0.5">{step.note}</p>
                      )}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                    Safety / Access Issues
                  </h3>
                  <p className="text-slate-700 leading-relaxed">
                    {service.safetyIssue || 'No safety or site access blockers reported.'}
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    Follow-up Requirement
                  </h3>
                  <p className="text-slate-700 leading-relaxed">
                    {service.followUpRequirement || 'None required at this stage.'}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Admin Execution Controls
                </h3>
                <div className="flex flex-wrap gap-2">
                  {service.nextLifecycleLabel && (
                    <button
                      type="button"
                      onClick={() => onAdvanceStatus?.(service)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{service.nextLifecycleLabel}</span>
                    </button>
                  )}
                  {service.status !== 'Escalated' && service.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => onEscalate?.(service)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                    >
                      <AlertOctagon className="w-3.5 h-3.5" />
                      <span>Escalate Service</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onCreateFollowUp?.(service)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 text-xs font-semibold text-sky-800 cursor-pointer"
                  >
                    <FilePlus2 className="w-3.5 h-3.5" />
                    <span>Create Follow-up Job</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestQuotation?.(service)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800 cursor-pointer"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Request Quotation</span>
                  </button>
                </div>
              </div>
            </>
          )}

          {drawerTab === 'history' && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" />
                Service Execution Log
              </h3>
              {(service.auditLog || []).length === 0 ? (
                <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                  No administrative escalations or follow-ups logged yet.
                </p>
              ) : (
                service.auditLog.map((log, idx) => (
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

export default ViewService;