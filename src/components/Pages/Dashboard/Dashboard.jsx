import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Building2,
  CalendarCheck,
  CalendarDays,
  Clock,
  CreditCard,
  IndianRupee,
  Layers,
  MapPin,
  MessageSquareWarning,
  ShieldCheck,
  UserPlus,
  Users,
  Wrench,
} from 'lucide-react';
import Card from '../../UI/Card';
import DataTable from '../../UI/DataTable';
import PageHeader from '../../UI/PageHeader';
import StatCard from '../../UI/StatCard';
import StatusBadge from '../../UI/StatusBadge';

const INITIAL_TODAYS_SCHEDULE = [
  {
    id: 'JOB-2041',
    customerName: 'Priya Sharma',
    location: 'Green Villa Bungalow #12 · Adajan, Surat',
    zone: 'Adajan',
    panels: 20,
    category: 'Residential',
    technician: 'Karan Patel',
    date: '2026-12-17',
    slot: '09:30 AM',
    status: 'Completed',
  },
  {
    id: 'JOB-2042',
    customerName: 'Apex Textile Mills',
    location: 'GIDC Plot 44, Unit B · Sachin, Surat',
    zone: 'GIDC Sachin',
    panels: 185,
    category: 'Industrial',
    technician: 'Rohan Desai',
    date: '2026-12-17',
    slot: '10:30 AM',
    status: 'In Progress',
  },
  {
    id: 'JOB-2045',
    customerName: 'Kaveri Packaging',
    location: 'Katargam Industrial Estate #9 · Surat',
    zone: 'Katargam',
    panels: 85,
    category: 'Industrial',
    technician: 'Suresh Parmar',
    date: '2026-12-17',
    slot: '02:00 PM',
    status: 'Assigned',
  },
  {
    id: 'JOB-2048',
    customerName: 'Dhaval Patel',
    location: 'Shreeji Heights · Vesu, Surat',
    zone: 'Vesu',
    panels: 30,
    category: 'Residential',
    technician: 'Mahesh Joshi',
    date: '2026-12-17',
    slot: '03:30 PM',
    status: 'Assigned',
  },
  {
    id: 'JOB-2049',
    customerName: 'Neha Mehta',
    location: 'Sunview Bungalows 4B · Piplod, Surat',
    zone: 'Piplod',
    panels: 12,
    category: 'Residential',
    technician: 'Unassigned',
    date: '2026-12-17',
    slot: '05:00 PM',
    status: 'Pending',
  },
  {
    id: 'JOB-2050',
    customerName: 'Sanjay Kumar',
    location: 'Shantiniketan Apt · Dumas Rd, Surat',
    zone: 'Piplod',
    panels: 10,
    category: 'Residential',
    technician: 'Karan Patel',
    date: '2026-12-17',
    slot: '11:30 AM',
    status: 'Cancelled',
  },
];

const WEEKLY_BOOKINGS = [
  { label: 'Mon', completed: 34, assigned: 8, pending: 4, cancelled: 2 },
  { label: 'Tue', completed: 38, assigned: 9, pending: 5, cancelled: 1 },
  { label: 'Wed', completed: 31, assigned: 7, pending: 6, cancelled: 2 },
  { label: 'Thu', completed: 42, assigned: 11, pending: 5, cancelled: 1 },
  { label: 'Fri', completed: 39, assigned: 10, pending: 4, cancelled: 2 },
  { label: 'Sat', completed: 46, assigned: 12, pending: 3, cancelled: 1 },
  { label: 'Sun', completed: 24, assigned: 6, pending: 2, cancelled: 1 },
];

const MONTHLY_BOOKINGS = [
  { label: 'Jul', completed: 410, assigned: 38, pending: 18, cancelled: 9 },
  { label: 'Aug', completed: 445, assigned: 42, pending: 21, cancelled: 11 },
  { label: 'Sep', completed: 480, assigned: 35, pending: 14, cancelled: 7 },
  { label: 'Oct', completed: 520, assigned: 44, pending: 19, cancelled: 8 },
  { label: 'Nov', completed: 560, assigned: 40, pending: 15, cancelled: 6 },
  { label: 'Dec', completed: 598, assigned: 48, pending: 19, cancelled: 7 },
];

const MONTHLY_REVENUE = [
  { month: 'Jul', residential: 1.9, industrial: 1.3 },
  { month: 'Aug', residential: 2.1, industrial: 1.5 },
  { month: 'Sep', residential: 2.3, industrial: 1.6 },
  { month: 'Oct', residential: 2.7, industrial: 1.9 },
  { month: 'Nov', residential: 3.0, industrial: 2.1 },
  { month: 'Dec', residential: 3.3, industrial: 2.4 },
];

const RECENT_ACTIVITIES = [
  {
    id: 'ACT-1',
    type: 'registration',
    title: 'New customer registered via Mobile App',
    detail: 'Rohan Kulkarni · Vesu, Surat (14 Residential panels)',
    time: '12 mins ago',
    icon: UserPlus,
    tone: 'bg-blue-50 text-[#00397F]',
  },
  {
    id: 'ACT-2',
    type: 'subscription',
    title: 'New annual subscription activated',
    detail: 'SUB-1001 · Priya Sharma · 20 panels × ₹50 × 12 + GST (₹14,160)',
    time: '38 mins ago',
    icon: CreditCard,
    tone: 'bg-sky-50 text-sky-600',
  },
  {
    id: 'ACT-3',
    type: 'payment',
    title: 'Payment received & verified',
    detail: 'TXN-90221 · Apex Textile Mills · ₹74,659 via NEFT',
    time: '1 hr ago',
    icon: IndianRupee,
    tone: 'bg-blue-50 text-[#00397F]',
  },
  {
    id: 'ACT-4',
    type: 'complaint',
    title: 'Complaint ticket submitted',
    detail: 'CMP-891 · Neha Mehta · Missed Visit (High Priority)',
    time: '3 hrs ago',
    icon: MessageSquareWarning,
    tone: 'bg-rose-50 text-rose-600',
  },
  {
    id: 'ACT-5',
    type: 'subscription',
    title: 'Subscription renewed for 12 months',
    detail: 'SUB-1042 · Dhaval Patel · 120 Industrial panels',
    time: '5 hrs ago',
    icon: ShieldCheck,
    tone: 'bg-amber-50 text-amber-600',
  },
];

const CURRENT_DATE_LABEL = new Date().toLocaleDateString('en-IN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const INITIAL_PENDING_ACTIONS = [
  {
    id: 'PA-1',
    category: 'Unassigned Booking',
    title: 'JOB-2049 · Neha Mehta (Piplod)',
    detail: '12 panels · Today 05:00 PM slot needs technician assignment',
    badge: 'Pending',
    actionType: 'assign',
    targetJobId: 'JOB-2049',
  },
  {
    id: 'PA-2',
    category: 'Unresolved Complaint',
    title: 'CMP-891 · Missed Visit (High Priority)',
    detail: 'Neha Mehta · Sunview Bungalows 4B · Open for 3 hours',
    badge: 'High',
    to: '/complaints',
  },
  {
    id: 'PA-3',
    category: 'Pending Payment',
    title: 'SUB-1051 · ₹8,496 Gateway Confirmation',
    detail: 'Neha Mehta · 12 Residential panels · Awaiting webhook',
    badge: 'Pending',
    to: '/subscriptions',
  },
  {
    id: 'PA-4',
    category: 'Technician Assignment Request',
    title: 'REQ-T18 · Zone Rebalance (GIDC Sachin)',
    detail: 'Rohan Desai requested backup technician for 185-panel site',
    badge: 'Scheduled',
    to: '/jobs/calendar',
  },
];

const Dashboard = () => {
  const [schedule, setSchedule] = useState(INITIAL_TODAYS_SCHEDULE);
  const [pendingActions, setPendingActions] = useState(INITIAL_PENDING_ACTIONS);
  const [bookingPeriod, setBookingPeriod] = useState('weekly');
  const [scheduleFilter, setScheduleFilter] = useState('All');
  const [activityFilter, setActivityFilter] = useState('all');
  const [hoveredMonth, setHoveredMonth] = useState('Dec');

  const bookingSeries = bookingPeriod === 'weekly' ? WEEKLY_BOOKINGS : MONTHLY_BOOKINGS;

  const maxBookingTotal = useMemo(
    () =>
      Math.max(
        1,
        ...bookingSeries.map((b) => b.completed + b.assigned + b.pending + b.cancelled)
      ),
    [bookingSeries]
  );

  const filteredSchedule = useMemo(() => {
    if (scheduleFilter === 'All') return schedule;
    return schedule.filter((item) => item.status === scheduleFilter);
  }, [schedule, scheduleFilter]);

  const filteredActivities = useMemo(() => {
    if (activityFilter === 'all') return RECENT_ACTIVITIES;
    return RECENT_ACTIVITIES.filter((item) => item.type === activityFilter);
  }, [activityFilter]);

  const activeMonthRevenue =
    MONTHLY_REVENUE.find((m) => m.month === hoveredMonth) ||
    MONTHLY_REVENUE[MONTHLY_REVENUE.length - 1];

  const scheduleColumns = [
    {
      key: 'id',
      header: 'Booking',
      render: (row) => (
        <span className="font-bold text-slate-800 whitespace-nowrap">{row.id}</span>
      ),
    },
    {
      key: 'customerName',
      header: 'Customer Name',
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="font-medium text-slate-800">{row.customerName}</div>
          <div className="text-[11px] text-slate-400">
            {row.panels} panels · {row.category}
          </div>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Property Location',
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 text-slate-600 min-w-[200px]">
          <MapPin className="w-3.5 h-3.5 text-[#00397F] shrink-0" />
          <span>{row.location}</span>
        </span>
      ),
    },
    {
      key: 'technician',
      header: 'Assigned Technician',
      render: (row) =>
        <span className="font-medium text-slate-700 whitespace-nowrap">{row.technician}</span>
    },
    {
      key: 'slot',
      header: 'Service Time',
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-slate-600 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          {row.slot}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Booking Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Welcome back, Admin"
        subtitle={`${CURRENT_DATE_LABEL} · Solar Care Cleaning & Maintenance Control Center`}
        actions={
          <Link
            to="/jobs/calendar"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 transition-colors"
          >
            <CalendarDays className="w-4 h-4 text-[#00397F]" />
            <span>Full Calendar</span>
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Customers"
          value="2,480"
          icon={Users}
        />
        <StatCard
          title="Active Subscriptions"
          value="2,315"
          icon={ShieldCheck}
        />
        <StatCard
          title="Total Properties"
          value="2,890"
          icon={Building2}
        />
        <StatCard
          title="Total Solar Panels"
          value="38,420"
          subtitle="Across 3,140 installations"
          icon={Layers}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard
          variant="compact"
          title="Today's Bookings"
          value={schedule.length}
          subtitle="Scheduled & in progress"
          icon={CalendarCheck}
          color="emerald"
        />
        <StatCard
          variant="compact"
          title="Overdue / Missed Jobs"
          value={19}
          subtitle="Needs rebooking or dispatch"
          icon={Wrench}
          color="amber"
        />
        <StatCard
          variant="compact"
          title="Collections (Month)"
          value="₹5.56L"
          subtitle="84 renewals due soon"
          icon={IndianRupee}
          color="sky"
        />
        <StatCard
          variant="compact"
          title="Open Complaints"
          value={14}
          subtitle="4 high priority tickets"
          icon={MessageSquareWarning}
          color="rose"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <Card
          className="xl:col-span-6"
          icon={CalendarDays}
          title="Booking Overview"
          subtitle="Completed, Assigned, Pending & Cancelled bookings"
          action={
            <div className="inline-flex p-1 rounded-lg bg-slate-100">
              {['weekly', 'monthly'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setBookingPeriod(mode)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold capitalize transition-all cursor-pointer ${bookingPeriod === mode
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'}`}
                >
                  {mode}
                </button>
              ))}
            </div>
          }
        >

          <div
            className={`grid ${bookingPeriod === 'weekly' ? 'grid-cols-7' : 'grid-cols-6'} gap-2 sm:gap-3 items-end h-44 pt-2`}
          >
            {bookingSeries.map((item) => {
              const total = item.completed + item.assigned + item.pending + item.cancelled;
              const barHeight = Math.max(12, Math.round((total / maxBookingTotal) * 100));
              const compPct = (item.completed / total) * 100;
              const assignPct = (item.assigned / total) * 100;
              const pendPct = (item.pending / total) * 100;
              const cancPct = (item.cancelled / total) * 100;

              return (
                <div
                  key={item.label}
                  className="flex flex-col items-center gap-1.5 h-full justify-end"
                  title={`${item.label}: ${item.completed} Completed, ${item.assigned} Assigned, ${item.pending} Pending, ${item.cancelled} Cancelled`}
                >
                  <span className="text-[10.5px] font-semibold text-slate-500">{total}</span>
                  <div className="w-full flex justify-center h-32 items-end">
                    <div
                      style={{ height: `${barHeight}%` }}
                      className="w-5 sm:w-7 rounded-t-md overflow-hidden flex flex-col-reverse bg-slate-100"
                    >
                      <div style={{ height: `${compPct}%` }} className="bg-[#00397F]" />
                      <div style={{ height: `${assignPct}%` }} className="bg-sky-500" />
                      <div style={{ height: `${pendPct}%` }} className="bg-amber-400" />
                      <div style={{ height: `${cancPct}%` }} className="bg-rose-500" />
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-slate-600">{item.label}</span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card
          className="xl:col-span-6"
          icon={IndianRupee}
          title="Revenue Overview"
          subtitle="Total revenue, monthly collections & payment status"
        >

          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-medium text-slate-500">Monthly Revenue (₹ Lakhs)</span>
            <span className="font-bold text-slate-800">
              {activeMonthRevenue.month}: ₹
              {(activeMonthRevenue.residential + activeMonthRevenue.industrial).toFixed(1)}L
            </span>
          </div>

          <div className="grid grid-cols-6 gap-2 sm:gap-3 items-end h-36">
            {MONTHLY_REVENUE.map((item) => {
              const resH = (item.residential / 3.5) * 100;
              const indH = (item.industrial / 3.5) * 100;
              const selected = hoveredMonth === item.month;
              return (
                <button
                  key={item.month}
                  type="button"
                  onMouseEnter={() => setHoveredMonth(item.month)}
                  onClick={() => setHoveredMonth(item.month)}
                  className="flex flex-col items-center gap-1.5 h-full justify-end group cursor-pointer"
                >
                  <div className="w-full flex items-end justify-center gap-1 h-28">
                    <div
                      style={{ height: `${resH}%` }}
                      className={`w-3 sm:w-4 rounded-t-md transition-all ${selected ? 'bg-[#00397F]' : 'bg-blue-500/80 group-hover:bg-[#00397F]'
                        }`}
                      title={`Residential: ₹${item.residential}L`}
                    />
                    <div
                      style={{ height: `${indH}%` }}
                      className={`w-3 sm:w-4 rounded-t-md transition-all ${selected ? 'bg-sky-500' : 'bg-sky-400/75 group-hover:bg-sky-500'
                        }`}
                      title={`Industrial: ₹${item.industrial}L`}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-medium ${selected ? 'text-slate-900 font-bold' : 'text-slate-500'
                      }`}
                  >
                    {item.month}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      <DataTable
        icon={Wrench}
        title="Today's Service Schedule"
        subtitle="Customer visits scheduled for today with technician & booking status"
        columns={scheduleColumns}
        data={filteredSchedule}
        paginated
        initialPageSize={5}
        itemLabel="bookings"
        minTableWidth="min-w-[820px]"
        emptyMessage="No bookings match the selected status."
        headerRight={
          <div className="flex flex-wrap items-center gap-1">
            {['All', 'Completed', 'In Progress', 'Assigned', 'Pending', 'Cancelled'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setScheduleFilter(st)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${scheduleFilter === st
                  ? 'bg-[#00397F] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
              >
                {st}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <Card
          className="xl:col-span-6"
          title="Recent Activities"
          subtitle="Registrations, subscriptions, payments & complaints"
          action={
            <select
              aria-label="Filter activities"
              value={activityFilter}
              onChange={(e) => setActivityFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
            >
              <option value="all">All Activity</option>
              <option value="registration">Registrations</option>
              <option value="subscription">Subscriptions</option>
              <option value="payment">Payments</option>
              <option value="complaint">Complaints</option>
            </select>
          }
          noPadding
        >
          <div className="divide-y divide-slate-100">
            {filteredActivities.map((act) => {
              const Icon = act.icon;
              return (
                <div
                  key={act.id}
                  className="px-4 sm:px-5 py-3.5 flex items-start justify-between gap-3 hover:bg-slate-50/70"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${act.tone}`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-[13px] font-semibold text-slate-800">
                        {act.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{act.detail}</p>
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                    {act.time}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card
          className="xl:col-span-6"
          title="Pending Actions"
          subtitle="Unassigned bookings, unresolved complaints, pending payments & technician requests"
          action={
            <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full">
              {pendingActions.length} action{pendingActions.length === 1 ? '' : 's'}
            </span>
          }
          noPadding
        >
          <div className="divide-y divide-slate-100">
            {pendingActions.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                All pending actions have been addressed.
              </div>
            ) : (
              pendingActions.map((item) => (
                <div
                  key={item.id}
                  className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-slate-50/70"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                        {item.category}
                      </span>
                      <StatusBadge status={item.badge} />
                    </div>
                    <p className="text-xs sm:text-[13px] font-semibold text-slate-800 mt-1">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{item.detail}</p>
                  </div>

                  <Link
                    to={item.to || '/'}
                    className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    <span>Review</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>

                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;