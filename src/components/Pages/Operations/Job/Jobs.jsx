import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  Layers,
  Plus,
  Settings2,
  UserCog,
} from 'lucide-react';
import Card from '../../../UI/Card';
import ConfirmModel from '../../../UI/ConfirmModel';
import Model from '../../../UI/Model';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import AddJob from './AddJob';
import ViewJob from './ViewJob';

const INITIAL_BOOKINGS = [
  {
    id: 'BK-2041',
    customerId: 'CUST-001',
    customerName: 'Priya Sharma',
    customerMobile: '+91 98765 43210',
    siteName: 'Green Villa Bungalow #12',
    location: 'Adajan, Surat',
    zone: 'Adajan',
    category: 'Residential',
    panels: 20,
    capacityKw: '10.8 kW',
    subscriptionId: 'SUB-1001',
    subscriptionStatus: 'Active',
    planName: 'Annual Residential Care',
    monthIndex: 10,
    date: '2026-12-17',
    slot: '09:30 AM',
    technician: 'Karan Patel',
    status: 'Completed',
    notes: 'Month 10 visit completed.',
    auditLog: [
      { at: '17 Dec 2026', actor: 'Karan Patel', note: 'Completed cleaning service.' },
    ],
  },
  {
    id: 'BK-2042',
    customerId: 'CUST-008',
    customerName: 'Apex Textile Mills',
    customerMobile: '+91 97777 67676',
    siteName: 'Apex Textile Plot 44, Unit B',
    location: 'GIDC Sachin, Surat',
    zone: 'GIDC Sachin',
    category: 'Industrial',
    panels: 185,
    capacityKw: '100.0 kW',
    subscriptionId: 'SUB-1064',
    subscriptionStatus: 'Active',
    planName: 'Annual Industrial Care',
    monthIndex: 9,
    date: '2026-12-17',
    slot: '10:30 AM',
    technician: 'Rohan Desai',
    status: 'In Progress',
    notes: 'Report at Main Gate #2 with safety harness.',
    auditLog: [{ at: '17 Dec 2026', actor: 'Rohan Desai', note: 'Arrived at site.' }],
  },
  {
    id: 'BK-2043',
    customerId: 'CUST-003',
    customerName: 'Dhaval Patel',
    customerMobile: '+91 99099 88777',
    siteName: 'Patel Precision Plant 1',
    location: 'Makarpura, Vadodara',
    zone: 'Makarpura',
    category: 'Industrial',
    panels: 120,
    capacityKw: '65.0 kW',
    subscriptionId: 'SUB-1042',
    subscriptionStatus: 'Renewal Due',
    planName: 'Annual Industrial Care',
    monthIndex: 12,
    date: '2026-12-18',
    slot: '11:30 AM',
    technician: 'Mahesh Joshi',
    status: 'Assigned',
    notes: 'Final monthly visit of annual cycle.',
    auditLog: [],
  },
  {
    id: 'BK-2044',
    customerId: 'CUST-004',
    customerName: 'Neha Mehta',
    customerMobile: '+91 90123 45678',
    siteName: 'Sunview Bungalows 4B',
    location: 'Satellite, Ahmedabad',
    zone: 'Satellite',
    category: 'Residential',
    panels: 12,
    capacityKw: '6.0 kW',
    subscriptionId: 'SUB-1051',
    subscriptionStatus: 'Pending Payment',
    planName: 'Annual Residential Care',
    monthIndex: 1,
    date: '2026-12-15',
    slot: '08:30 AM',
    technician: 'Unassigned',
    status: 'Scheduled',
    notes: 'Overdue slot awaiting technician assignment.',
    auditLog: [],
  },
  {
    id: 'BK-2045',
    customerId: 'CUST-005',
    customerName: 'Sanjay Kumar',
    customerMobile: '+91 90909 90909',
    siteName: 'Shantiniketan Apt Terrace',
    location: 'Piplod, Surat',
    zone: 'Piplod',
    category: 'Residential',
    panels: 10,
    capacityKw: '5.4 kW',
    subscriptionId: 'SUB-1055',
    subscriptionStatus: 'Active',
    planName: 'Annual Residential Care',
    monthIndex: 10,
    date: '2026-12-19',
    slot: '02:00 PM',
    technician: 'Karan Patel',
    status: 'Confirmed',
    notes: 'Confirmed by customer.',
    auditLog: [],
  },
  {
    id: 'BK-2046',
    customerId: 'CUST-009',
    customerName: 'Rahul Patel',
    customerMobile: '+91 98250 11223',
    siteName: 'Property 01 – Home',
    location: 'Adajan, Surat',
    zone: 'Adajan',
    category: 'Residential',
    panels: 15,
    capacityKw: '8.1 kW',
    subscriptionId: 'SUB-1012',
    subscriptionStatus: 'Active',
    planName: 'Annual Residential Care',
    monthIndex: 8,
    date: '2026-12-20',
    slot: '09:30 AM',
    technician: 'Karan Patel',
    status: 'Assigned',
    notes: 'Rescheduled for Sunday 09:30 AM.',
    auditLog: [],
  },
  {
    id: 'BK-2047',
    customerId: 'CUST-007',
    customerName: 'Ritika Kapoor',
    customerMobile: '+91 98989 89898',
    siteName: 'Kapoor Villa',
    location: 'Vesu, Surat',
    zone: 'Vesu',
    category: 'Residential',
    panels: 8,
    capacityKw: '4.2 kW',
    subscriptionId: 'SUB-1031',
    subscriptionStatus: 'Active',
    planName: 'Annual Residential Care',
    monthIndex: 12,
    date: '2026-12-21',
    slot: '03:30 PM',
    technician: 'Mahesh Joshi',
    status: 'Confirmed',
    notes: '',
    auditLog: [],
  },
];

const TECHNICIANS = ['Karan Patel', 'Rohan Desai', 'Mahesh Joshi', 'Suresh Parmar'];

const ZONES = ['Adajan', 'Vesu', 'Piplod', 'Katargam', 'Varachha', 'GIDC Sachin', 'Makarpura', 'Satellite'];

const DAILY_SLOTS = ['08:30 AM', '09:30 AM', '10:30 AM', '11:30 AM', '02:00 PM', '03:30 PM', '05:00 PM'];

const WEEK_DAYS = [
  { date: '2026-12-14', label: 'Mon 14' },
  { date: '2026-12-15', label: 'Tue 15' },
  { date: '2026-12-16', label: 'Wed 16' },
  { date: '2026-12-17', label: 'Thu 17 (Today)' },
  { date: '2026-12-18', label: 'Fri 18' },
  { date: '2026-12-19', label: 'Sat 19' },
  { date: '2026-12-20', label: 'Sun 20' },
];

const DEC_2026_CELLS = [
  null,
  ...Array.from({ length: 31 }, (_, idx) => {
    const day = idx + 1;
    return {
      day,
      date: `2026-12-${String(day).padStart(2, '0')}`,
    };
  }),
];

const CHIP_STYLES = {
  Completed: 'bg-blue-50 border-blue-200 text-[#00397F]',
  Confirmed: 'bg-blue-50 border-blue-200 text-[#00397F]',
  Assigned: 'bg-sky-50 border-sky-200 text-sky-800',
  'In Progress': 'bg-sky-50 border-sky-200 text-sky-800',
  Scheduled: 'bg-amber-50 border-amber-200 text-amber-800',
  Cancelled: 'bg-rose-50 border-rose-200 text-rose-700',
};


const Jobs = () => {
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [calendarMode, setCalendarMode] = useState('monthly');
  const [selectedDailyDate, setSelectedDailyDate] = useState('2026-12-17');
  const [dateFrom, setDateFrom] = useState('2026-12-01');
  const [dateTo, setDateTo] = useState('2026-12-31');
  const [techFilter, setTechFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [zoneFilter, setZoneFilter] = useState('All');
  const [subStatusFilter, setSubStatusFilter] = useState('All');

  const [scheduleConfig, setScheduleConfig] = useState({
    workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    workingHours: '08:30 AM – 06:00 PM',
    dailyCapacity: 6,
    blockedDates: [
      { date: '2026-12-25', label: 'Christmas Holiday', type: 'Holiday' },
      { date: '2026-12-29', label: 'Grid Maintenance Blackout', type: 'Blackout Period' },
    ],
  });
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [newBlockDate, setNewBlockDate] = useState('');
  const [newBlockLabel, setNewBlockLabel] = useState('');

  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [bulkForm, setBulkForm] = useState({
    zone: 'Adajan',
    date: '2026-12-22',
    slot: '10:30 AM',
    technician: 'Karan Patel',
    count: 3,
  });

  const [selectedJobId, setSelectedJobId] = useState(null);
  const [formModalState, setFormModalState] = useState({ isOpen: false, job: null });
  const [confirmState, setConfirmState] = useState({ isOpen: false, job: null });

  const selectedJob = useMemo(
    () => bookings.find((b) => b.id === selectedJobId) || null,
    [bookings, selectedJobId]
  );

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (dateFrom && b.date < dateFrom) return false;
      if (dateTo && b.date > dateTo) return false;
      if (techFilter !== 'All' && b.technician !== techFilter) return false;
      if (categoryFilter !== 'All' && b.category !== categoryFilter) return false;
      if (zoneFilter !== 'All' && b.zone !== zoneFilter) return false;
      if (subStatusFilter !== 'All' && b.subscriptionStatus !== subStatusFilter) return false;
      return true;
    });
  }, [bookings, dateFrom, dateTo, techFilter, categoryFilter, zoneFilter, subStatusFilter]);

  const stats = useMemo(() => {
    const todaysSchedule = bookings.filter((b) => b.date === '2026-12-17').length;
    const overdueJobs = bookings.filter(
      (b) => b.date < '2026-12-17' && !['Completed', 'Cancelled'].includes(b.status)
    ).length;
    const unassigned = bookings.filter(
      (b) => b.technician === 'Unassigned' && b.status !== 'Cancelled'
    ).length;
    const blockedCount = scheduleConfig.blockedDates.length;
    return { todaysSchedule, overdueJobs, unassigned, blockedCount };
  }, [bookings, scheduleConfig.blockedDates]);

  const handleSaveBooking = (payload, editingId) => {
    const today = '17 Dec 2026';

    if (editingId) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === editingId
            ? {
              ...b,
              ...payload,
              auditLog: [
                {
                  at: today,
                  actor: 'Admin',
                  note: `Updated calendar visit: ${payload.date} (${payload.slot}) · ${payload.technician}.`,
                },
                ...(b.auditLog || []),
              ],
            }
            : b
        )
      );
    } else {
      const newBooking = {
        id: `BK-${2050 + bookings.length}`,
        subscriptionStatus: 'Active',
        ...payload,
        auditLog: [
          {
            at: today,
            actor: 'Admin',
            note: `Scheduled on calendar for ${payload.date} (${payload.slot}).`,
          },
        ],
      };
      setBookings((prev) => [newBooking, ...prev]);
    }
  };

  const handleBulkSchedule = (event) => {
    event.preventDefault();
    const blocked = scheduleConfig.blockedDates.find((bd) => bd.date === bulkForm.date);
    if (blocked) {
      window.alert(`Cannot bulk schedule on ${bulkForm.date}: ${blocked.label} (${blocked.type}).`);
      return;
    }
    const count = Math.min(8, Math.max(1, Number(bulkForm.count) || 1));
    const slots = DAILY_SLOTS;
    const generated = Array.from({ length: count }, (_, idx) => {
      const slot = slots[(slots.indexOf(bulkForm.slot) + idx) % slots.length];
      return {
        id: `BK-${2100 + bookings.length + idx}`,
        customerId: `CUST-01${idx + 1}`,
        customerName: `Subscriber #${idx + 1} (${bulkForm.zone})`,
        customerMobile: '+91 98250 9000' + idx,
        siteName: `${bulkForm.zone} Solar Property #${idx + 1}`,
        location: `${bulkForm.zone}, Surat`,
        zone: bulkForm.zone,
        category: bulkForm.zone === 'GIDC Sachin' ? 'Industrial' : 'Residential',
        panels: 15,
        capacityKw: '8.0 kW',
        subscriptionId: `SUB-110${idx + 1}`,
        subscriptionStatus: 'Active',
        planName: 'Annual Residential Care',
        monthIndex: 12,
        date: bulkForm.date,
        slot,
        technician: bulkForm.technician,
        status: 'Scheduled',
        notes: 'Bulk scheduled recurring monthly subscription visit.',
        auditLog: [
          { at: '17 Dec 2026', actor: 'Admin', note: 'Created via Bulk Schedule Monthly Visits.' },
        ],
      };
    });
    setBookings((prev) => [...generated, ...prev]);
    setIsBulkOpen(false);
  };

  const handleCancelConfirm = (reason) => {
    const target = confirmState.job;
    if (!target) return;
    setBookings((prev) =>
      prev.map((b) =>
        b.id === target.id
          ? {
            ...b,
            status: 'Cancelled',
            auditLog: [
              { at: '17 Dec 2026', actor: 'Admin', note: `Cancelled visit: ${reason}` },
              ...(b.auditLog || []),
            ],
          }
          : b
      )
    );
    setConfirmState({ isOpen: false, job: null });
  };

  const handleExportCsv = () => {
    const headers = [
      'Booking ID',
      'Customer Name',
      'Property Location',
      'Service Date',
      'Time Slot',
      'Technician Name',
      'Booking Status',
    ];
    const rows = filteredBookings.map((b) => [
      b.id,
      `"${b.customerName}"`,
      `"${b.location}"`,
      b.date,
      `"${b.slot}"`,
      `"${b.technician}"`,
      b.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solar-care-operational-calendar.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Calendar & Scheduling"
        subtitle="Daily, weekly & monthly operational calendar, zone capacity, blackouts & bulk visit scheduling"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsConfigOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
            >
              <span>Schedule Config</span>
            </button>
            <button
              type="button"
              onClick={() => setIsBulkOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 px-3 py-2 text-xs sm:text-sm font-semibold text-[#00397F] cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span>Bulk Schedule</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#00397F]" />
              <span>Export CSV</span>
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Today's Schedule"
          value={stats.todaysSchedule}
          icon={CalendarCheck}
        />
        <StatCard
          title="Overdue Jobs"
          value={stats.overdueJobs}
          icon={AlertTriangle}
        />
        <StatCard
          title="Pending Assignment"
          value={stats.unassigned}
          icon={UserCog}
        />
        <StatCard
          title="Blocked / Blackout Dates"
          value={stats.blockedCount}
          icon={Clock}
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">From Date</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">To Date</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">Technician</label>
            <select
              value={techFilter}
              onChange={(e) => setTechFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#00397F] focus:outline-none"
            >
              <option value="All">All Technicians</option>
              {TECHNICIANS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
              <option value="Unassigned">Unassigned</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#00397F] focus:outline-none"
            >
              <option value="All">Residential & Industrial</option>
              <option value="Residential">Residential</option>
              <option value="Industrial">Industrial</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">Service Zone</label>
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#00397F] focus:outline-none"
            >
              <option value="All">All Zones</option>
              {ZONES.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">Subscription</label>
            <select
              value={subStatusFilter}
              onChange={(e) => setSubStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#00397F] focus:outline-none"
            >
              <option value="All">All Sub. Statuses</option>
              <option value="Active">Active</option>
              <option value="Renewal Due">Renewal Due</option>
              <option value="Pending Payment">Pending Payment</option>
            </select>
          </div>
        </div>
      </div>

      <Card
        title="Operational Calendar — December 2026"
        subtitle={`Working days: ${scheduleConfig.workingDays.join(', ')} · Slots: ${DAILY_SLOTS.length}/day · ${filteredBookings.length} visible events`}
        action={
          <div className="inline-flex flex-wrap p-1 rounded-lg bg-slate-100 gap-1">
            {[
              { key: 'monthly', label: 'Month View' },
              { key: 'weekly', label: 'Week View' },
              { key: 'daily', label: 'Day View' },
              { key: 'technician', label: 'Technician Schedule' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setCalendarMode(tab.key)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${calendarMode === tab.key
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        }
      >
        {/* Month View */}
        {calendarMode === 'monthly' && (
          <div className="overflow-x-auto">
            <div className="min-w-[680px]">
              <div className="grid grid-cols-7 gap-1.5 mb-1.5 text-center text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {DEC_2026_CELLS.map((cell, idx) => {
                  if (!cell) {
                    return (
                      <div
                        key={`empty-${idx}`}
                        className="min-h-[86px] rounded-lg bg-slate-50/50 border border-slate-100"
                      />
                    );
                  }
                  const dayBookings = filteredBookings.filter((b) => b.date === cell.date);
                  const blocked = scheduleConfig.blockedDates.find((bd) => bd.date === cell.date);
                  const isToday = cell.date === '2026-12-17';

                  return (
                    <div
                      key={cell.date}
                      onClick={() => {
                        setSelectedDailyDate(cell.date);
                        setCalendarMode('daily');
                      }}
                      className={`min-h-[92px] rounded-lg border p-1.5 transition-colors cursor-pointer ${blocked
                        ? 'bg-rose-50/50 border-rose-200'
                        : isToday
                          ? 'bg-blue-50/50 border-blue-400'
                          : 'bg-white border-slate-200/80 hover:border-blue-300'}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`text-xs font-bold ${isToday
                            ? 'w-5 h-5 rounded-full bg-[#00397F] text-white flex items-center justify-center'
                            : 'text-slate-700'}`}
                        >
                          {cell.day}
                        </span>
                        {blocked ? (
                          <span className="text-[9.5px] font-semibold text-rose-700 bg-rose-100 px-1.5 py-0.5 rounded truncate max-w-[72px]">
                            {blocked.type}
                          </span>
                        ) : (
                          dayBookings.length > 0 && (
                            <span className="text-[10px] font-semibold text-slate-400">
                              {dayBookings.length}
                            </span>
                          )
                        )}
                      </div>
                      <div className="space-y-1">
                        {dayBookings.slice(0, 2).map((b) => {
                          const isOverdue =
                            b.date < '2026-12-17' && !['Completed', 'Cancelled'].includes(b.status);
                          return (
                            <button
                              key={b.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedJobId(b.id);
                              }}
                              className={`w-full text-left px-1.5 py-0.5 rounded border text-[10.5px] font-semibold truncate cursor-pointer ${isOverdue
                                ? 'bg-rose-50 border-rose-300 text-rose-800'
                                : CHIP_STYLES[b.status] ||
                                'bg-slate-50 border-slate-200 text-slate-700'}`}
                            >
                              {b.slot} · {b.customerName}
                            </button>
                          );
                        })}
                        {dayBookings.length > 2 && (
                          <div className="text-[10px] font-semibold text-[#00397F] pl-1">
                            +{dayBookings.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Week View */}
        {calendarMode === 'weekly' && (
          <div className="grid grid-cols-1 md:grid-cols-4 xl:grid-cols-7 gap-2.5">
            {WEEK_DAYS.map((day) => {
              const dayBookings = filteredBookings.filter((b) => b.date === day.date);
              const isToday = day.date === '2026-12-17';
              return (
                <div
                  key={day.date}
                  className={`rounded-xl border p-2.5 space-y-2 ${isToday
                    ? 'bg-blue-50/40 border-blue-300'
                    : 'bg-slate-50/60 border-slate-200/80'}`}
                >
                  <div className="flex items-center justify-between border-b border-slate-200/70 pb-1.5">
                    <span className="text-xs font-bold text-slate-800">{day.label}</span>
                    <span className="text-[10.5px] text-slate-500">{dayBookings.length}</span>
                  </div>
                  {dayBookings.length === 0 ? (
                    <p className="text-[11px] text-slate-400 py-5 text-center">No visits</p>
                  ) : (
                    dayBookings.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSelectedJobId(b.id)}
                        className={`w-full text-left rounded-lg border p-2 transition-shadow hover:shadow-xs cursor-pointer ${CHIP_STYLES[b.status] || 'bg-white border-slate-200 text-slate-700'}`}
                      >
                        <div className="flex items-center justify-between gap-1 text-[10.5px] font-bold">
                          <span>{b.id}</span>
                          <span>{b.slot}</span>
                        </div>
                        <div className="text-xs font-semibold truncate mt-0.5">{b.customerName}</div>
                        <div className="text-[10.5px] opacity-80 truncate">
                          {b.location} · {b.technician}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Day View */}
        {calendarMode === 'daily' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-600">Select Date:</label>
                <input
                  type="date"
                  value={selectedDailyDate}
                  onChange={(e) => setSelectedDailyDate(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#00397F] focus:outline-none"
                />
              </div>
              <span className="text-xs text-slate-500">
                {filteredBookings.filter((b) => b.date === selectedDailyDate).length} booking(s) on{' '}
                {selectedDailyDate}
              </span>
            </div>

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 overflow-hidden">
              {DAILY_SLOTS.map((slot) => {
                const slotBookings = filteredBookings.filter(
                  (b) => b.date === selectedDailyDate && b.slot === slot
                );
                return (
                  <div
                    key={slot}
                    className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-3 bg-white hover:bg-slate-50/50"
                  >
                    <div className="w-24 shrink-0 text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {slot}
                    </div>
                    <div className="flex-1 flex flex-wrap gap-2">
                      {slotBookings.length === 0 ? (
                        <span className="text-xs text-slate-400">Open slot</span>
                      ) : (
                        slotBookings.map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => setSelectedJobId(b.id)}
                            className={`inline-flex items-center gap-2.5 rounded-lg border px-3 py-1.5 text-left cursor-pointer ${CHIP_STYLES[b.status] || 'bg-slate-50 border-slate-200'}`}
                          >
                            <span className="text-xs font-bold">{b.id}</span>
                            <span className="text-xs font-semibold">{b.customerName}</span>
                            <span className="text-[11px] opacity-80">
                              ({b.location} · {b.technician})
                            </span>
                            <StatusBadge status={b.status} />
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Technician-wise Schedule */}
        {calendarMode === 'technician' && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {[...TECHNICIANS, 'Unassigned'].map((tech) => {
              const techBookings = filteredBookings.filter((b) => b.technician === tech);
              return (
                <div
                  key={tech}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between border-b border-slate-200/70 pb-2">
                    <span className="text-xs sm:text-sm font-bold text-slate-800 inline-flex items-center gap-1.5">
                      <UserCog className="w-4 h-4 text-[#00397F]" />
                      {tech}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {techBookings.length} / {scheduleConfig.dailyCapacity} cap
                    </span>
                  </div>
                  <div className="space-y-2">
                    {techBookings.length === 0 ? (
                      <p className="text-xs text-slate-400 py-3 text-center">No visits</p>
                    ) : (
                      techBookings.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSelectedJobId(b.id)}
                          className="w-full text-left bg-white rounded-lg border border-slate-200/80 p-2.5 hover:border-blue-400 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-[11px] font-bold text-slate-700">
                              {b.id} · {b.date} · {b.slot}
                            </span>
                            <StatusBadge status={b.status} />
                          </div>
                          <p className="text-xs font-semibold text-slate-800 mt-1 truncate">
                            {b.customerName}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">{b.location}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {selectedJob && (
        <ViewJob
          key={selectedJob.id}
          job={selectedJob}
          onClose={() => setSelectedJobId(null)}
          onEdit={(j) => setFormModalState({ isOpen: true, job: j })}
          onQuickAction={(action, j) => {
            if (action === 'confirm') {
              setBookings((prev) =>
                prev.map((b) =>
                  b.id === j.id
                    ? {
                      ...b,
                      status: 'Confirmed',
                      auditLog: [
                        { at: '17 Dec 2026', actor: 'Admin', note: 'Confirmed visit from calendar.' },
                        ...(b.auditLog || []),
                      ],
                    }
                    : b
                )
              );
            } else {
              setConfirmState({ isOpen: true, job: j });
            }
          }}
        />
      )}

      {formModalState.isOpen && (
        <AddJob
          key={formModalState.job?.id || 'new-calendar-booking'}
          isOpen={formModalState.isOpen}
          job={formModalState.job}
          existingJobs={bookings}
          blockedDates={scheduleConfig.blockedDates}
          dailyCapacityDefault={scheduleConfig.dailyCapacity}
          onClose={() => setFormModalState({ isOpen: false, job: null })}
          onSave={handleSaveBooking}
        />
      )}

      {isConfigOpen && (
        <Model
          isOpen={isConfigOpen}
          onClose={() => setIsConfigOpen(false)}
          headerIcon={Settings2}
          title="Scheduling Configuration"
          subtitle="Configure working days, working hours, capacity, holidays, blocked dates & zones"
          size="lg"
        >
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Working Hours</label>
                <input
                  type="text"
                  value={scheduleConfig.workingHours}
                  onChange={(e) =>
                    setScheduleConfig((prev) => ({
                      ...prev,
                      workingHours: e.target.value
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Daily Technician Capacity
                </label>
                <input
                  type="number"
                  min={1}
                  max={15}
                  value={scheduleConfig.dailyCapacity}
                  onChange={(e) =>
                    setScheduleConfig((prev) => ({
                      ...prev,
                      dailyCapacity: Math.max(1, Number(e.target.value) || 6),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1.5">Working Days</label>
              <div className="flex flex-wrap gap-1.5">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                  const active = scheduleConfig.workingDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() =>
                        setScheduleConfig((prev) => ({
                          ...prev,
                          workingDays: active
                            ? prev.workingDays.filter((d) => d !== day)
                            : [...prev.workingDays, day],
                        }))
                      }
                      className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${active
                        ? 'bg-[#00397F] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1.5">
                Available Time Slots ({DAILY_SLOTS.length}) & Service Zones ({ZONES.length})
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {DAILY_SLOTS.map((slot) => (
                  <span
                    key={slot}
                    className="rounded-md bg-slate-100 text-slate-700 px-2 py-1 font-medium"
                  >
                    {slot}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ZONES.map((z) => (
                  <span
                    key={z}
                    className="rounded-full bg-blue-50 text-[#00397F] border border-blue-200 px-2.5 py-0.5 font-semibold"
                  >
                    {z}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <label className="block font-medium text-slate-700">
                Holidays, Blocked Dates & Blackout Periods
              </label>
              <div className="space-y-1.5">
                {scheduleConfig.blockedDates.map((bd) => (
                  <div
                    key={bd.date}
                    className="flex items-center justify-between rounded-lg bg-rose-50/70 border border-rose-200 px-3 py-2"
                  >
                    <span>
                      <strong className="text-rose-900">{bd.date}</strong> — {bd.label} ({bd.type})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setScheduleConfig((prev) => ({
                          ...prev,
                          blockedDates: prev.blockedDates.filter((x) => x.date !== bd.date),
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
                  value={newBlockDate}
                  onChange={(e) => setNewBlockDate(e.target.value)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5"
                />
                <input
                  type="text"
                  value={newBlockLabel}
                  onChange={(e) => setNewBlockLabel(e.target.value)}
                  placeholder="Holiday or Blackout reason"
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newBlockDate || !newBlockLabel.trim()) return;
                    setScheduleConfig((prev) => ({
                      ...prev,
                      blockedDates: [
                        ...prev.blockedDates,
                        { date: newBlockDate, label: newBlockLabel.trim(), type: 'Blocked Date' },
                      ],
                    }));
                    setNewBlockDate('');
                    setNewBlockLabel('');
                  }}
                  className="rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-semibold px-3 py-1.5 cursor-pointer"
                >
                  Add Blocked Date
                </button>
              </div>
            </div>

            <div className="pt-2 flex justify-end border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsConfigOpen(false)}
                className="rounded-lg bg-[#00397F] hover:bg-[#002B61] text-white font-semibold px-4 py-2 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </Model>
      )}

      {isBulkOpen && (
        <Model
          isOpen={isBulkOpen}
          onClose={() => setIsBulkOpen(false)}
          headerIcon={Layers}
          title="Bulk Schedule Monthly Visits"
          subtitle="Generate recurring monthly subscription visits by service zone & technician"
          size="md"
        >
          <form
            onSubmit={handleBulkSchedule}
            className="space-y-3.5 text-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Service Zone</label>
                <select
                  value={bulkForm.zone}
                  onChange={(e) => setBulkForm((f) => ({ ...f, zone: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  {ZONES.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Technician</label>
                <select
                  value={bulkForm.technician}
                  onChange={(e) => setBulkForm((f) => ({ ...f, technician: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  {TECHNICIANS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Visit Date</label>
                <input
                  type="date"
                  value={bulkForm.date}
                  onChange={(e) => setBulkForm((f) => ({ ...f, date: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Starting Slot</label>
                <select
                  value={bulkForm.slot}
                  onChange={(e) => setBulkForm((f) => ({ ...f, slot: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  {DAILY_SLOTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Visits Count</label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={bulkForm.count}
                  onChange={(e) => setBulkForm((f) => ({ ...f, count: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsBulkOpen(false)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 font-medium text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-4 py-2 font-semibold text-white cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Generate Visits</span>
              </button>
            </div>
          </form>
        </Model>
      )}

      {confirmState.isOpen && (
        <ConfirmModel
          isOpen={confirmState.isOpen}
          onClose={() => setConfirmState({
            isOpen: false,
            job: null
          })}
          onConfirm={handleCancelConfirm}
          variant="danger"
          title="Cancel Scheduled Visit"
          description={
            confirmState.job
              ? `Cancel service visit ${confirmState.job.id} for ${confirmState.job.customerName} (${confirmState.job.date} · ${confirmState.job.slot})?`
              : ''
          }
          confirmLabel="Cancel Visit"
          showReasonInput
          reasonRequired
          reasonLabel="Cancellation Reason"
          reasonPlaceholder="e.g. Customer requested cancellation or blackout period"
        />
      )}
    </div>
  );
};

export default Jobs;