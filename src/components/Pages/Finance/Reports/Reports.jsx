import { useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  CreditCard,
  Download,
  IndianRupee,
  MessageSquareWarning,
  UserCog,
  Users,
  Wrench,
} from 'lucide-react';
import Card from '../../../UI/Card';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';

const MONTHLY_REVENUE = [
  { month: 'Jul', residential: 145000, industrial: 210000 },
  { month: 'Aug', residential: 162000, industrial: 235000 },
  { month: 'Sep', residential: 174000, industrial: 258000 },
  { month: 'Oct', residential: 190000, industrial: 274000 },
  { month: 'Nov', residential: 212000, industrial: 295000 },
  { month: 'Dec', residential: 238000, industrial: 318000 },
];

const CUSTOMER_GROWTH = [
  { month: 'Jul', total: 1840, newlyAdded: 112 },
  { month: 'Aug', total: 1965, newlyAdded: 125 },
  { month: 'Sep', total: 2090, newlyAdded: 125 },
  { month: 'Oct', total: 2210, newlyAdded: 120 },
  { month: 'Nov', total: 2345, newlyAdded: 135 },
  { month: 'Dec', total: 2480, newlyAdded: 148 },
];

const TECH_PRODUCTIVITY = [
  {
    name: 'Karan Patel',
    zone: 'Adajan',
    type: 'Residential',
    assigned: 148,
    completed: 144,
    rate: 97,
    panels: 2420,
    attendance: 'On-time 98% · 100% photo compliance',
  },
  {
    name: 'Rohan Desai',
    zone: 'GIDC Sachin',
    type: 'Industrial',
    assigned: 112,
    completed: 107,
    rate: 96,
    panels: 6840,
    attendance: 'On-time 95% · PPE harness verified daily',
  },
  {
    name: 'Mahesh Joshi',
    zone: 'Vesu',
    type: 'Residential',
    assigned: 96,
    completed: 91,
    rate: 95,
    panels: 1690,
    attendance: 'On-time 94% · Morning slot coverage',
  },
  {
    name: 'Suresh Parmar',
    zone: 'Katargam',
    type: 'Industrial',
    assigned: 130,
    completed: 126,
    rate: 97,
    panels: 4120,
    attendance: 'On-time 97% · Zero missed check-ins',
  },
];

const COMPLAINT_CATEGORIES = [
  { name: 'Cleaning Quality', count: 14, color: 'bg-sky-500' },
  { name: 'Missed Visit', count: 8, color: 'bg-rose-500' },
  { name: 'Scheduling', count: 7, color: 'bg-amber-500' },
  { name: 'Panel Damage Concern', count: 5, color: 'bg-violet-500' },
  { name: 'Inverter / System Concern', count: 4, color: 'bg-blue-500' },
  { name: 'Billing / Payment', count: 3, color: 'bg-slate-500' },
];

const COMPLAINT_AGEING = [
  { bucket: '0 – 24 Hours', count: 9, note: 'Within initial SLA response' },
  { bucket: '1 – 3 Days', count: 6, note: 'Active investigation / revisit' },
  { bucket: '3 – 7 Days', count: 3, note: 'Escalated to Operations Lead' },
  { bucket: '7+ Days', count: 1, note: 'Pending customer site access' },
];


const Reports = () => {
  const [activeTab, setActiveTab] = useState('revenue');
  const [dateFrom, setDateFrom] = useState('2026-07-01');
  const [dateTo, setDateTo] = useState('2026-12-17');
  const [customerType, setCustomerType] = useState('All');
  const [techFilter, setTechFilter] = useState('All');
  const [subStatusFilter, setSubStatusFilter] = useState('All');
  const [zoneFilter, setZoneFilter] = useState('All');

  const typeMultiplier = useMemo(() => {
    if (customerType === 'Residential') return 0.62;
    if (customerType === 'Industrial') return 0.38;
    return 1;
  }, [customerType]);

  const filteredTechs = useMemo(() => {
    return TECH_PRODUCTIVITY.filter((t) => {
      if (techFilter !== 'All' && t.name !== techFilter) return false;
      if (customerType !== 'All' && t.type !== customerType) return false;
      if (zoneFilter !== 'All' && t.zone !== zoneFilter) return false;
      return true;
    });
  }, [techFilter, customerType, zoneFilter]);

  const kpis = useMemo(() => {
    const scale = (n) => Math.max(1, Math.round(n * typeMultiplier));
    const totalCustomers = scale(2480);
    const activeCustomers = scale(2210);
    const newCustomers = scale(148);
    const activeSubs = scale(2315);
    const expiredSubs = scale(112);
    const renewalDueSubs = scale(84);
    const monthlyRev =
      customerType === 'Residential'
        ? 238000
        : customerType === 'Industrial'
          ? 318000
          : 556000;
    const yearlyRev =
      customerType === 'Residential'
        ? 2410000
        : customerType === 'Industrial'
          ? 3380000
          : 5790000;
    const dailyRev = Math.round(monthlyRev / 26);

    const totalJobs = filteredTechs.reduce((sum, t) => sum + t.assigned, 0) || scale(486);
    const completedJobs = filteredTechs.reduce((sum, t) => sum + t.completed, 0) || scale(468);
    const missedJobs = Math.max(0, totalJobs - completedJobs);
    const completionRate = totalJobs > 0 ? Math.round((completedJobs / totalJobs) * 100) : 96;

    return {
      totalCustomers,
      activeCustomers,
      newCustomers,
      activeSubs,
      expiredSubs,
      renewalDueSubs,
      dailyRev,
      monthlyRev,
      yearlyRev,
      totalJobs,
      completedJobs,
      missedJobs,
      completionRate,
    };
  }, [typeMultiplier, customerType, filteredTechs]);

  const maxMonthlyRev = useMemo(
    () =>
      Math.max(
        ...MONTHLY_REVENUE.map((m) =>
          customerType === 'Residential'
            ? m.residential
            : customerType === 'Industrial'
              ? m.industrial
              : m.residential + m.industrial
        )
      ),
    [customerType]
  );

  const exportDataset = () => {
    const rows = [
      ['Metric / Period', 'Segment', 'Value', 'Date Range', 'Sub Status', 'Zone'],
      ['Total Customers', customerType, kpis.totalCustomers, `${dateFrom} to ${dateTo}`, subStatusFilter, zoneFilter],
      ['Active Customers', customerType, kpis.activeCustomers, `${dateFrom} to ${dateTo}`, subStatusFilter, zoneFilter],
      ['Active Subscriptions', customerType, kpis.activeSubs, `${dateFrom} to ${dateTo}`, subStatusFilter, zoneFilter],
      ['Renewal Due Subscriptions', customerType, kpis.renewalDueSubs, `${dateFrom} to ${dateTo}`, subStatusFilter, zoneFilter],
      ['Monthly Revenue (INR)', customerType, kpis.monthlyRev, `${dateFrom} to ${dateTo}`, subStatusFilter, zoneFilter],
      ['Yearly Revenue (INR)', customerType, kpis.yearlyRev, `${dateFrom} to ${dateTo}`, subStatusFilter, zoneFilter],
      ['Job Completion Rate (%)', customerType, kpis.completionRate, `${dateFrom} to ${dateTo}`, subStatusFilter, zoneFilter],
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solar-care-business-reports.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Business performance insights across customers, subscriptions, revenue, services, technicians & complaints"
        actions={
          <button
            type="button"
            onClick={exportDataset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#00397F]" />
            <span>Export CSV</span>
          </button>
        }
      />

      <div className="bg-white rounded-xl border border-slate-200/80 p-3.5">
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
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              Customer Type
            </label>
            <select
              value={customerType}
              onChange={(e) => setCustomerType(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#00397F] focus:outline-none"
            >
              <option value="All">Residential & Industrial</option>
              <option value="Residential">Residential</option>
              <option value="Industrial">Industrial</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">Technician</label>
            <select
              value={techFilter}
              onChange={(e) => setTechFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#00397F] focus:outline-none"
            >
              <option value="All">All Technicians</option>
              {TECH_PRODUCTIVITY.map((t) => (
                <option key={t.name} value={t.name}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              Subscription Status
            </label>
            <select
              value={subStatusFilter}
              onChange={(e) => setSubStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#00397F] focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Renewal Due">Renewal Due</option>
              <option value="Expired">Expired</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              Service Zone
            </label>
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#00397F] focus:outline-none"
            >
              <option value="All">All Zones</option>
              <option value="Adajan">Adajan</option>
              <option value="Vesu">Vesu</option>
              <option value="Katargam">Katargam</option>
              <option value="GIDC Sachin">GIDC Sachin</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 p-2 flex flex-wrap items-center gap-1.5">
        {[
          { key: 'revenue', label: 'Revenue Reports' },
          { key: 'customers', label: 'Customer Reports' },
          { key: 'subscriptions', label: 'Subscription Reports' },
          { key: 'services', label: 'Service Reports' },
          { key: 'technicians', label: 'Technician Reports' },
          { key: 'complaints', label: 'Complaint Reports' },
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

      {/* Customer Reports */}
      {activeTab === 'customers' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              title="Total Customers"
              value={kpis.totalCustomers.toLocaleString('en-IN')}
              icon={Users}
            />
            <StatCard
              title="New Customers"
              value={kpis.newCustomers}
              icon={Users}
            />
            <StatCard
              title="Active Customers"
              value={kpis.activeCustomers.toLocaleString('en-IN')}
              icon={CheckCircle2}
            />
            <StatCard
              title="Monthly Growth Rate"
              value="+6.1%"
              icon={BarChart3}
            />
          </div>

          <Card title="Customer Growth (6-Month Trend)" icon={Users}>
            <div className="grid grid-cols-6 gap-3 items-end h-44 pt-4">
              {CUSTOMER_GROWTH.map((item) => {
                const heightPct = Math.round((item.total / 2500) * 100);
                return (
                  <div key={item.month} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[11px] font-bold text-slate-700">+{item.newlyAdded}</span>
                    <div className="w-full max-w-[44px] bg-slate-100 rounded-t-lg h-32 flex items-end overflow-hidden">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className="w-full bg-[#00397F] rounded-t-lg"
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-600">{item.month}</span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* Subscription Reports */}
      {activeTab === 'subscriptions' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              title="Active Subscriptions"
              value={kpis.activeSubs.toLocaleString('en-IN')}
              icon={CreditCard}
            />
            <StatCard
              title="Expired Subscriptions"
              value={kpis.expiredSubs}
              icon={CreditCard}
            />
            <StatCard
              title="Renewal Due"
              value={kpis.renewalDueSubs}
              icon={CreditCard}
            />
            <StatCard
              title="Panels Under Contract"
              value="38,420"
              icon={BarChart3}
            />
          </div>

          <Card title="Residential vs Industrial Subscription Distribution" icon={CreditCard}>
            <div className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between font-semibold text-slate-800 mb-1.5">
                  <span>Residential Subscriptions (₹50/panel)</span>
                  <span>1,574 contracts (68%)</span>
                </div>
                <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-[#00397F] rounded-full w-[68%]" />
                </div>
              </div>
              <div>
                <div className="flex justify-between font-semibold text-slate-800 mb-1.5">
                  <span>Industrial Subscriptions (₹30/panel)</span>
                  <span>741 contracts (32%)</span>
                </div>
                <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-sky-500 rounded-full w-[32%]" />
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Revenue Reports */}
      {activeTab === 'revenue' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              title="Daily Revenue (Avg)"
              value={`₹${kpis.dailyRev.toLocaleString('en-IN')}`}
              icon={IndianRupee}
            />
            <StatCard
              title="Monthly Revenue"
              value={`₹${(kpis.monthlyRev / 100000).toFixed(2)}L`}
              icon={IndianRupee}
            />
            <StatCard
              title="Yearly Revenue (FY)"
              value={`₹${(kpis.yearlyRev / 100000).toFixed(2)}L`}
              icon={IndianRupee}
            />
            <StatCard
              title="Payment Success Rate"
              value="96.4%"
              icon={CheckCircle2}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8">
              <Card
                title="Monthly Revenue by Customer Type"
                subtitle="Residential vs Industrial collections"
                icon={BarChart3}
              >
                <div className="grid grid-cols-6 gap-3 items-end h-48 pt-4">
                  {MONTHLY_REVENUE.map((m) => {
                    const total =
                      customerType === 'Residential'
                        ? m.residential
                        : customerType === 'Industrial'
                          ? m.industrial
                          : m.residential + m.industrial;
                    const pct = Math.round((total / maxMonthlyRev) * 100);
                    return (
                      <div key={m.month} className="flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-[11px] font-bold text-slate-700">
                          ₹{(total / 100000).toFixed(1)}L
                        </span>
                        <div className="w-full max-w-[46px] bg-slate-100 rounded-t-lg h-32 flex items-end overflow-hidden">
                          <div
                            style={{ height: `${pct}%` }}
                            className="w-full bg-[#00397F] rounded-t-lg"
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-600">{m.month}</span>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>

            <div className="lg:col-span-4">
              <Card title="Payment Success vs Failure" icon={IndianRupee}>
                <div className="space-y-3 text-xs pt-1">
                  <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 flex justify-between items-center">
                    <span className="font-semibold text-[#00224D]">Verified Successful</span>
                    <span className="font-bold text-[#00397F]">96.4%</span>
                  </div>
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex justify-between items-center">
                    <span className="font-semibold text-rose-900">Failed / Timeout</span>
                    <span className="font-bold text-rose-700">3.6%</span>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
                    <span className="font-bold text-slate-800 block">Revenue Mix</span>
                    <span className="text-slate-600 block">Residential: 43% (₹2.38L / mo)</span>
                    <span className="text-slate-600 block">Industrial: 57% (₹3.18L / mo)</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* Service Reports */}
      {activeTab === 'services' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            title="Total Jobs"
            value={kpis.totalJobs}
            icon={Wrench}
          />
          <StatCard
            title="Completed Jobs"
            value={kpis.completedJobs}
            icon={CheckCircle2}
          />
          <StatCard
            title="Missed / Overdue Jobs"
            value={kpis.missedJobs}
            icon={Wrench}
          />
          <StatCard
            title="Job Completion Rate"
            value={`${kpis.completionRate}%`}
            icon={BarChart3}
          />
        </div>
      )}

      {/* Technician Reports */}
      {activeTab === 'technicians' && (
        <Card
          title="Technician Workload, Productivity & Travel / Attendance Notes"
          subtitle="Read-only operational productivity table across active field zones"
          icon={UserCog}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                <tr>
                  <th className="py-2.5 px-3">Technician</th>
                  <th className="py-2.5 px-3">Zone</th>
                  <th className="py-2.5 px-3 text-center">Workload (Assigned)</th>
                  <th className="py-2.5 px-3 text-center">Completed Jobs</th>
                  <th className="py-2.5 px-3 text-center">Completion Rate</th>
                  <th className="py-2.5 px-3 text-right">Panels Cleaned</th>
                  <th className="py-2.5 px-3">Travel / Attendance Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTechs.map((t) => (
                  <tr key={t.name} className="hover:bg-slate-50/70">
                    <td className="py-3 px-3 font-bold text-slate-800 whitespace-nowrap">{t.name}</td>
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">{t.zone}</td>
                    <td className="py-3 px-3 text-center font-semibold text-slate-700">{t.assigned}</td>
                    <td className="py-3 px-3 text-center font-semibold text-[#00397F]">
                      {t.completed}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-slate-900">{t.rate}%</td>
                    <td className="py-3 px-3 text-right font-semibold text-slate-700">
                      {t.panels.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-slate-600">{t.attendance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Complaint Reports */}
      {activeTab === 'complaints' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Total Complaints"
              value={41}
              icon={MessageSquareWarning}
            />
            <StatCard
              title="Resolved Complaints"
              value={22}
              icon={CheckCircle2}
            />
            <StatCard
              title="Pending Complaints"
              value={19}
              icon={MessageSquareWarning}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card title="Complaints by Category" icon={MessageSquareWarning}>
              <div className="space-y-3 text-xs">
                {COMPLAINT_CATEGORIES.map((cat) => (
                  <div key={cat.name}>
                    <div className="flex justify-between font-medium text-slate-700 mb-1">
                      <span>{cat.name}</span>
                      <span className="font-bold text-slate-900">{cat.count}</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        style={{ width: `${Math.round((cat.count / 15) * 100)}%` }}
                        className={`h-full rounded-full ${cat.color}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card title="Open Complaint Ageing" icon={BarChart3}>
              <div className="space-y-2.5 text-xs">
                {COMPLAINT_AGEING.map((age) => (
                  <div
                    key={age.bucket}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-slate-800">{age.bucket}</p>
                      <p className="text-[11px] text-slate-500">{age.note}</p>
                    </div>
                    <span className="rounded-full bg-white border border-slate-200 px-3 py-1 font-bold text-slate-800">
                      {age.count} tickets
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;