import { useMemo, useState } from 'react';
import {
  CreditCard,
  Download,
  Eye,
  History,
  Search,
  Server,
  ShieldCheck,
  UsersRound,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import ViewAuditLog from './ViewAuditLog';

const INITIAL_AUDIT_LOGS = [
  {
    id: 'AUD-1048',
    category: 'Admin Activity',
    module: 'Plans & Pricing',
    action: 'Updated Plan Policy',
    targetId: 'PLAN-1',
    actor: 'Devansh Mehta',
    actorRole: 'Administrator',
    ipAddress: '103.240.91.14',
    timestamp: '18 Dec 2026 · 09:50 AM',
    severity: 'Approved',
    summary: 'Verified Residential launch pricing ₹50/panel with 18% GST and 15-day renewal reminder.',
    beforeValue: 'reminderDays: 10',
    afterValue: 'reminderDays: 15 (effective 2026-01-01)',
  },
  {
    id: 'AUD-1047',
    category: 'Payment Activity',
    module: 'Payment & Invoices',
    action: 'Verified Gateway Webhook',
    targetId: 'PAY-905',
    actor: 'Razorpay Webhook',
    actorRole: 'Payment Gateway',
    ipAddress: '52.66.101.88',
    timestamp: '17 Dec 2026 · 11:02 AM',
    severity: 'Paid',
    summary: 'Confirmed payment.captured for Rohan Kulkarni (SUB-1069 · ₹9,912) and issued INV-2026-0944.',
    beforeValue: 'status: Pending, webhookVerified: false',
    afterValue: 'status: Successful, webhookVerified: true',
  },
  {
    id: 'AUD-1046',
    category: 'Staff Activity',
    module: 'Service Reports',
    action: 'Audited Report Correction',
    targetId: 'RPT-404',
    actor: 'Krunal Joshi',
    actorRole: 'Operations Manager',
    ipAddress: '103.240.91.22',
    timestamp: '17 Dec 2026 · 10:15 AM',
    severity: 'Pending Review',
    summary: 'Requested technician re-submission for blurry inverter indicator photo while preserving originals.',
    beforeValue: 'Inverter Obs: Polycab 5kW ok',
    afterValue: 'status: Correction Requested',
  },
  {
    id: 'AUD-1045',
    category: 'Staff Activity',
    module: 'Complaints & Support',
    action: 'Escalated Ticket Priority',
    targetId: 'CMP-891',
    actor: 'Ankit Verma',
    actorRole: 'Finance / Support',
    ipAddress: '103.240.91.35',
    timestamp: '17 Dec 2026 · 10:00 AM',
    severity: 'Pending Review',
    summary: 'Updated complaint CMP-891 to Technician Visit Required and assigned Karan Patel.',
    beforeValue: 'status: Acknowledged',
    afterValue: 'status: Technician Visit Required · Karan Patel',
  },
  {
    id: 'AUD-1044',
    category: 'Admin Activity',
    module: 'Solar Installations',
    action: 'Approved Panel Expansion',
    targetId: 'INST-148',
    actor: 'Devansh Mehta',
    actorRole: 'Administrator',
    ipAddress: '103.240.91.14',
    timestamp: '16 Dec 2026 · 05:30 PM',
    severity: 'Approved',
    summary: 'Approved panel increase 160 → 185 panels (+₹750/mo) and logged adjustment on SUB-1064.',
    beforeValue: 'panelCount: 160',
    afterValue: 'panelCount: 185 (SUB-1064 adjusted)',
  },
  {
    id: 'AUD-1043',
    category: 'Payment Activity',
    module: 'Payment & Invoices',
    action: 'Recorded Offline NEFT Refund',
    targetId: 'PAY-906',
    actor: 'Ankit Verma',
    actorRole: 'Finance / Support',
    ipAddress: '103.240.91.35',
    timestamp: '15 Dec 2026 · 04:00 PM',
    severity: 'Refunded',
    summary: 'Processed prorated cancellation refund of ₹5,664 for Shah Foundry Works (SUB-0982).',
    beforeValue: 'refundedAmount: 0',
    afterValue: 'refundedAmount: 5664 (rfnd_Rzp85120PR)',
  },
  {
    id: 'AUD-1042',
    category: 'System Logs',
    module: 'Notification Management',
    action: 'FCM Token Bounce Alert',
    targetId: 'NTF-507',
    actor: 'Notification Worker',
    actorRole: 'System Service',
    ipAddress: '127.0.0.1',
    timestamp: '17 Dec 2026 · 08:00 AM',
    severity: 'Failed',
    summary: 'Push delivery failed for BK-2043 (FCM token NotRegistered); queued SMS fallback.',
    beforeValue: 'status: Scheduled',
    afterValue: 'status: Failed (FCM NotRegistered)',
  },
  {
    id: 'AUD-1041',
    category: 'System Logs',
    module: 'Service Calendar',
    action: 'Blackout Period Configured',
    targetId: 'CFG-DEC-29',
    actor: 'Devansh Mehta',
    actorRole: 'Administrator',
    ipAddress: '103.240.91.14',
    timestamp: '14 Dec 2026 · 02:15 PM',
    severity: 'Approved',
    summary: 'Added Grid Maintenance Blackout on 2026-12-29 blocking automated recurring visits.',
    beforeValue: 'blockedDates: 1',
    afterValue: 'blockedDates: 2 (2026-12-29 added)',
  },
];

/**
 * 16. Audit Logs Module (/audit-logs).
 * Tracks Admin Activity, Staff Activity, Payment Activity & System Logs.
 */
const AuditLogs = () => {
  const [logs] = useState(INITIAL_AUDIT_LOGS);
  const [categoryTab, setCategoryTab] = useState('All'); // 'All' | 'Admin Activity' | 'Staff Activity' | 'Payment Activity' | 'System Logs'
  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedLogId, setSelectedLogId] = useState(null);

  const selectedLog = useMemo(
    () => logs.find((l) => l.id === selectedLogId) || null,
    [logs, selectedLogId]
  );

  const modules = useMemo(
    () => ['All', ...Array.from(new Set(logs.map((l) => l.module)))],
    [logs]
  );

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return logs.filter((l) => {
      if (categoryTab !== 'All' && l.category !== categoryTab) return false;
      if (moduleFilter !== 'All' && l.module !== moduleFilter) return false;
      if (q) {
        const matches =
          l.id.toLowerCase().includes(q) ||
          l.action.toLowerCase().includes(q) ||
          l.actor.toLowerCase().includes(q) ||
          l.targetId.toLowerCase().includes(q) ||
          l.summary.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [logs, categoryTab, moduleFilter, searchQuery]);

  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredLogs.slice(start, start + pageSize);
  }, [filteredLogs, currentPage, pageSize]);

  const stats = useMemo(() => {
    const admin = logs.filter((l) => l.category === 'Admin Activity').length;
    const staff = logs.filter((l) => l.category === 'Staff Activity').length;
    const payment = logs.filter((l) => l.category === 'Payment Activity').length;
    const system = logs.filter((l) => l.category === 'System Logs').length;
    return { admin, staff, payment, system };
  }, [logs]);

  const handleExportCsv = () => {
    const headers = [
      'Audit ID',
      'Category',
      'Module',
      'Action',
      'Target ID',
      'Actor',
      'Role',
      'Timestamp',
      'Summary',
    ];
    const rows = filteredLogs.map((l) => [
      l.id,
      l.category,
      `"${l.module}"`,
      `"${l.action}"`,
      l.targetId,
      `"${l.actor}"`,
      `"${l.actorRole}"`,
      `"${l.timestamp}"`,
      `"${l.summary}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solar-care-audit-logs.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'id',
      header: 'Log ID',
      className: 'font-bold text-slate-800 whitespace-nowrap',
    },
    {
      key: 'category',
      header: 'Activity Type',
      render: (row) => <StatusBadge status={row.severity} label={row.category} />,
    },
    {
      key: 'module',
      header: 'Module',
      className: 'text-xs font-semibold text-slate-700 whitespace-nowrap',
    },
    {
      key: 'action',
      header: 'Action & Summary',
      render: (row) => (
        <div className="min-w-[220px] max-w-[340px]">
          <div className="font-semibold text-slate-800">
            {row.action} ({row.targetId})
          </div>
          <div className="text-[11px] text-slate-500 truncate">{row.summary}</div>
        </div>
      ),
    },
    {
      key: 'actor',
      header: 'Actor',
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="text-xs font-medium text-slate-800">{row.actor}</div>
          <div className="text-[11px] text-slate-400">{row.actorRole}</div>
        </div>
      ),
    },
    {
      key: 'timestamp',
      header: 'Timestamp',
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'center',
      render: (row) => (
        <ActionMenu
          label={`Actions for ${row.id}`}
          menuWidthClass="min-w-[200px]"
          items={[
            {
              label: 'Inspect Audit Log',
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedLogId(row.id),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        icon={History}
        title="Audit Logs"
        subtitle="Immutable trail of Admin Activity, Staff Activity, Payment Activity & System Logs"
        actions={
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#00397F]" />
            <span>Export Audit CSV</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Admin Activity"
          value={stats.admin}
          subtitle="Pricing, approvals & config"
          icon={ShieldCheck}
          color="emerald"
          sparkline={[2, 3, 2, 3, 3, 3]}
        />
        <StatCard
          title="Staff Activity"
          value={stats.staff}
          subtitle="Reports & ticket updates"
          icon={UsersRound}
          color="sky"
          sparkline={[2, 2, 3, 2, 2, 2]}
        />
        <StatCard
          title="Payment Activity"
          value={stats.payment}
          subtitle="Webhooks & refunds"
          icon={CreditCard}
          color="violet"
          sparkline={[1, 2, 1, 2, 2, 2]}
        />
        <StatCard
          title="System Logs"
          value={stats.system}
          subtitle="Workers & schedule guards"
          icon={Server}
          color="amber"
          sparkline={[1, 1, 2, 1, 2, 2]}
        />
      </div>

      {/* Category Filter Tabs */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-2 flex flex-wrap items-center gap-1.5">
        {[
          'All',
          'Admin Activity',
          'Staff Activity',
          'Payment Activity',
          'System Logs',
        ].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setCategoryTab(cat);
              setCurrentPage(1);
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              categoryTab === cat
                ? 'bg-[#00397F] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {cat === 'All' ? `All Logs (${logs.length})` : cat}
          </button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={paginatedLogs}
        minTableWidth="min-w-[1060px]"
        emptyMessage="No audit log entries match your search or filters."
        onRowClick={(row) => setSelectedLogId(row.id)}
        toolbar={
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative flex items-center flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by audit ID, action, actor, target ID or summary..."
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by module"
              value={moduleFilter}
              onChange={(e) => {
                setModuleFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
            >
              {modules.map((m) => (
                <option key={m} value={m}>
                  {m === 'All' ? 'All Modules' : m}
                </option>
              ))}
            </select>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: filteredLogs.length,
          itemLabel: 'audit events',
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedLog && (
        <ViewAuditLog log={selectedLog} onClose={() => setSelectedLogId(null)} />
      )}
    </div>
  );
};

export default AuditLogs;
