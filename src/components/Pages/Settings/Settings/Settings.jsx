import { useState } from 'react';
import {
  Bell,
  Building2,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  FileText,
  IndianRupee,
  Lock,
  MapPin,
  Plus,
  Save,
  Settings as SettingsIcon,
  ShieldCheck,
  X,
} from 'lucide-react';
import Card from '../../../UI/Card';
import ConfirmModel from '../../../UI/ConfirmModel';
import PageHeader from '../../../UI/PageHeader';
import StatusBadge from '../../../UI/StatusBadge';

const SETTINGS_SECTIONS = [
  { key: 'general', label: 'General Settings', icon: Building2 },
  { key: 'areas', label: 'Service Area Settings', icon: MapPin },
  { key: 'booking', label: 'Booking Settings', icon: CalendarClock },
  { key: 'pricing', label: 'Business, Tax & Pricing', icon: IndianRupee },
  { key: 'gateway', label: 'Payment Gateway Settings', icon: CreditCard },
  { key: 'subscription', label: 'Subscription Settings', icon: CreditCard },
  { key: 'notifications', label: 'Notification Settings', icon: Bell },
  { key: 'security', label: 'Admin Account & Security', icon: Lock },
  { key: 'legal', label: 'Legal & Policies', icon: FileText },
];

const ROLE_PERMISSIONS = [
  {
    role: 'Administrator',
    scope: 'Full system access across Management, Plans, Operations, Finance & Settings',
    canModifyPricing: true,
    canProcessRefunds: true,
  },
  {
    role: 'Operations Manager',
    scope: 'Customers, Properties, Bookings, Calendar, Technicians, Services & Complaints',
    canModifyPricing: false,
    canProcessRefunds: false,
  },
  {
    role: 'Finance / Support',
    scope: 'Subscriptions (Offline Ref), Payments, Invoices, Refunds & Complaints',
    canModifyPricing: false,
    canProcessRefunds: true,
  },
];

/**
 * Settings & System Configuration Module (/settings).
 * Centralizes all 8 configurable Solar Care rules & platform preferences.
 */
const Settings = () => {
  const [activeSection, setActiveSection] = useState('general');
  const [savedBanner, setSavedBanner] = useState('');
  const [confirmPricingSave, setConfirmPricingSave] = useState(false);

  // A. General Settings
  const [general, setGeneral] = useState({
    platformName: 'Solar Care',
    tagline: 'Clean Energy, Bright Future',
    contactEmail: 'support@solarcare.in',
    supportPhone: '+91 261 224 8800',
    businessAddress: '304 Green Energy Plaza, LP Savani Rd, Adajan, Surat, Gujarat 395009',
  });

  // B. Service Area Settings
  const [areas, setAreas] = useState({
    serviceAvailable: true,
    cities: ['Surat', 'Vadodara', 'Ahmedabad', 'Rajkot'],
    newCity: '',
    pinCodes: ['395009', '395007', '394230', '390010', '380015', '360024'],
    zones: ['Adajan', 'Vesu', 'Piplod', 'Katargam', 'Varachha', 'GIDC Sachin'],
    newPin: '',
    newZone: '',
  });

  // C. Booking Settings
  const [bookingCfg, setBookingCfg] = useState({
    workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    workingHours: '08:30 AM – 06:00 PM',
    timeSlots: ['08:30 AM', '09:30 AM', '10:30 AM', '11:30 AM', '02:00 PM', '03:30 PM', '05:00 PM'],
    newTimeSlot: '',
    cutoffHours: 4,
    rescheduleCutoffHours: 24,
    maxReschedulesPerMonth: 2,
    dailyCapacity: 6,
    minorRepairLimitMins: 30,
    complaintSlaHours: 24,
    complaintReopenDays: 7,
    holidays: [
      { date: '2026-12-25', label: 'Christmas Holiday' },
      { date: '2026-12-29', label: 'Grid Maintenance Blackout' },
    ],
    newHolidayDate: '',
    newHolidayLabel: '',
  });

  // D. Pricing Settings
  const [pricing, setPricing] = useState({
    residentialRate: 50,
    industrialRate: 30,
    billingBasis: 'Monthly',
    taxPercent: 18,
    industrialDiscountPercent: 5,
    minResidentialCharge: 500,
    minIndustrialCharge: 2500,
    effectiveDate: '2026-01-01',
  });

  // D2. Payment Gateway Settings
  const [gatewayCfg, setGatewayCfg] = useState({
    provider: 'Razorpay',
    mode: 'Live',
    keyId: 'rzp_live_SolarCare9921',
    webhookUrl: 'https://api.solarcare.in/webhooks/razorpay',
    verifyWebhookSignature: true,
    allowOfflineManualRef: true,
  });

  // E. Subscription Settings
  const [subRules, setSubRules] = useState({
    defaultBillingFrequency: 'Annual Upfront',
    reminderDaysBeforeExpiry: 15,
    gracePeriodDays: 7,
    allowAutoRenewal: true,
    cancellationNoticeDays: 15,
    cancellationAdminFeePercent: 10,
    autoSuspendAfterFailedDays: 5,
    autoExpireAfterGrace: true,
  });

  // F. Notification Settings
  const [notifCfg, setNotifCfg] = useState({
    pushEnabled: true,
    pushProvider: 'Firebase Cloud Messaging (FCM)',
    smsEnabled: true,
    smsSenderId: 'SLRCAR',
    emailEnabled: true,
    emailFrom: 'billing@solarcare.in',
    whatsappEnabled: true,
    whatsappBusinessNumber: '+91 98250 00100',
  });

  // G. Admin Account / Security Settings
  const [security, setSecurity] = useState({
    adminName: 'Admin',
    adminEmail: 'admin@solarcare.in',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactorEnabled: true,
    sessionTimeoutMins: 30,
    auditRetentionDays: 365,
    passwordError: '',
  });

  // H. Legal & Policies
  const [legal, setLegal] = useState({
    termsOfService:
      'Solar Care provides scheduled solar panel cleaning and preventive visual inspections in accordance with selected residential and industrial subscription plans.',
    privacyPolicy:
      'Customer contact information, property coordinates, and service photos are used strictly for service delivery, invoicing, and support compliance.',
    serviceTerms:
      'Technicians perform approved soft-brush and deionized-water cleaning with before/after photo verification and customer OTP acknowledgement.',
    cancellationRefundPolicy:
      'Residential cancellations require 15-day notice with prorated refund minus 10% admin fee. Industrial contracts require 30-day notice minus 15% fee.',
  });

  const handleSaveCurrentSection = (event) => {
    event?.preventDefault();
    setSavedBanner('');

    if (activeSection === 'pricing') {
      setConfirmPricingSave(true);
      return;
    }

    if (activeSection === 'security' && security.newPassword) {
      if (security.newPassword.length < 8) {
        setSecurity((s) => ({
          ...s,
          passwordError: 'New password must be at least 8 characters.',
        }));
        return;
      }
      if (security.newPassword !== security.confirmPassword) {
        setSecurity((s) => ({
          ...s,
          passwordError: 'New password and confirmation do not match.',
        }));
        return;
      }
      setSecurity((s) => ({
        ...s,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
        passwordError: '',
      }));
    }

    const sectionTitle =
      SETTINGS_SECTIONS.find((sec) => sec.key === activeSection)?.label || 'Settings';
    setSavedBanner(`${sectionTitle} saved successfully.`);
  };

  const handleConfirmPricingSave = (reason) => {
    setConfirmPricingSave(false);
    setSavedBanner(
      `Pricing Settings updated (Residential ₹${pricing.residentialRate}, Industrial ₹${pricing.industrialRate}, effective ${pricing.effectiveDate}). Reason: ${reason}. Existing paid contracts retain original rates.`
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        icon={SettingsIcon}
        title="Settings & System Configuration"
        subtitle="Manage platform profile, service areas, booking rules, default rates, notifications, security & policies"
        actions={
          <button
            type="button"
            onClick={handleSaveCurrentSection}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Settings</span>
          </button>
        }
      />

      {savedBanner && (
        <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-medium text-[#00397F]">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#00397F] shrink-0" />
            {savedBanner}
          </span>
          <button
            type="button"
            onClick={() => setSavedBanner('')}
            className="text-[#00397F] font-semibold hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Navigation Panel */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200/80 p-2 space-y-0.5">
          {SETTINGS_SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const active = activeSection === sec.key;
            return (
              <button
                key={sec.key}
                type="button"
                onClick={() => {
                  setActiveSection(sec.key);
                  setSavedBanner('');
                }}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer text-left ${active
                  ? 'bg-[#00397F] text-white'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{sec.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Form Panel */}
        <form onSubmit={handleSaveCurrentSection} className="lg:col-span-9 space-y-4">
          {/* A. General Settings */}
          {activeSection === 'general' && (
            <Card
              icon={Building2}
              title="General Settings"
              subtitle="Platform name, company logo, contact information & business headquarters"
            >
              <div className="space-y-4 text-xs">
                <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <svg
                    className="w-12 h-12 shrink-0"
                    viewBox="0 0 48 48"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <rect width="48" height="48" rx="12" fill="#00397F" />
                    <path d="M14 22a10 10 0 0 1 20 0H14Z" fill="#FBBF24" />
                    <path d="M8 23h14l-2 10H6l2-10Z" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="1.2" />
                    <path d="M25.5 23H40l2 10H27.5l-2-10Z" fill="#0284C7" stroke="#E0F2FE" strokeWidth="1.2" />
                  </svg>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{general.platformName}</p>
                    <p className="text-slate-500">Company Logo active across Admin Panel & Invoices</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Platform Name</label>
                    <input
                      type="text"
                      value={general.platformName}
                      onChange={(e) => setGeneral((g) => ({ ...g, platformName: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Brand Tagline</label>
                    <input
                      type="text"
                      value={general.tagline}
                      onChange={(e) => setGeneral((g) => ({ ...g, tagline: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Contact Email</label>
                    <input
                      type="email"
                      value={general.contactEmail}
                      onChange={(e) => setGeneral((g) => ({ ...g, contactEmail: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Support Phone</label>
                    <input
                      type="tel"
                      value={general.supportPhone}
                      onChange={(e) => setGeneral((g) => ({ ...g, supportPhone: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-medium text-slate-700 mb-1">
                      Business Address
                    </label>
                    <textarea
                      rows={2}
                      value={general.businessAddress}
                      onChange={(e) =>
                        setGeneral((g) => ({ ...g, businessAddress: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* B. Service Area Settings */}
          {activeSection === 'areas' && (
            <Card
              icon={MapPin}
              title="Service Area Settings"
              subtitle="Configure available cities, serviceable PIN codes, zones & service availability"
            >
              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                  <div>
                    <p className="font-bold text-slate-800">Platform Service Availability</p>
                    <p className="text-slate-500">
                      Allow new customer bookings and subscriptions across active zones
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setAreas((a) => ({ ...a, serviceAvailable: !a.serviceAvailable }))
                    }
                    className={`px-3 py-1.5 rounded-full font-semibold cursor-pointer ${areas.serviceAvailable
                      ? 'bg-blue-50 text-[#00397F] border border-blue-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                  >
                    {areas.serviceAvailable ? 'Service Active' : 'Paused'}
                  </button>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Available Cities ({areas.cities.length})
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {areas.cities.map((city) => (
                      <span
                        key={city}
                        className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 font-semibold text-[#00397F]"
                      >
                        {city}
                        <button
                          type="button"
                          aria-label={`Remove ${city}`}
                          onClick={() =>
                            setAreas((a) => ({
                              ...a,
                              cities: a.cities.filter((c) => c !== city),
                            }))
                          }
                          className="text-[#00397F] hover:text-rose-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2 max-w-xs">
                    <input
                      type="text"
                      value={areas.newCity}
                      onChange={(e) => setAreas((a) => ({ ...a, newCity: e.target.value }))}
                      placeholder="Add City"
                      className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!areas.newCity.trim()) return;
                        setAreas((a) => ({
                          ...a,
                          cities: [...new Set([...a.cities, a.newCity.trim()])],
                          newCity: '',
                        }));
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-800 text-white px-3 py-1.5 font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Serviceable PIN Codes ({areas.pinCodes.length})
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {areas.pinCodes.map((pin) => (
                      <span
                        key={pin}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-mono font-semibold text-slate-700"
                      >
                        {pin}
                        <button
                          type="button"
                          aria-label={`Remove ${pin}`}
                          onClick={() =>
                            setAreas((a) => ({
                              ...a,
                              pinCodes: a.pinCodes.filter((p) => p !== pin),
                            }))
                          }
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2 max-w-xs">
                    <input
                      type="text"
                      value={areas.newPin}
                      onChange={(e) => setAreas((a) => ({ ...a, newPin: e.target.value }))}
                      placeholder="Add 6-digit PIN"
                      className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!areas.newPin.trim()) return;
                        setAreas((a) => ({
                          ...a,
                          pinCodes: [...new Set([...a.pinCodes, a.newPin.trim()])],
                          newPin: '',
                        }));
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-800 text-white px-3 py-1.5 font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Service Zones ({areas.zones.length})
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {areas.zones.map((zone) => (
                      <span
                        key={zone}
                        className="inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-200 px-2.5 py-1 font-semibold text-sky-800"
                      >
                        {zone}
                        <button
                          type="button"
                          aria-label={`Remove ${zone}`}
                          onClick={() =>
                            setAreas((a) => ({
                              ...a,
                              zones: a.zones.filter((z) => z !== zone),
                            }))
                          }
                          className="text-sky-500 hover:text-rose-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2 max-w-xs">
                    <input
                      type="text"
                      value={areas.newZone}
                      onChange={(e) => setAreas((a) => ({ ...a, newZone: e.target.value }))}
                      placeholder="Add Service Zone"
                      className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!areas.newZone.trim()) return;
                        setAreas((a) => ({
                          ...a,
                          zones: [...new Set([...a.zones, a.newZone.trim()])],
                          newZone: '',
                        }));
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-800 text-white px-3 py-1.5 font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* C. Booking Settings */}
          {activeSection === 'booking' && (
            <Card
              icon={CalendarClock}
              title="Booking & Scheduling Settings"
              subtitle="Working days, hours, time slots, booking cut-offs, rescheduling limits, capacity & holidays"
            >
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-medium text-slate-700 mb-1.5">Working Days</label>
                  <div className="flex flex-wrap gap-1.5">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                      const active = bookingCfg.workingDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() =>
                            setBookingCfg((b) => ({
                              ...b,
                              workingDays: active
                                ? b.workingDays.filter((d) => d !== day)
                                : [...b.workingDays, day],
                            }))
                          }
                          className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${active
                            ? 'bg-[#00397F] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Working Hours</label>
                    <input
                      type="text"
                      value={bookingCfg.workingHours}
                      onChange={(e) =>
                        setBookingCfg((b) => ({ ...b, workingHours: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Booking Cut-off (Hours Prior)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={bookingCfg.cutoffHours}
                      onChange={(e) =>
                        setBookingCfg((b) => ({ ...b, cutoffHours: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Daily Technician Capacity
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={bookingCfg.dailyCapacity}
                      onChange={(e) =>
                        setBookingCfg((b) => ({ ...b, dailyCapacity: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Reschedule Cut-off (Hours Prior)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={bookingCfg.rescheduleCutoffHours}
                      onChange={(e) =>
                        setBookingCfg((b) => ({ ...b, rescheduleCutoffHours: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Max Reschedules / Month
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={bookingCfg.maxReschedulesPerMonth}
                      onChange={(e) =>
                        setBookingCfg((b) => ({ ...b, maxReschedulesPerMonth: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Minor Repair Included Limit (Mins)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={bookingCfg.minorRepairLimitMins}
                      onChange={(e) =>
                        setBookingCfg((b) => ({ ...b, minorRepairLimitMins: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Complaint SLA Response (Hours)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={bookingCfg.complaintSlaHours}
                      onChange={(e) =>
                        setBookingCfg((b) => ({ ...b, complaintSlaHours: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Complaint Reopen Window (Days)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={bookingCfg.complaintReopenDays}
                      onChange={(e) =>
                        setBookingCfg((b) => ({ ...b, complaintReopenDays: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1.5">
                    Available Time Slots
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {bookingCfg.timeSlots.map((slot) => (
                      <span
                        key={slot}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 text-slate-700 px-2.5 py-1 font-medium"
                      >
                        {slot}
                        <button
                          type="button"
                          aria-label={`Remove ${slot}`}
                          onClick={() =>
                            setBookingCfg((b) => ({
                              ...b,
                              timeSlots: b.timeSlots.filter((s) => s !== slot),
                            }))
                          }
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2 max-w-xs">
                    <input
                      type="text"
                      value={bookingCfg.newTimeSlot}
                      onChange={(e) => setBookingCfg((b) => ({ ...b, newTimeSlot: e.target.value }))}
                      placeholder="e.g. 04:30 PM"
                      className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!bookingCfg.newTimeSlot.trim()) return;
                        setBookingCfg((b) => ({
                          ...b,
                          timeSlots: [...new Set([...b.timeSlots, b.newTimeSlot.trim()])],
                          newTimeSlot: '',
                        }));
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-800 text-white px-3 py-1.5 font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <label className="block font-medium text-slate-700">
                    Holidays & Blocked Dates
                  </label>
                  <div className="space-y-1.5">
                    {bookingCfg.holidays.map((h) => (
                      <div
                        key={h.date}
                        className="flex items-center justify-between rounded-lg bg-rose-50/70 border border-rose-200 px-3 py-2"
                      >
                        <span>
                          <strong className="text-rose-900">{h.date}</strong> — {h.label}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setBookingCfg((b) => ({
                              ...b,
                              holidays: b.holidays.filter((x) => x.date !== h.date),
                            }))
                          }
                          className="text-rose-700 font-semibold hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    <input
                      type="date"
                      value={bookingCfg.newHolidayDate}
                      onChange={(e) =>
                        setBookingCfg((b) => ({ ...b, newHolidayDate: e.target.value }))
                      }
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5"
                    />
                    <input
                      type="text"
                      value={bookingCfg.newHolidayLabel}
                      onChange={(e) =>
                        setBookingCfg((b) => ({ ...b, newHolidayLabel: e.target.value }))
                      }
                      placeholder="Holiday or blocked date label"
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!bookingCfg.newHolidayDate || !bookingCfg.newHolidayLabel.trim()) return;
                        setBookingCfg((b) => ({
                          ...b,
                          holidays: [
                            ...b.holidays,
                            { date: b.newHolidayDate, label: b.newHolidayLabel.trim() },
                          ],
                          newHolidayDate: '',
                          newHolidayLabel: '',
                        }));
                      }}
                      className="rounded-lg bg-slate-800 text-white font-semibold px-3 py-1.5 cursor-pointer"
                    >
                      Add Holiday / Block
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* D. Pricing Settings */}
          {activeSection === 'pricing' && (
            <Card
              icon={IndianRupee}
              title="Default Pricing Settings"
              subtitle="Global Residential & Industrial rates, tax, discounts, minimum charges & effective dates"
            >
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Residential Rate (₹ / panel)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={pricing.residentialRate}
                      onChange={(e) =>
                        setPricing((p) => ({ ...p, residentialRate: Number(e.target.value) }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Industrial Rate (₹ / panel)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={pricing.industrialRate}
                      onChange={(e) =>
                        setPricing((p) => ({ ...p, industrialRate: Number(e.target.value) }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Billing Basis</label>
                    <select
                      value={pricing.billingBasis}
                      onChange={(e) => setPricing((p) => ({ ...p, billingBasis: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                    >
                      <option value="Monthly">Monthly (×12 Annual)</option>
                      <option value="Annual">Annual Flat</option>
                      <option value="Per Visit">Per Visit</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Tax / GST (%)</label>
                    <input
                      type="number"
                      min={0}
                      value={pricing.taxPercent}
                      onChange={(e) =>
                        setPricing((p) => ({ ...p, taxPercent: Number(e.target.value) }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Bulk Discount (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={pricing.industrialDiscountPercent}
                      onChange={(e) =>
                        setPricing((p) => ({
                          ...p,
                          industrialDiscountPercent: Number(e.target.value),
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Min Charge Res (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={pricing.minResidentialCharge}
                      onChange={(e) =>
                        setPricing((p) => ({
                          ...p,
                          minResidentialCharge: Number(e.target.value),
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Min Charge Ind (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={pricing.minIndustrialCharge}
                      onChange={(e) =>
                        setPricing((p) => ({
                          ...p,
                          minIndustrialCharge: Number(e.target.value),
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Effective Date
                    </label>
                    <input
                      type="date"
                      value={pricing.effectiveDate}
                      onChange={(e) =>
                        setPricing((p) => ({ ...p, effectiveDate: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* D2. Payment Gateway Settings */}
          {activeSection === 'gateway' && (
            <Card
              icon={CreditCard}
              title="Payment Gateway Settings"
              subtitle="Configure Razorpay credentials, webhook verification & offline payment acceptance"
            >
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Provider</label>
                    <input
                      type="text"
                      value={gatewayCfg.provider}
                      onChange={(e) => setGatewayCfg((g) => ({ ...g, provider: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Environment</label>
                    <select
                      value={gatewayCfg.mode}
                      onChange={(e) => setGatewayCfg((g) => ({ ...g, mode: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                    >
                      <option value="Live">Live Mode</option>
                      <option value="Test">Test / Sandbox</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">API Key ID</label>
                    <input
                      type="text"
                      value={gatewayCfg.keyId}
                      onChange={(e) => setGatewayCfg((g) => ({ ...g, keyId: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Backend Webhook Callback URL
                  </label>
                  <input
                    type="url"
                    value={gatewayCfg.webhookUrl}
                    onChange={(e) => setGatewayCfg((g) => ({ ...g, webhookUrl: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono"
                  />
                </div>

                <div className="flex flex-wrap gap-5 pt-1">
                  <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={gatewayCfg.verifyWebhookSignature}
                      onChange={(e) =>
                        setGatewayCfg((g) => ({ ...g, verifyWebhookSignature: e.target.checked }))
                      }
                      className="rounded border-slate-300 text-[#00397F]"
                    />
                    Require backend webhook verification before confirming subscription
                  </label>
                  <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={gatewayCfg.allowOfflineManualRef}
                      onChange={(e) =>
                        setGatewayCfg((g) => ({ ...g, allowOfflineManualRef: e.target.checked }))
                      }
                      className="rounded border-slate-300 text-[#00397F]"
                    />
                    Allow permission-controlled offline manual payment references
                  </label>
                </div>
              </div>
            </Card>
          )}

          {/* E. Subscription Settings */}
          {activeSection === 'subscription' && (
            <Card
              icon={CreditCard}
              title="Subscription Settings"
              subtitle="Default billing frequency, renewal rules, cancellation policy & status automation"
            >
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Billing Frequency
                    </label>
                    <select
                      value={subRules.defaultBillingFrequency}
                      onChange={(e) =>
                        setSubRules((s) => ({ ...s, defaultBillingFrequency: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                    >
                      <option value="Annual Upfront">Annual Upfront</option>
                      <option value="Monthly">Monthly</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Renewal Reminder (Days Prior)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={subRules.reminderDaysBeforeExpiry}
                      onChange={(e) =>
                        setSubRules((s) => ({ ...s, reminderDaysBeforeExpiry: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Renewal Grace Period (Days)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={subRules.gracePeriodDays}
                      onChange={(e) =>
                        setSubRules((s) => ({ ...s, gracePeriodDays: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Cancellation Notice (Days)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={subRules.cancellationNoticeDays}
                      onChange={(e) =>
                        setSubRules((s) => ({ ...s, cancellationNoticeDays: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Cancellation Admin Fee (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={subRules.cancellationAdminFeePercent}
                      onChange={(e) =>
                        setSubRules((s) => ({ ...s, cancellationAdminFeePercent: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Suspend After Failed Payment (Days)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={subRules.autoSuspendAfterFailedDays}
                      onChange={(e) =>
                        setSubRules((s) => ({ ...s, autoSuspendAfterFailedDays: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-5 pt-1">
                  <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={subRules.allowAutoRenewal}
                      onChange={(e) =>
                        setSubRules((s) => ({ ...s, allowAutoRenewal: e.target.checked }))
                      }
                      className="rounded border-slate-300 text-[#00397F]"
                    />
                    Allow optional customer auto-renewal consent
                  </label>
                  <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={subRules.autoExpireAfterGrace}
                      onChange={(e) =>
                        setSubRules((s) => ({ ...s, autoExpireAfterGrace: e.target.checked }))
                      }
                      className="rounded border-slate-300 text-[#00397F]"
                    />
                    Auto-transition to Expired after grace period
                  </label>
                </div>
              </div>
            </Card>
          )}

          {/* F. Notification Settings */}
          {activeSection === 'notifications' && (
            <Card
              icon={Bell}
              title="Notification Channel Settings"
              subtitle="Configure Push, SMS, Email & WhatsApp Business gateway integrations"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl border border-slate-200/80 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">Push Notifications</span>
                    <StatusBadge status={notifCfg.pushEnabled ? 'Active' : 'Inactive'} />
                  </div>
                  <input
                    type="text"
                    value={notifCfg.pushProvider}
                    onChange={(e) => setNotifCfg((n) => ({ ...n, pushProvider: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5"
                  />
                  <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifCfg.pushEnabled}
                      onChange={(e) => setNotifCfg((n) => ({ ...n, pushEnabled: e.target.checked }))}
                      className="rounded border-slate-300 text-[#00397F]"
                    />
                    Enable Customer &amp; Technician App push
                  </label>
                </div>

                <div className="rounded-xl border border-slate-200/80 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">SMS Configuration</span>
                    <StatusBadge status={notifCfg.smsEnabled ? 'Active' : 'Inactive'} />
                  </div>
                  <input
                    type="text"
                    value={notifCfg.smsSenderId}
                    onChange={(e) => setNotifCfg((n) => ({ ...n, smsSenderId: e.target.value }))}
                    placeholder="DLT Sender ID"
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5"
                  />
                  <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifCfg.smsEnabled}
                      onChange={(e) => setNotifCfg((n) => ({ ...n, smsEnabled: e.target.checked }))}
                      className="rounded border-slate-300 text-[#00397F]"
                    />
                    Enable OTP &amp; fallback SMS alerts
                  </label>
                </div>

                <div className="rounded-xl border border-slate-200/80 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">Email Configuration</span>
                    <StatusBadge status={notifCfg.emailEnabled ? 'Active' : 'Inactive'} />
                  </div>
                  <input
                    type="email"
                    value={notifCfg.emailFrom}
                    onChange={(e) => setNotifCfg((n) => ({ ...n, emailFrom: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5"
                  />
                  <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifCfg.emailEnabled}
                      onChange={(e) =>
                        setNotifCfg((n) => ({ ...n, emailEnabled: e.target.checked }))
                      }
                      className="rounded border-slate-300 text-[#00397F]"
                    />
                    Enable Invoice &amp; Receipt emails
                  </label>
                </div>

                <div className="rounded-xl border border-slate-200/80 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">WhatsApp Integration</span>
                    <StatusBadge status={notifCfg.whatsappEnabled ? 'Active' : 'Inactive'} />
                  </div>
                  <input
                    type="text"
                    value={notifCfg.whatsappBusinessNumber}
                    onChange={(e) =>
                      setNotifCfg((n) => ({ ...n, whatsappBusinessNumber: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5"
                  />
                  <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifCfg.whatsappEnabled}
                      onChange={(e) =>
                        setNotifCfg((n) => ({ ...n, whatsappEnabled: e.target.checked }))
                      }
                      className="rounded border-slate-300 text-[#00397F]"
                    />
                    Enable WhatsApp reminder templates
                  </label>
                </div>
              </div>
            </Card>
          )}

          {/* G. Admin Account / Security Settings */}
          {activeSection === 'security' && (
            <div className="space-y-4">
              <Card
                icon={Lock}
                title="Admin Account & Security Configuration"
                subtitle="Admin profile, password rotation, 2FA & session security controls"
              >
                <div className="space-y-4 text-xs">
                  {security.passwordError && (
                    <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-rose-700">
                      {security.passwordError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">Admin Name</label>
                      <input
                        type="text"
                        value={security.adminName}
                        onChange={(e) => setSecurity((s) => ({ ...s, adminName: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">Admin Email</label>
                      <input
                        type="email"
                        value={security.adminEmail}
                        onChange={(e) => setSecurity((s) => ({ ...s, adminEmail: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        Current Password
                      </label>
                      <input
                        type="password"
                        value={security.currentPassword}
                        onChange={(e) =>
                          setSecurity((s) => ({ ...s, currentPassword: e.target.value }))
                        }
                        placeholder="••••••••"
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">New Password</label>
                      <input
                        type="password"
                        value={security.newPassword}
                        onChange={(e) =>
                          setSecurity((s) => ({ ...s, newPassword: e.target.value }))
                        }
                        placeholder="Min 8 characters"
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        Confirm Password
                      </label>
                      <input
                        type="password"
                        value={security.confirmPassword}
                        onChange={(e) =>
                          setSecurity((s) => ({ ...s, confirmPassword: e.target.value }))
                        }
                        placeholder="Repeat new password"
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 items-center">
                    <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={security.twoFactorEnabled}
                        onChange={(e) =>
                          setSecurity((s) => ({ ...s, twoFactorEnabled: e.target.checked }))
                        }
                        className="rounded border-slate-300 text-[#00397F]"
                      />
                      Require 2FA on Admin Sign-In
                    </label>
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        Session Timeout (Mins)
                      </label>
                      <input
                        type="number"
                        min={5}
                        value={security.sessionTimeoutMins}
                        onChange={(e) =>
                          setSecurity((s) => ({ ...s, sessionTimeoutMins: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        Audit Log Retention (Days)
                      </label>
                      <input
                        type="number"
                        min={30}
                        value={security.auditRetentionDays}
                        onChange={(e) =>
                          setSecurity((s) => ({ ...s, auditRetentionDays: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5"
                      />
                    </div>
                  </div>
                </div>
              </Card>

              <Card
                icon={ShieldCheck}
                title="Role-based Permissions"
                subtitle="Configured access boundaries for Solar Care admin & operations staff"
              >
                <div className="space-y-2.5 text-xs">
                  {ROLE_PERMISSIONS.map((rp) => (
                    <div
                      key={rp.role}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{rp.role}</p>
                        <p className="text-slate-500 mt-0.5">{rp.scope}</p>
                      </div>
                      <div className="flex flex-wrap gap-1.5 shrink-0">
                        <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 font-semibold text-slate-700">
                          Pricing: {rp.canModifyPricing ? 'Edit' : 'Read-only'}
                        </span>
                        <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 font-semibold text-slate-700">
                          Refunds: {rp.canProcessRefunds ? 'Allowed' : 'Restricted'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {/* H. Legal & Policies */}
          {activeSection === 'legal' && (
            <Card
              icon={FileText}
              title="Legal & Policies"
              subtitle="Terms of Service, Privacy Policy, Service Terms & Cancellation / Refund Policy"
            >
              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Terms of Service
                  </label>
                  <textarea
                    rows={3}
                    value={legal.termsOfService}
                    onChange={(e) => setLegal((l) => ({ ...l, termsOfService: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Privacy Policy</label>
                  <textarea
                    rows={3}
                    value={legal.privacyPolicy}
                    onChange={(e) => setLegal((l) => ({ ...l, privacyPolicy: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Service Terms</label>
                  <textarea
                    rows={3}
                    value={legal.serviceTerms}
                    onChange={(e) => setLegal((l) => ({ ...l, serviceTerms: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Cancellation / Refund Policy
                  </label>
                  <textarea
                    rows={3}
                    value={legal.cancellationRefundPolicy}
                    onChange={(e) =>
                      setLegal((l) => ({ ...l, cancellationRefundPolicy: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
                  />
                </div>
              </div>
            </Card>
          )}
        </form>
      </div>

      {confirmPricingSave && (
        <ConfirmModel
          isOpen={confirmPricingSave}
          onClose={() => setConfirmPricingSave(false)}
          onConfirm={handleConfirmPricingSave}
          variant="warning"
          title="Confirm Default Pricing Update"
          description={`Update default system rates to ₹${pricing.residentialRate}/panel (Residential) and ₹${pricing.industrialRate}/panel (Industrial) from ${pricing.effectiveDate}. Already-paid contracts remain rate-locked.`}
          confirmLabel="Confirm Pricing Update"
          showReasonInput
          reasonRequired
          reasonLabel="Pricing Update Audit Reason"
          reasonPlaceholder="e.g. Approved annual rate revision by owner"
        />
      )}
    </div>
  );
};

export default Settings;
