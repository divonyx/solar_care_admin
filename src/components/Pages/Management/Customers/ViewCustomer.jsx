import { useState } from 'react';
import {
  Building2,
  CalendarDays,
  CreditCard,
  Edit3,
  FileText,
  Globe,
  History,
  Info,
  Mail,
  MapPin,
  MessageSquareWarning,
  Phone,
  ShieldCheck,
  Sun,
  User,
  Wrench,
} from 'lucide-react';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';


const ViewCustomer = ({ customer, onClose, onEdit }) => {
  const [drawerTab, setDrawerTab] = useState('personal');

  if (!customer) return null;

  const initials = String(customer.name || 'C')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const totalPanels = customer.installations.reduce((sum, inst) => sum + inst.panelCount, 0);
  const upcomingVisits = customer.visits.filter((v) =>
    ['Scheduled', 'Upcoming', 'Assigned', 'In Progress'].includes(v.status)
  );
  const completedVisits = customer.visits.filter((v) => v.status === 'Completed');
  const missedVisits = customer.visits.filter((v) =>
    ['Missed', 'Overdue'].includes(v.status)
  );

  return (
    <SideModel
      isOpen={Boolean(customer)}
      onClose={onClose}
      size="xl"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${customer.avatarTone || 'bg-blue-100 text-[#00397F]'}`}
          >
            {initials}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {customer.name}
              </h2>
              <StatusBadge status={customer.status} />
              {customer.isNew && (
                <span className="text-[10.5px] font-semibold bg-sky-50 text-sky-700 border border-sky-200 px-2 py-0.5 rounded-full">
                  New Customer
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {customer.id} · Registered {customer.registrationDate} ·{' '}
              {customer.registrationSource || 'Customer App'}
            </p>
          </div>
        </div>
      }
      headerActions={
        <button
          type="button"
          onClick={() => onEdit?.(customer)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Edit Customer</span>
        </button>
      }
    >
      <div className="flex flex-col h-full">
        <div className="px-5 pt-2 border-b border-slate-200 flex items-center gap-5 overflow-x-auto bg-white shrink-0">
          {[
            {
              key: 'personal',
              label: 'Personal Info'
            },
            {
              key: 'properties',
              label: `Properties & Solar (${customer.addresses.length})`,
            },
            {
              key: 'subscriptions',
              label: `Subscriptions & Payments (${customer.contracts.length})`,
            },
            {
              key: 'activity',
              label: `Service & Complaints (${customer.visits.length + customer.complaints.length})`,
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
          {drawerTab === 'personal' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                  <span className="text-[11px] text-slate-400 block">Total Properties</span>
                  <span className="text-base font-bold text-slate-900">{customer.totalSites}</span>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                  <span className="text-[11px] text-slate-400 block">Total Panels</span>
                  <span className="text-base font-bold text-slate-900">{totalPanels}</span>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                  <span className="text-[11px] text-slate-400 block">Subscription</span>
                  <div className="mt-1">
                    <StatusBadge status={customer.subscriptionStatus || 'None'} />
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                  <span className="text-[11px] text-slate-400 block">Complaints</span>
                  <span className="text-base font-bold text-slate-900">
                    {customer.complaints.length}
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#00397F]" />
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  <div>
                    <span className="text-slate-400 block">Full Name</span>
                    <span className="font-semibold text-slate-800">{customer.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Mobile Number</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#00397F]" />
                      {customer.mobile}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Email</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-sky-600" />
                      {customer.email || 'Not provided'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Preferred Language</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-slate-400" />
                      {customer.preferredLanguage || 'English'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Registration Date</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
                      {customer.registrationDate} · {customer.registrationSource || 'Customer App'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Account Status</span>
                    <div className="mt-0.5">
                      <StatusBadge status={customer.status} />
                    </div>
                  </div>
                  <div className="sm:col-span-2 pt-2 border-t border-slate-100">
                    <span className="text-slate-400 block">Primary City & Service Zone</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-600" />
                      {customer.zone ? `${customer.zone}, ` : ''}
                      {customer.city}, {customer.state}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {drawerTab === 'properties' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200/80 bg-slate-100/70 px-3.5 py-2.5 flex items-start gap-2 text-xs text-slate-600">
                <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <span>
                  Read-only customer overview. Detailed property editing, solar technical specs, and
                  panel-count change approvals are managed in{' '}
                  <strong className="text-slate-800">Properties</strong> and{' '}
                  <strong className="text-slate-800">Solar Installations</strong>.
                </span>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#00397F]" />
                  Customer Properties ({customer.addresses.length})
                </h3>
                {customer.addresses.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                    No properties registered for this customer yet.
                  </p>
                ) : (
                  customer.addresses.map((addr, index) => (
                    <div
                      key={`${addr.siteName}-${index}`}
                      className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-[#00397F] shrink-0" />
                          <h4 className="text-sm font-bold text-slate-800">{addr.siteName}</h4>
                        </div>
                        <span
                          className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full border ${(addr.propertyType || customer.type) === 'Industrial'
                            ? 'bg-violet-50 text-violet-700 border-violet-200'
                            : 'bg-blue-50 text-[#00397F] border-blue-200'}`}
                        >
                          {addr.propertyType || customer.type}
                        </span>
                      </div>
                      <p className="text-xs sm:text-[13px] text-slate-600">
                        {addr.address}, {addr.locality}, {addr.city}
                      </p>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  Solar Installations ({customer.installations.length})
                </h3>
                {customer.installations.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                    No solar installations linked to this customer yet.
                  </p>
                ) : (
                  customer.installations.map((inst) => (
                    <div
                      key={inst.id}
                      className="bg-white rounded-xl border border-slate-200/80 p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">{inst.siteName}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {inst.id} · {inst.category}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-semibold text-[#00397F] bg-blue-50 border border-blue-200/70 px-2.5 py-1 rounded-lg">
                          {inst.panelCount} Panels
                        </span>
                        <span className="font-semibold text-sky-700 bg-sky-50 border border-sky-200/70 px-2.5 py-1 rounded-lg">
                          {inst.capacityKw}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {drawerTab === 'subscriptions' && (
            <div className="space-y-4">
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00397F]" />
                  Subscription History ({customer.contracts.length})
                </h3>
                {customer.contracts.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                    No subscriptions recorded for this customer yet.
                  </p>
                ) : (
                  customer.contracts.map((sub) => (
                    <div
                      key={sub.id}
                      className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-slate-800">{sub.planName}</p>
                          <p className="text-xs text-slate-500">Subscription #{sub.id}</p>
                        </div>
                        <StatusBadge status={sub.status} />
                      </div>
                      <div className="pt-2 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="text-slate-400 block">Start Date</span>
                          <span className="font-semibold text-slate-700">{sub.startDate}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Expiry Date</span>
                          <span className="font-semibold text-slate-700">{sub.renewalDate}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Panels / Visits</span>
                          <span className="font-semibold text-slate-700">
                            {sub.panels} panels · {sub.visitsUsed}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-sky-600" />
                  Payment & Invoice History ({customer.payments.length})
                </h3>
                {customer.payments.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                    No payments recorded yet.
                  </p>
                ) : (
                  customer.payments.map((pay) => (
                    <div
                      key={pay.id}
                      className="bg-white rounded-xl border border-slate-200/80 p-3.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-0.5">
                        <p className="font-bold text-slate-800">{pay.id}</p>
                        <p className="text-slate-500">
                          {pay.date} · {pay.method}
                        </p>
                        {pay.invoiceId && (
                          <p className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-700">
                            <FileText className="w-3 h-3" />
                            <span>Invoice: {pay.invoiceId}</span>
                          </p>
                        )}
                      </div>
                      <div className="text-right space-y-1">
                        <p className="text-sm font-bold text-slate-900">
                          ₹{pay.amount.toLocaleString('en-IN')}
                        </p>
                        <StatusBadge status={pay.status} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {drawerTab === 'activity' && (
            <div className="space-y-4">
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-[#00397F]" />
                  Service History ({customer.visits.length})
                </h3>

                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white rounded-xl border border-slate-200/80 p-2.5 text-center">
                    <span className="text-[11px] text-slate-400 block">Upcoming</span>
                    <span className="text-sm font-bold text-sky-700">{upcomingVisits.length}</span>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200/80 p-2.5 text-center">
                    <span className="text-[11px] text-slate-400 block">Completed</span>
                    <span className="text-sm font-bold text-[#00397F]">
                      {completedVisits.length}
                    </span>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200/80 p-2.5 text-center">
                    <span className="text-[11px] text-slate-400 block">Missed</span>
                    <span className="text-sm font-bold text-rose-600">{missedVisits.length}</span>
                  </div>
                </div>

                {customer.visits.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                    No service visits recorded yet.
                  </p>
                ) : (
                  customer.visits.map((v) => (
                    <div
                      key={v.id}
                      className="bg-white rounded-xl border border-slate-200/80 p-3.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-800">
                          {v.id} · {v.date} ({v.slot})
                        </p>
                        <p className="text-slate-500">Technician: {v.technician}</p>
                      </div>
                      <StatusBadge status={v.status} />
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <MessageSquareWarning className="w-3.5 h-3.5 text-rose-500" />
                  Complaint History ({customer.complaints.length})
                </h3>
                {customer.complaints.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                    No complaints submitted by this customer.
                  </p>
                ) : (
                  customer.complaints.map((cmp) => (
                    <div
                      key={cmp.ticket}
                      className="bg-white rounded-xl border border-slate-200/80 p-3.5 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="font-bold text-slate-800">
                            {cmp.ticket} · {cmp.category}
                          </p>
                          <p className="text-slate-500">Priority: {cmp.priority}</p>
                        </div>
                        <StatusBadge status={cmp.status} />
                      </div>
                      {cmp.resolution && (
                        <div className="pt-2 border-t border-slate-100 text-slate-600">
                          <strong className="text-slate-700">Resolution:</strong> {cmp.resolution}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5" />
                  Account Audit Trail
                </h3>
                {customer.auditLog.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                    No recent admin edits recorded.
                  </p>
                ) : (
                  customer.auditLog.map((log, idx) => (
                    <div
                      key={`${log.at}-${idx}`}
                      className="bg-white rounded-xl border border-slate-200/80 p-3 text-xs"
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
            </div>
          )}
        </div>
      </div>
    </SideModel>
  );
};

export default ViewCustomer;