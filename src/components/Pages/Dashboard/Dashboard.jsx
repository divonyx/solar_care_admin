import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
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
  RefreshCw,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';
import Card from '../../UI/Card';
import DataTable from '../../UI/DataTable';
import Loader from '../../UI/Loader';
import PageHeader from '../../UI/PageHeader';
import StatCard from '../../UI/StatCard';
import StatusBadge from '../../UI/StatusBadge';
import { getDashboard } from '../../Redux/Services/dashboardServices';
import { useTranslation } from '../../../i18n/languageContextValue';

const formatEnum = (val, fallback = '—') => {
  if (!val) return fallback;
  return String(val)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const formatCurrency = (amount) => {
  const num = Number(amount ?? 0);
  if (Number.isNaN(num)) return '₹0';
  return `₹${num.toLocaleString('en-IN')}`;
};

const formatDateTime = (iso) => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatMonthLabel = (ym) => {
  if (!ym) return '—';
  const [y, m] = String(ym).split('-').map(Number);
  if (!y || !m) return ym;
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', {
    month: 'short',
    year: '2-digit',
  });
};

const getDefaultYearRange = () => {
  const year = new Date().getFullYear();
  return {
    from_date: `${year}-01-01`,
    to_date: `${year}-12-31`,
  };
};

const INITIAL_KPIS = {
  active_customers: 0,
  active_sites: 0,
  active_subscriptions: 0,
  total_panels_under_service: 0,
  residential_panels: 0,
  industrial_panels: 0,
  today_jobs: 0,
  upcoming_jobs: 0,
  overdue_missed_jobs: 0,
  open_complaints: 0,
  collections: { currency: 'INR', gross: 0, refunds: 0, net: 0 },
  renewals_due: 0,
};

const INITIAL_CHARTS = {
  revenue: [],
  new_subscriptions: [],
  completed_visits: [],
  complaint_trends: [],
  complaints_by_category: {},
  customer_retention: {
    total_customers: 0,
    unique_subscribers: 0,
    active_subscribers: 0,
    repeat_subscribers: 0,
    retention_rate_percent: 0,
  },
};

const Dashboard = () => {
  const { t } = useTranslation();
  const [currentDateLabel] = useState(() =>
    new Date().toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  );
  const [defaultRange] = useState(getDefaultYearRange);
  const [fromDate, setFromDate] = useState(defaultRange.from_date);
  const [toDate, setToDate] = useState(defaultRange.to_date);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [refreshKey, setRefreshKey] = useState(0);

  const [kpis, setKpis] = useState(INITIAL_KPIS);
  const [charts, setCharts] = useState(INITIAL_CHARTS);
  const [recent, setRecent] = useState({
    today_schedule: [],
    payments: [],
    complaints: [],
  });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [activityChartTab, setActivityChartTab] = useState('completed_visits');
  const [scheduleFilter, setScheduleFilter] = useState('All');
  const [selectedRevenueMonth, setSelectedRevenueMonth] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    const loadDashboard = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getDashboard(
          {
            from_date: fromDate,
            to_date: toDate,
            category: categoryFilter,
          },
          controller.signal
        );
        if (controller.signal.aborted) return;

        const payload = res?.data || {};
        if (payload.kpis) {
          setKpis({
            ...INITIAL_KPIS,
            ...payload.kpis,
            collections: {
              ...INITIAL_KPIS.collections,
              ...(payload.kpis.collections || {}),
            },
          });
        }
        if (payload.charts) {
          setCharts({
            ...INITIAL_CHARTS,
            ...payload.charts,
            revenue: Array.isArray(payload.charts.revenue) ? payload.charts.revenue : [],
            new_subscriptions: Array.isArray(payload.charts.new_subscriptions)
              ? payload.charts.new_subscriptions
              : [],
            completed_visits: Array.isArray(payload.charts.completed_visits)
              ? payload.charts.completed_visits
              : [],
            complaint_trends: Array.isArray(payload.charts.complaint_trends)
              ? payload.charts.complaint_trends
              : [],
            complaints_by_category:
              payload.charts.complaints_by_category &&
                typeof payload.charts.complaints_by_category === 'object'
                ? payload.charts.complaints_by_category
                : {},
            customer_retention: {
              ...INITIAL_CHARTS.customer_retention,
              ...(payload.charts.customer_retention || {}),
            },
          });
        }
        if (payload.recent) {
          setRecent({
            today_schedule: Array.isArray(payload.recent.today_schedule)
              ? payload.recent.today_schedule
              : [],
            payments: Array.isArray(payload.recent.payments) ? payload.recent.payments : [],
            complaints: Array.isArray(payload.recent.complaints) ? payload.recent.complaints : [],
          });
        }
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        const msg = err.response?.data?.message || err.message || 'Failed to load dashboard data.';
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadDashboard();
    return () => controller.abort();
  }, [fromDate, toDate, categoryFilter, refreshKey]);

  const scheduleRows = useMemo(
    () =>
      recent.today_schedule.map((item) => {
        const property = item.address?.property_name || '';
        const city = item.address?.city || '';
        const zone = item.address?.service_zone || '';
        const location = [property, zone || city].filter(Boolean).join(' · ') || '—';

        return {
          rawId: item.id,
          id: item.service_number || `SRV-${item.id}`,
          customerName: item.customer?.name || '—',
          panels: Number(item.installation?.panel_count ?? 0),
          category: formatEnum(item.installation?.category || item.subscription?.category),
          location,
          technician: item.technician?.name || t('dashboard.unassigned'),
          slot: item.scheduled_slot || t('dashboard.notScheduled'),
          status: formatEnum(item.status, 'Scheduled'),
        };
      }),
    [recent.today_schedule, t]
  );

  const filteredSchedule = useMemo(() => {
    if (scheduleFilter === 'All') return scheduleRows;
    return scheduleRows.filter((item) => item.status === scheduleFilter);
  }, [scheduleRows, scheduleFilter]);

  const scheduleStatusTabs = useMemo(() => {
    const unique = Array.from(new Set(scheduleRows.map((r) => r.status)));
    return ['All', ...unique];
  }, [scheduleRows]);

  const activitySeries = useMemo(() => {
    const list = charts[activityChartTab];
    return Array.isArray(list) ? list : [];
  }, [charts, activityChartTab]);

  const maxActivityCount = useMemo(
    () => Math.max(1, ...activitySeries.map((d) => Number(d.count ?? 0))),
    [activitySeries]
  );

  const maxRevenueValue = useMemo(
    () => Math.max(1, ...charts.revenue.map((r) => Math.max(Number(r.gross ?? 0), Number(r.net ?? 0)))),
    [charts.revenue]
  );

  const activeRevenueItem =
    charts.revenue.find((r) => r.month === selectedRevenueMonth) ||
    charts.revenue[charts.revenue.length - 1] ||
    null;

  const complaintCategories = useMemo(
    () => Object.entries(charts.complaints_by_category || {}),
    [charts.complaints_by_category]
  );

  const scheduleColumns = [
    {
      key: 'id',
      header: t('dashboard.colServiceNo'),
      render: (row) => (
        <span className="font-bold text-slate-800 whitespace-nowrap">{row.id}</span>
      ),
    },
    {
      key: 'customerName',
      header: t('dashboard.colCustomerName'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="font-medium text-slate-800">{row.customerName}</div>
          <div className="text-[11px] text-slate-400">
            {row.panels} {t('dashboard.panels')} · {row.category}
          </div>
        </div>
      ),
    },
    {
      key: 'location',
      header: t('dashboard.colPropertyLocation'),
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 text-slate-600 min-w-[200px]">
          <MapPin className="w-3.5 h-3.5 text-[#00397F] shrink-0" />
          <span>{row.location}</span>
        </span>
      ),
    },
    {
      key: 'technician',
      header: t('dashboard.colTechnician'),
      render: (row) => (
        <span className="font-medium text-slate-700 whitespace-nowrap">{row.technician}</span>
      ),
    },
    {
      key: 'slot',
      header: t('dashboard.colServiceTime'),
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-slate-600 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          {row.slot}
        </span>
      ),
    },
    {
      key: 'status',
      header: t('dashboard.colStatus'),
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  const retention = charts.customer_retention;

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('dashboard.title')}
        subtitle={`${currentDateLabel} · ${t('dashboard.subtitleSuffix')}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/jobs/calendar"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3.5 py-2 text-xs sm:text-sm font-semibold text-white transition-colors"
            >
              <CalendarDays className="w-4 h-4" />
              <span>{t('dashboard.fullCalendar')}</span>
            </Link>
          </div>
        }
      />

      {/* <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 flex flex-wrap items-end gap-3 text-xs">
        <div>
          <label className="block font-semibold text-slate-500 mb-1">From Date</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#00397F] focus:outline-none"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-500 mb-1">To Date</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#00397F] focus:outline-none"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-500 mb-1">Category</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#00397F] focus:outline-none"
          >
            <option value="all">All Categories</option>
            <option value="residential">Residential</option>
            <option value="industrial">Industrial</option>
          </select>
        </div>
        <div className="sm:ml-auto text-[11px] text-slate-500">
          Retention Rate:{' '}
          <strong className="text-[#00397F]">{retention.retention_rate_percent}%</strong> (
          {retention.active_subscribers}/{retention.total_customers} customers active)
        </div>
      </div> */}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs sm:text-sm text-rose-700"
        >
          {errorMsg}
        </div>
      )}

      <div className="relative space-y-5">
        {loading && (
          <Loader variant="overlay" size="md" text={t('dashboard.loadingMetrics')} />
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            title={t('dashboard.activeCustomers')}
            value={kpis.active_customers}
            subtitle={`${retention.total_customers} ${t('dashboard.totalRegistered')}`}
            icon={Users}
          />
          <StatCard
            title={t('dashboard.activeSubscriptions')}
            value={kpis.active_subscriptions}
            subtitle={`${kpis.renewals_due} ${t('dashboard.renewalsDue')}`}
            icon={ShieldCheck}
          />
          <StatCard
            title={t('dashboard.activeSites')}
            value={kpis.active_sites}
            subtitle={t('dashboard.activeSolarInstallations')}
            icon={Building2}
          />
          <StatCard
            title={t('dashboard.panelsUnderService')}
            value={kpis.total_panels_under_service}
            subtitle={`${kpis.residential_panels} ${t('common.residential')} · ${kpis.industrial_panels} ${t('common.industrial')}`}
            icon={Layers}
          />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <StatCard
            variant="compact"
            title={t('dashboard.todayJobs')}
            value={kpis.today_jobs}
            subtitle={`${kpis.upcoming_jobs} ${t('dashboard.upcomingVisits')}`}
            icon={CalendarCheck}
            color="emerald"
          />
          <StatCard
            variant="compact"
            title={t('dashboard.overdueJobs')}
            value={kpis.overdue_missed_jobs}
            subtitle={t('dashboard.needsRebooking')}
            icon={Wrench}
            color="amber"
          />
          <StatCard
            variant="compact"
            title={t('dashboard.collectionsNet')}
            value={formatCurrency(kpis.collections.net)}
            subtitle={`${t('dashboard.gross')} ${formatCurrency(kpis.collections.gross)} · ${t('dashboard.refunds')} ${formatCurrency(kpis.collections.refunds)}`}
            icon={IndianRupee}
            color="sky"
          />
          <StatCard
            variant="compact"
            title={t('dashboard.openComplaints')}
            value={kpis.open_complaints}
            subtitle={
              complaintCategories.length > 0
                ? complaintCategories
                  .map(([cat, cnt]) => `${formatEnum(cat)}: ${cnt}`)
                  .join(' · ')
                : t('dashboard.noOpenCategories')
            }
            icon={MessageSquareWarning}
            color="rose"
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <Card
            className="xl:col-span-6"
            icon={CalendarDays}
            title={t('dashboard.operationsTrends')}
            subtitle={t('dashboard.operationsTrendsSubtitle')}
            action={
              <div className="inline-flex flex-wrap p-1 rounded-lg bg-slate-100 gap-0.5">
                {[
                  { key: 'completed_visits', label: t('dashboard.tabVisits') },
                  { key: 'new_subscriptions', label: t('dashboard.tabSubscriptions') },
                  { key: 'complaint_trends', label: t('dashboard.tabComplaints') },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActivityChartTab(tab.key)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${activityChartTab === tab.key
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            }
          >
            {activitySeries.length === 0 ? (
              <div className="h-44 flex items-center justify-center text-xs text-slate-400">
                {t('dashboard.noTrendData')}
              </div>
            ) : (
              <div className="flex items-end justify-center gap-4 sm:gap-6 h-44 pt-2 overflow-x-auto">
                {activitySeries.map((item) => {
                  const count = Number(item.count ?? 0);
                  const barHeight = Math.max(12, Math.round((count / maxActivityCount) * 100));
                  return (
                    <div
                      key={item.month}
                      className="flex flex-col items-center gap-1.5 h-full justify-end min-w-[52px]"
                    >
                      <span className="text-[11px] font-bold text-slate-700">{count}</span>
                      <div className="h-32 flex items-end">
                        <div
                          style={{ height: `${barHeight}%` }}
                          className={`w-8 sm:w-10 rounded-t-md transition-all ${activityChartTab === 'complaint_trends'
                            ? 'bg-rose-500'
                            : activityChartTab === 'new_subscriptions'
                              ? 'bg-sky-500'
                              : 'bg-[#00397F]'
                            }`}
                        />
                      </div>
                      <span className="text-[11px] font-medium text-slate-500">
                        {formatMonthLabel(item.month)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card
            className="xl:col-span-6"
            icon={IndianRupee}
            title={t('dashboard.revenueOverview')}
            subtitle={t('dashboard.revenueOverviewSubtitle')}
          >
            <div className="flex items-center justify-between text-xs mb-2">
              <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#00397F]" /> {t('dashboard.gross')}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-sky-400" /> {t('dashboard.net')}
                </span>
              </div>
              {activeRevenueItem && (
                <span className="font-bold text-slate-800">
                  {formatMonthLabel(activeRevenueItem.month)}: {formatCurrency(activeRevenueItem.net)}
                </span>
              )}
            </div>

            {charts.revenue.length === 0 ? (
              <div className="h-36 flex items-center justify-center text-xs text-slate-400">
                {t('dashboard.noRevenueData')}
              </div>
            ) : (
              <div className="flex items-end justify-center gap-5 sm:gap-7 h-36 overflow-x-auto">
                {charts.revenue.map((item) => {
                  const grossH = Math.max(10, Math.round((Number(item.gross ?? 0) / maxRevenueValue) * 100));
                  const netH = Math.max(10, Math.round((Number(item.net ?? 0) / maxRevenueValue) * 100));
                  const isSelected = activeRevenueItem?.month === item.month;
                  return (
                    <button
                      key={item.month}
                      type="button"
                      onClick={() => setSelectedRevenueMonth(item.month)}
                      className="flex flex-col items-center gap-1.5 h-full justify-end min-w-[64px] cursor-pointer"
                    >
                      <div className="flex items-end justify-center gap-1.5 h-28">
                        <div
                          style={{ height: `${grossH}%` }}
                          className={`w-4 sm:w-5 rounded-t-md transition-all ${isSelected ? 'bg-[#00397F]' : 'bg-[#00397F]/75'
                            }`}
                          title={`${t('dashboard.gross')}: ${formatCurrency(item.gross)}`}
                        />
                        <div
                          style={{ height: `${netH}%` }}
                          className={`w-4 sm:w-5 rounded-t-md transition-all ${isSelected ? 'bg-sky-500' : 'bg-sky-400/75'
                            }`}
                          title={`${t('dashboard.net')}: ${formatCurrency(item.net)}`}
                        />
                      </div>
                      <span
                        className={`text-[11px] font-medium ${isSelected ? 'text-slate-900 font-bold' : 'text-slate-500'
                          }`}
                      >
                        {formatMonthLabel(item.month)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        <DataTable
          icon={Wrench}
          title={t('dashboard.todaySchedule')}
          subtitle={t('dashboard.todayScheduleSubtitle')}
          columns={scheduleColumns}
          data={filteredSchedule}
          paginated
          initialPageSize={5}
          itemLabel="bookings"
          minTableWidth="min-w-[820px]"
          emptyMessage={t('dashboard.noVisitsToday')}
          headerRight={
            <div className="flex flex-wrap items-center gap-1">
              {scheduleStatusTabs.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setScheduleFilter(st)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${scheduleFilter === st
                    ? 'bg-[#00397F] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                    }`}
                >
                  {st === 'All' ? t('common.all') : st}
                </button>
              ))}
            </div>
          }
        />

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <Card
            className="xl:col-span-6"
            icon={CreditCard}
            title={t('dashboard.recentPayments')}
            subtitle={t('dashboard.recentPaymentsSubtitle')}
            action={
              <Link
                to="/subscriptions"
                className="text-xs font-semibold text-[#00397F] hover:underline inline-flex items-center gap-0.5"
              >
                <span>{t('dashboard.viewSubscriptions')}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            }
            noPadding
          >
            <div className="divide-y divide-slate-100">
              {recent.payments.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  {t('dashboard.noRecentPayments')}
                </div>
              ) : (
                recent.payments.map((pay) => (
                  <div
                    key={pay.id}
                    className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-800">
                          {pay.invoice_number || pay.transaction_id || `PAY-${pay.id}`}
                        </span>
                        <StatusBadge status={formatEnum(pay.status)} />
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 truncate">
                        {pay.customer?.name || '—'} · {formatEnum(pay.payment_method)}
                        {pay.subscription?.subscription_number
                          ? ` · ${pay.subscription.subscription_number}`
                          : ''}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {formatDateTime(pay.paid_at || pay.created_at)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-sm font-bold text-slate-900">
                        {formatCurrency(pay.amount)}
                      </span>
                      <span className="block text-[10.5px] text-slate-400">
                        {t('dashboard.tax')} {formatCurrency(pay.tax_amount)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card
            className="xl:col-span-6"
            icon={MessageSquareWarning}
            title={t('dashboard.recentComplaints')}
            subtitle={t('dashboard.recentComplaintsSubtitle')}
            action={
              <Link
                to="/complaints"
                className="text-xs font-semibold text-[#00397F] hover:underline inline-flex items-center gap-0.5"
              >
                <span>{t('dashboard.viewComplaints')}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            }
            noPadding
          >
            <div className="divide-y divide-slate-100">
              {recent.complaints.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  {t('dashboard.noRecentComplaints')}
                </div>
              ) : (
                recent.complaints.map((cmp) => (
                  <div
                    key={cmp.id}
                    className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-slate-50/70"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-slate-800">
                          {cmp.ticket_number || `CMP-${cmp.id}`}
                        </span>
                        <StatusBadge status={formatEnum(cmp.priority)} />
                        <StatusBadge status={formatEnum(cmp.status)} />
                        {cmp.is_sla_breached && (
                          <span className="rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                            {t('dashboard.slaBreached')}
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-[13px] font-semibold text-slate-800 mt-1 truncate">
                        {cmp.subject}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {cmp.customer?.name || '—'} · {formatEnum(cmp.category)} ·{' '}
                        {cmp.age_days > 0 ? `${cmp.age_days}d ago` : `${cmp.age_hours ?? 0}h ago`}
                      </p>
                    </div>
                    <Link
                      to="/complaints"
                      className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      <span>{t('common.review')}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;