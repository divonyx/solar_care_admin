import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Building2, CalendarDays,
  CheckCircle2, CreditCard,
  FileText, Globe,
  History, Info,
  Mail, MapPin, Sun,
  MessageSquareWarning,
  Phone, ShieldCheck,
  User, Wrench,
} from 'lucide-react';
import Loader from '../../../UI/Loader';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';
import {
  getCustomerAddresses,
  getCustomerById,
  getCustomerInstallations,
} from '../../../Redux/Services/customerServices';
import { LANGUAGE_LABELS, resolveProfileImageUrl } from '../../../../utils/auth';

const capitalize = (val, fallback = 'Active') => {
  if (!val) return fallback;
  const str = String(val);
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

const formatDate = (iso) => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const ViewCustomer = ({ customer, onClose }) => {
  const [drawerTab, setDrawerTab] = useState('personal');
  const [detailData, setDetailData] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [installations, setInstallations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const customerRawId = customer?.rawId;

  useEffect(() => {
    if (!customerRawId) return;
    const controller = new AbortController();

    const loadCustomerDetails = async () => {
      setLoading(true);
      try {
        const [detailRes, addrRes, instRes] = await Promise.allSettled([
          getCustomerById(customerRawId, controller.signal),
          getCustomerAddresses(customerRawId, controller.signal),
          getCustomerInstallations(customerRawId, controller.signal),
        ]);

        if (controller.signal.aborted) return;

        if (detailRes.status === 'fulfilled' && detailRes.value?.data) {
          setDetailData(detailRes.value.data);
        }
        if (addrRes.status === 'fulfilled' && Array.isArray(addrRes.value?.data)) {
          setAddresses(addrRes.value.data);
        }
        if (instRes.status === 'fulfilled' && Array.isArray(instRes.value?.data)) {
          setInstallations(instRes.value.data);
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

    loadCustomerDetails();
    return () => controller.abort();
  }, [customerRawId]);

  if (!customer) return null;

  const displayName = detailData?.name || customer.name;
  const displayEmail = detailData?.email || customer.email;
  const displayPhone = detailData?.phone || customer.mobile;
  const displayStatus = detailData?.status ? capitalize(detailData.status) : customer.status;
  const displayLang =
    LANGUAGE_LABELS[detailData?.preferred_language] ||
    customer.preferredLanguage ||
    'English';
  const displayRegDate = detailData?.created_at
    ? formatDate(detailData.created_at)
    : customer.registrationDate;
  const displayPhoneVerified =
    detailData?.is_phone_verified !== undefined
      ? Boolean(detailData.is_phone_verified)
      : Boolean(customer.isPhoneVerified);
  const avatarUrl = detailData
    ? resolveProfileImageUrl(detailData)
    : customer.avatarUrl;

  const summary = detailData?.summary || customer.summary || {};
  const displayAddresses =
    addresses.length > 0
      ? addresses
      : Array.isArray(detailData?.addresses)
        ? detailData.addresses
        : [];
  const totalAddressesCount = Math.max(
    Number(summary.total_addresses ?? 0),
    displayAddresses.length
  );
  const totalInstallationsCount = Math.max(
    Number(summary.total_installations ?? 0),
    installations.length
  );
  const totalPanels = Math.max(
    Number(summary.total_active_panels ?? 0),
    installations.reduce((sum, inst) => sum + Number(inst.panel_count || 0), 0)
  );
  const residentialPanels = Number(summary.residential_panels ?? 0);
  const industrialPanels = Number(summary.industrial_panels ?? 0);

  const contracts = Array.isArray(customer.contracts) ? customer.contracts : [];
  const payments = Array.isArray(customer.payments) ? customer.payments : [];
  const visits = Array.isArray(customer.visits) ? customer.visits : [];
  const complaints = Array.isArray(customer.complaints) ? customer.complaints : [];
  const auditLog = Array.isArray(customer.auditLog) ? customer.auditLog : [];

  const initials = String(displayName || 'C')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const upcomingVisits = visits.filter((v) =>
    ['Scheduled', 'Upcoming', 'Assigned', 'In Progress'].includes(v.status)
  );
  const completedVisits = visits.filter((v) => v.status === 'Completed');
  const missedVisits = visits.filter((v) => ['Missed', 'Overdue'].includes(v.status));

  return (
    <SideModel
      isOpen={Boolean(customer)}
      onClose={onClose}
      size="xl"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          {avatarUrl && !imgFailed ? (
            <img
              src={avatarUrl}
              alt={displayName}
              onError={() => setImgFailed(true)}
              className="w-11 h-11 rounded-full object-cover ring-1 ring-slate-200 shrink-0"
            />
          ) : (
            <span
              className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${customer.avatarTone || 'bg-blue-100 text-[#00397F]'}`}
            >
              {initials}
            </span>
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {displayName}
              </h2>
              <StatusBadge status={displayStatus} />
              {displayPhoneVerified && (
                <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3 h-3" />
                  Phone Verified
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {customer.id} · Registered {displayRegDate}
            </p>
          </div>
        </div>
      }
    >
      <div className="flex flex-col h-full">
        <div className="px-5 pt-2 border-b border-slate-200 flex items-center gap-5 overflow-x-auto bg-white shrink-0">
          {[
            {
              key: 'personal',
              label: 'Personal Info',
            },
            {
              key: 'properties',
              label: `Properties & Solar (${displayAddresses.length + installations.length})`,
            },
            {
              key: 'subscriptions',
              label: `Subscriptions & Payments (${contracts.length})`,
            },
            {
              key: 'activity',
              label: `Service & Complaints (${visits.length + complaints.length})`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setDrawerTab(tab.key)}
              className={`py-2.5 text-xs sm:text-[13px] font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${drawerTab === tab.key
                ? 'border-[#00397F] text-[#00397F]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F8FAFC]">
          {loading && (
            <div className="bg-white rounded-xl border border-slate-200/80 px-3.5 py-2.5">
              <Loader
                variant="inline"
                size="sm"
                text="Loading latest customer details, addresses & installations..."
              />
            </div>
          )}

          {drawerTab === 'personal' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                  <span className="text-[11px] text-slate-400 block">Total Properties</span>
                  <span className="text-base font-bold text-slate-900">{totalAddressesCount}</span>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                  <span className="text-[11px] text-slate-400 block">Total Installations</span>
                  <span className="text-base font-bold text-slate-900">
                    {totalInstallationsCount}
                  </span>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                  <span className="text-[11px] text-slate-400 block">Active Panels</span>
                  <span className="text-base font-bold text-[#00397F]">{totalPanels}</span>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                  <span className="text-[11px] text-slate-400 block">Res / Ind Panels</span>
                  <span className="text-sm font-bold text-slate-800 block mt-0.5">
                    {residentialPanels} / {industrialPanels}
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
                    <span className="font-semibold text-slate-800">{displayName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Mobile Number</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#00397F]" />
                      {displayPhone}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Email</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-sky-600" />
                      {displayEmail || 'Not provided'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Preferred Language</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-slate-400" />
                      {displayLang}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Registration Date</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
                      {displayRegDate} · {customer.registrationSource || 'Customer App'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Account Status</span>
                    <div className="mt-0.5">
                      <StatusBadge status={displayStatus} />
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Phone Verification</span>
                    <span
                      className={`font-semibold ${displayPhoneVerified ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                    >
                      {displayPhoneVerified ? 'Verified' : 'Not Verified'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Role</span>
                    <span className="font-semibold text-slate-800">
                      {detailData?.role?.name || customer.role?.name || 'Customer'}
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
                  Read-only customer overview fetched live from the backend. Detailed property and
                  solar technical management is in <strong className="text-slate-800">Properties</strong>{' '}
                  and <strong className="text-slate-800">Solar Installations</strong>.
                </span>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#00397F]" />
                  Customer Properties / Addresses ({displayAddresses.length})
                </h3>
                {displayAddresses.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                    No properties registered for this customer yet.
                  </p>
                ) : (
                  displayAddresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <MapPin className="w-4 h-4 text-[#00397F] shrink-0" />
                          <h4 className="text-sm font-bold text-slate-800 truncate">
                            {addr.property_name || addr.label || `Property #${addr.id}`}
                          </h4>
                          {addr.is_default && (
                            <span className="text-[10px] font-semibold bg-blue-50 text-[#00397F] border border-blue-200 px-1.5 py-0.5 rounded-full">
                              Default
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          {addr.label && (
                            <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full border bg-slate-50 text-slate-700 border-slate-200">
                              {addr.label}
                            </span>
                          )}
                          <StatusBadge status={capitalize(addr.status)} />
                        </div>
                      </div>
                      <p className="text-xs sm:text-[13px] text-slate-600">
                        {[addr.full_address, addr.locality, addr.city, addr.state]
                          .filter(Boolean)
                          .join(', ')}
                        {addr.pincode ? ` - ${addr.pincode}` : ''}
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-slate-500">
                        {addr.service_zone && <span>Zone: {addr.service_zone}</span>}
                        {addr.contact_person && (
                          <span>
                            Contact: {addr.contact_person}
                            {addr.site_contact_number ? ` (${addr.site_contact_number})` : ''}
                          </span>
                        )}
                        {addr.landmark && <span>Landmark: {addr.landmark}</span>}
                      </div>
                      {addr.access_instructions && (
                        <p className="text-[11.5px] text-slate-500 pt-1 border-t border-slate-100">
                          <strong className="text-slate-600">Access:</strong>{' '}
                          {addr.access_instructions}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  Solar Installations ({installations.length})
                </h3>
                {installations.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                    No solar installations linked to this customer yet.
                  </p>
                ) : (
                  installations.map((inst) => (
                    <div
                      key={inst.id}
                      className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-slate-800">
                              {inst.installation_name || `Installation #${inst.id}`}
                            </h4>
                            <StatusBadge status={capitalize(inst.status)} />
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            INST-{String(inst.id).padStart(3, '0')} · {capitalize(inst.category)}
                            {inst.address?.property_name ? ` · ${inst.address.property_name}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-[#00397F] bg-blue-50 border border-blue-200/70 px-2.5 py-1 rounded-lg">
                            {inst.panel_count} Panels
                          </span>
                          <span className="font-semibold text-sky-700 bg-sky-50 border border-sky-200/70 px-2.5 py-1 rounded-lg">
                            {inst.capacity_kw} kW
                          </span>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-[11.5px] text-slate-600">
                        <div>
                          <span className="text-slate-400 block">Panel Make / Model</span>
                          <span className="font-medium text-slate-700">
                            {inst.panel_make_model || '—'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Inverter Make / Model</span>
                          <span className="font-medium text-slate-700">
                            {inst.inverter_make_model || '—'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Est. Pricing</span>
                          <span className="font-medium text-[#00397F]">
                            {inst.estimated_pricing
                              ? `₹${inst.estimated_pricing.estimated_monthly_amount}/mo (₹${inst.estimated_pricing.estimated_annual_amount}/yr)`
                              : '—'}
                          </span>
                        </div>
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
                  Subscription History ({contracts.length})
                </h3>
                {contracts.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                    No subscriptions recorded for this customer yet.
                  </p>
                ) : (
                  contracts.map((sub) => (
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
                  Payment & Invoice History ({payments.length})
                </h3>
                {payments.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                    No payments recorded yet.
                  </p>
                ) : (
                  payments.map((pay) => (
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
                  Service History ({visits.length})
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

                {visits.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                    No service visits recorded yet.
                  </p>
                ) : (
                  visits.map((v) => (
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
                  Complaint History ({complaints.length})
                </h3>
                {complaints.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                    No complaints submitted by this customer.
                  </p>
                ) : (
                  complaints.map((cmp) => (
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
                {auditLog.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                    No recent admin edits recorded.
                  </p>
                ) : (
                  auditLog.map((log, idx) => (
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