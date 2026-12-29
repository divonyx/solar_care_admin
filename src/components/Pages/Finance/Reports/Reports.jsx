import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  AlertTriangle, BarChart3,
  Building2, CalendarCheck,
  CheckCircle2, CreditCard,
  Download, IndianRupee,
  Layers, Wrench,
  MessageSquareWarning,
  ShieldAlert, TrendingUp,
  UserCog, Users,
} from 'lucide-react';
import Card from '../../../UI/Card';
import Loader from '../../../UI/Loader';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import { getReportsOverview } from '../../../Redux/Services/reportServices';

const formatCurrency = (amount) => {
  const num = Number(amount ?? 0);
  if (Number.isNaN(num)) return '₹0';
  return `₹${num.toLocaleString('en-IN')}`;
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

const INITIAL_REPORT = {
  kpis: {
    active_customers: 0,
    active_sites: 0,
    active_subscriptions: 0,
    expired_subscriptions: 0,
    renewals_due_30_days: 0,
    panels_under_contract: 0,
    residential_panels: 0,
    industrial_panels: 0,
    today_jobs: 0,
    overdue_jobs: 0,
    open_complaints: 0,
    safety_flagged_reports: 0,
  },
  revenue: {
    currency: 'INR',
    gross_revenue: 0,
    refunds: 0,
    net_revenue: 0,
    by_customer_type: { residential: 0, industrial: 0 },
    by_month: {},
  },
  jobs: {
    total: 0,
    completed: 0,
    missed: 0,
    cancelled: 0,
    overdue: 0,
    completion_rate: 0,
  },
  technician_productivity: [],
  complaint_ageing: {
    open_total: 0,
    total_all: 0,
    buckets: {
      '0_1_days': 0,
      '2_3_days': 0,
      '4_7_days': 0,
      over_7_days: 0,
    },
  },
};

const AGEING_BUCKET_META = [
  { key: '0_1_days', label: '0 – 1 Days', note: 'Within initial SLA response' },
  { key: '2_3_days', label: '2 – 3 Days', note: 'Active investigation / revisit' },
  { key: '4_7_days', label: '4 – 7 Days', note: 'Escalated to Operations Lead' },
  { key: 'over_7_days', label: 'Over 7 Days', note: 'Long-pending / overdue attention' },
];

const Reports = () => {
  const [defaultRange] = useState(getDefaultYearRange);
  const [activeTab, setActiveTab] = useState('revenue');
  const [dateFrom, setDateFrom] = useState(defaultRange.from_date);
  const [dateTo, setDateTo] = useState(defaultRange.to_date);
  const [refreshKey, setRefreshKey] = useState(0);

  const [report, setReport] = useState(INITIAL_REPORT);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    const loadOverview = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getReportsOverview(
          { from_date: dateFrom, to_date: dateTo },
          controller.signal
        );
        if (controller.signal.aborted) return;

        const data = res?.data || {};
        setReport({
          kpis: { ...INITIAL_REPORT.kpis, ...(data.kpis || {}) },
          revenue: {
            ...INITIAL_REPORT.revenue,
            ...(data.revenue || {}),
            by_customer_type: {
              ...INITIAL_REPORT.revenue.by_customer_type,
              ...(data.revenue?.by_customer_type || {}),
            },
            by_month:
              data.revenue?.by_month && typeof data.revenue.by_month === 'object'
                ? data.revenue.by_month
                : {},
          },
          jobs: { ...INITIAL_REPORT.jobs, ...(data.jobs || {}) },
          technician_productivity: Array.isArray(data.technician_productivity)
            ? data.technician_productivity
            : [],
          complaint_ageing: {
            ...INITIAL_REPORT.complaint_ageing,
            ...(data.complaint_ageing || {}),
            buckets: {
              ...INITIAL_REPORT.complaint_ageing.buckets,
              ...(data.complaint_ageing?.buckets || {}),
            },
          },
        });
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        const msg = err.response?.data?.message || err.message || 'Failed to load reports overview.';
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadOverview();
    return () => controller.abort();
  }, [dateFrom, dateTo, refreshKey]);

  const monthlyRevenueRows = useMemo(
    () =>
      Object.entries(report.revenue.by_month || {})
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, amount]) => ({ month, amount: Number(amount ?? 0) })),
    [report.revenue.by_month]
  );

  const maxMonthlyRev = useMemo(
    () => Math.max(1, ...monthlyRevenueRows.map((m) => m.amount)),
    [monthlyRevenueRows]
  );

  const totalRevByType =
    Number(report.revenue.by_customer_type.residential ?? 0) +
    Number(report.revenue.by_customer_type.industrial ?? 0);
  const resRevPct =
    totalRevByType > 0
      ? Math.round((Number(report.revenue.by_customer_type.residential ?? 0) / totalRevByType) * 100)
      : 0;
  const indRevPct = totalRevByType > 0 ? 100 - resRevPct : 0;

  const totalPanels = Number(report.kpis.panels_under_contract ?? 0);
  const resPanelsPct =
    totalPanels > 0 ? Math.round((Number(report.kpis.residential_panels ?? 0) / totalPanels) * 100) : 0;
  const indPanelsPct = totalPanels > 0 ? 100 - resPanelsPct : 0;

  const exportDataset = () => {
    const periodLabel = `${dateFrom} to ${dateTo}`;
    const rows = [
      ['Metric', 'Value', 'Period'],
      ['Active Customers', report.kpis.active_customers, periodLabel],
      ['Active Sites', report.kpis.active_sites, periodLabel],
      ['Active Subscriptions', report.kpis.active_subscriptions, periodLabel],
      ['Expired Subscriptions', report.kpis.expired_subscriptions, periodLabel],
      ['Renewals Due (30 Days)', report.kpis.renewals_due_30_days, periodLabel],
      ['Panels Under Contract', report.kpis.panels_under_contract, periodLabel],
      ['Residential Panels', report.kpis.residential_panels, periodLabel],
      ['Industrial Panels', report.kpis.industrial_panels, periodLabel],
      ['Gross Revenue (INR)', report.revenue.gross_revenue, periodLabel],
      ['Refunds (INR)', report.revenue.refunds, periodLabel],
      ['Net Revenue (INR)', report.revenue.net_revenue, periodLabel],
      ['Residential Revenue (INR)', report.revenue.by_customer_type.residential, periodLabel],
      ['Industrial Revenue (INR)', report.revenue.by_customer_type.industrial, periodLabel],
      ['Total Jobs', report.jobs.total, periodLabel],
      ['Completed Jobs', report.jobs.completed, periodLabel],
      ['Missed Jobs', report.jobs.missed, periodLabel],
      ['Cancelled Jobs', report.jobs.cancelled, periodLabel],
      ['Overdue Jobs', report.jobs.overdue, periodLabel],
      ['Job Completion Rate (%)', report.jobs.completion_rate, periodLabel],
      ['Open Complaints', report.complaint_ageing.open_total, periodLabel],
      ['Total Complaints', report.complaint_ageing.total_all, periodLabel],
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `solar-care-reports-${dateFrom}-to-${dateTo}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const { kpis, revenue, jobs, technician_productivity: techs, complaint_ageing: ageing } = report;
  const resolvedComplaints = Math.max(0, Number(ageing.total_all ?? 0) - Number(ageing.open_total ?? 0));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Business performance insights across revenue, subscriptions, jobs, technicians & complaints"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportDataset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#00397F]" />
              <span>Export CSV</span>
            </button>
          </div>
        }
      />

      <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">From Date</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#00397F] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">To Date</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#00397F] focus:outline-none"
          />
        </div>
        <div className="sm:ml-auto text-xs text-slate-500">
          Period: <strong className="text-slate-800">{dateFrom}</strong> to{' '}
          <strong className="text-slate-800">{dateTo}</strong>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs sm:text-sm text-rose-700"
        >
          {errorMsg}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200/80 p-2 flex flex-wrap items-center gap-1.5">
        {[
          {
            key: 'revenue',
            label: 'Revenue Reports'
          },
          {
            key: 'subscriptions',
            label: 'Customers & Subscriptions'
          },
          {
            key: 'services',
            label: 'Service Jobs'
          },
          {
            key: 'technicians',
            label: `Technician Productivity (${techs.length})`
          },
          {
            key: 'complaints',
            label: 'Complaint Ageing'
          },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${activeTab === tab.key
              ? 'bg-[#00397F] text-white'
              : 'text-slate-600 hover:bg-slate-100'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="relative space-y-4">
        {loading && <Loader variant="overlay" size="md" text="Loading reports overview..." />}

        {activeTab === 'revenue' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                title="Gross Revenue"
                value={formatCurrency(revenue.gross_revenue)}
                icon={IndianRupee}
              />
              <StatCard
                title="Refunds"
                value={formatCurrency(revenue.refunds)}
                icon={AlertTriangle}
              />
              <StatCard
                title="Net Revenue"
                value={formatCurrency(revenue.net_revenue)}
                icon={TrendingUp}
              />
              <StatCard
                title="Active Customers"
                value={kpis.active_customers}
                icon={Users}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7">
                <Card
                  title="Monthly Revenue Trend"
                  subtitle={`Collections by month (${revenue.currency})`}
                  icon={BarChart3}
                >
                  {monthlyRevenueRows.length === 0 ? (
                    <div className="h-44 flex items-center justify-center text-xs text-slate-400">
                      No revenue data for the selected date range.
                    </div>
                  ) : (
                    <div className="flex items-end justify-center gap-5 sm:gap-7 h-48 pt-4 overflow-x-auto">
                      {monthlyRevenueRows.map((m) => {
                        const pct = Math.max(12, Math.round((m.amount / maxMonthlyRev) * 100));
                        return (
                          <div
                            key={m.month}
                            className="flex flex-col items-center gap-1.5 h-full justify-end min-w-[68px]"
                          >
                            <span className="text-[11px] font-bold text-slate-700 whitespace-nowrap">
                              {formatCurrency(m.amount)}
                            </span>
                            <div className="w-10 sm:w-12 bg-slate-100 rounded-t-lg h-32 flex items-end overflow-hidden">
                              <div
                                style={{ height: `${pct}%` }}
                                className="w-full bg-[#00397F] rounded-t-lg"
                              />
                            </div>
                            <span className="text-xs font-semibold text-slate-600">
                              {formatMonthLabel(m.month)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Card>
              </div>

              <div className="lg:col-span-5">
                <Card title="Revenue by Customer Type" icon={IndianRupee}>
                  <div className="space-y-4 text-xs pt-2">
                    <div>
                      <div className="flex justify-between font-semibold text-slate-800 mb-1.5">
                        <span>Residential</span>
                        <span>
                          {formatCurrency(revenue.by_customer_type.residential)} ({resRevPct}%)
                        </span>
                      </div>
                      <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          style={{ width: `${resRevPct}%` }}
                          className="h-full bg-[#00397F] rounded-full transition-all"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between font-semibold text-slate-800 mb-1.5">
                        <span>Industrial</span>
                        <span>
                          {formatCurrency(revenue.by_customer_type.industrial)} ({indRevPct}%)
                        </span>
                      </div>
                      <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          style={{ width: `${indRevPct}%` }}
                          className="h-full bg-sky-500 rounded-full transition-all"
                        />
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 flex justify-between items-center mt-2">
                      <span className="font-semibold text-slate-600">Net Total</span>
                      <span className="text-sm font-bold text-[#00397F]">
                        {formatCurrency(revenue.net_revenue)}
                      </span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'subscriptions' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                title="Active Customers"
                value={kpis.active_customers}
                icon={Users}
              />
              <StatCard
                title="Active Sites"
                value={kpis.active_sites}
                icon={Building2}
              />
              <StatCard
                title="Active Subscriptions"
                value={kpis.active_subscriptions}
                icon={CreditCard}
              />
              <StatCard
                title="Panels Under Contract"
                value={kpis.panels_under_contract}
                subtitle={`${kpis.residential_panels} Res · ${kpis.industrial_panels} Ind`}
                icon={Layers}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StatCard
                title="Expired Subscriptions"
                value={kpis.expired_subscriptions}
                icon={CreditCard}
              />
              <StatCard
                title="Renewals Due (30 Days)"
                value={kpis.renewals_due_30_days}
                icon={CalendarCheck}
              />
            </div>

            <Card title="Residential vs Industrial Panels Distribution" icon={Layers}>
              <div className="space-y-4 text-xs">
                <div>
                  <div className="flex justify-between font-semibold text-slate-800 mb-1.5">
                    <span>Residential Panels</span>
                    <span>
                      {kpis.residential_panels} panels ({resPanelsPct}%)
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${resPanelsPct}%` }}
                      className="h-full bg-[#00397F] rounded-full transition-all"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between font-semibold text-slate-800 mb-1.5">
                    <span>Industrial Panels</span>
                    <span>
                      {kpis.industrial_panels} panels ({indPanelsPct}%)
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${indPanelsPct}%` }}
                      className="h-full bg-sky-500 rounded-full transition-all"
                    />
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'services' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                title="Total Jobs"
                value={jobs.total}
                icon={Wrench}
              />
              <StatCard
                title="Completed Jobs"
                value={jobs.completed}
                icon={CheckCircle2}
              />
              <StatCard
                title="Overdue Jobs"
                value={jobs.overdue}
                icon={AlertTriangle}
              />
              <StatCard
                title="Completion Rate"
                value={`${Number(jobs.completion_rate ?? 0)}%`}
                icon={BarChart3}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                title="Today's Jobs"
                value={kpis.today_jobs}
                icon={CalendarCheck}
              />
              <StatCard
                title="Missed Jobs"
                value={jobs.missed}
                icon={Wrench}
              />
              <StatCard
                title="Cancelled Jobs"
                value={jobs.cancelled}
                icon={Wrench}
              />
              <StatCard
                title="Safety Flagged Reports"
                value={kpis.safety_flagged_reports}
                icon={ShieldAlert}
              />
            </div>

            <Card title="Job Completion Progress" icon={BarChart3}>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between font-semibold text-slate-800">
                  <span>
                    {jobs.completed} completed out of {jobs.total} total visits
                  </span>
                  <span className="text-[#00397F]">{Number(jobs.completion_rate ?? 0)}%</span>
                </div>
                <div className="h-3.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: `${Math.min(100, Number(jobs.completion_rate ?? 0))}%` }}
                    className="h-full bg-[#00397F] rounded-full transition-all"
                  />
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'technicians' && (
          <Card
            title="Technician Productivity"
            subtitle="Live job completion metrics across active field technicians"
            icon={UserCog}
          >
            {techs.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                No technician productivity data available for the selected range.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                    <tr>
                      <th className="py-2.5 px-3">Technician</th>
                      <th className="py-2.5 px-3">Code</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-center">Active Jobs</th>
                      <th className="py-2.5 px-3 text-center">Completed Jobs</th>
                      <th className="py-2.5 px-3 text-center">Completion Rate</th>
                      <th className="py-2.5 px-3 text-center">Avg Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {techs.map((t) => (
                      <tr key={t.technician_id || t.technician_code} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3 font-bold text-slate-800 whitespace-nowrap">
                          {t.name}
                        </td>
                        <td className="py-3 px-3 font-mono text-slate-600 whitespace-nowrap">
                          {t.technician_code || `TECH-${t.technician_id}`}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <StatusBadge
                            status={
                              t.status
                                ? t.status.charAt(0).toUpperCase() + t.status.slice(1).toLowerCase()
                                : 'Active'
                            }
                          />
                        </td>
                        <td className="py-3 px-3 text-center font-semibold text-slate-700">
                          {Number(t.active_jobs ?? 0)}
                        </td>
                        <td className="py-3 px-3 text-center font-semibold text-[#00397F]">
                          {Number(t.completed_jobs ?? 0)}
                        </td>
                        <td className="py-3 px-3 text-center font-bold text-slate-900">
                          {Number(t.completion_rate ?? 0)}%
                        </td>
                        <td className="py-3 px-3 text-center text-slate-600">
                          {t.avg_rating !== null && t.avg_rating !== undefined
                            ? `${Number(t.avg_rating).toFixed(1)} ★`
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {activeTab === 'complaints' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                title="Total Complaints"
                value={ageing.total_all}
                icon={MessageSquareWarning}
              />
              <StatCard
                title="Open Complaints"
                value={ageing.open_total}
                icon={AlertTriangle}
              />
              <StatCard
                title="Resolved / Closed"
                value={resolvedComplaints}
                icon={CheckCircle2}
              />
            </div>

            <Card title="Open Complaint Ageing Buckets" icon={BarChart3}>
              <div className="space-y-2.5 text-xs">
                {AGEING_BUCKET_META.map((bucket) => {
                  const count = Number(ageing.buckets?.[bucket.key] ?? 0);
                  return (
                    <div
                      key={bucket.key}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold text-slate-800">{bucket.label}</p>
                        <p className="text-[11px] text-slate-500">{bucket.note}</p>
                      </div>
                      <span className="rounded-full bg-white border border-slate-200 px-3 py-1 font-bold text-slate-800">
                        {count} {count === 1 ? 'ticket' : 'tickets'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;