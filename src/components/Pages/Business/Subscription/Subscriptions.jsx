import { useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  History,
  IndianRupee,
  PauseCircle,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import AddSubscription from './AddSubscription';
import ViewSubscription from './ViewSubscription';

const SUBSCRIPTION_STATUSES = [
  'Draft',
  'Pending Payment',
  'Active',
  'Payment Failed',
  'Expired',
  'Cancelled',
  'Suspended',
  'Renewal Due',
];

const INITIAL_SUBSCRIPTIONS = [
  {
    id: 'SUB-1001',
    customerId: 'CUST-001',
    customerName: 'Priya Sharma',
    customerMobile: '+91 98765 43210',
    propertyId: 'PROP-103',
    siteName: 'Green Villa Bungalow #12',
    propertyAddress: 'Adajan, Surat',
    installationId: 'INST-104',
    capacityKw: '10.8 kW',
    category: 'Residential',
    planCode: 'PLAN-RES-01',
    planName: 'Annual Residential Care',
    panels: 20,
    ratePerPanel: 50,
    discountPercent: 0,
    taxPercent: 18,
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    renewalDate: '2026-12-31',
    paymentStatus: 'Verified',
    paymentMethod: 'UPI · Razorpay',
    paymentRef: 'TXN-88412',
    visitsCompleted: 9,
    status: 'Active',
    auditLog: [
      {
        at: '01 Jan 2026',
        actor: 'Payment Gateway',
        note: 'Verified online payment TXN-88412; 12 monthly entitlements unlocked.',
      },
    ],
  },
  {
    id: 'SUB-1064',
    customerId: 'CUST-008',
    customerName: 'Apex Textile Mills',
    customerMobile: '+91 97777 67676',
    propertyId: 'PROP-108',
    siteName: 'Apex Textile Plot 44, Unit B',
    propertyAddress: 'Sachin GIDC, Surat',
    installationId: 'INST-148',
    capacityKw: '100.0 kW',
    category: 'Industrial',
    planCode: 'PLAN-IND-01',
    planName: 'Annual Industrial Care',
    panels: 185,
    ratePerPanel: 30,
    discountPercent: 5,
    taxPercent: 18,
    startDate: '2026-04-01',
    endDate: '2027-03-31',
    renewalDate: '2027-03-31',
    paymentStatus: 'Verified',
    paymentMethod: 'NEFT · Offline Ref',
    paymentRef: 'TXN-90221',
    visitsCompleted: 8,
    status: 'Active',
    auditLog: [
      {
        at: '01 Apr 2026',
        actor: 'Finance Staff',
        note: 'Recorded manual offline NEFT payment TXN-90221.',
      },
    ],
  },
  {
    id: 'SUB-1042',
    customerId: 'CUST-003',
    customerName: 'Dhaval Patel',
    customerMobile: '+91 99099 88777',
    propertyId: 'PROP-105',
    siteName: 'Patel Precision Plant 1',
    propertyAddress: 'Makarpura, Vadodara',
    installationId: 'INST-115',
    capacityKw: '65.0 kW',
    category: 'Industrial',
    planCode: 'PLAN-IND-01',
    planName: 'Annual Industrial Care',
    panels: 120,
    ratePerPanel: 30,
    discountPercent: 0,
    taxPercent: 18,
    startDate: '2025-12-25',
    endDate: '2026-12-24',
    renewalDate: '2026-12-24',
    paymentStatus: 'Verified',
    paymentMethod: 'NEFT',
    paymentRef: 'TXN-87119',
    visitsCompleted: 11,
    status: 'Renewal Due',
    auditLog: [
      { at: '10 Dec 2026', actor: 'System', note: 'Renewal reminder sent (due in 7 days).' },
    ],
  },
  {
    id: 'SUB-1051',
    customerId: 'CUST-004',
    customerName: 'Neha Mehta',
    customerMobile: '+91 90123 45678',
    propertyId: 'PROP-106',
    siteName: 'Sunview Bungalows 4B',
    propertyAddress: 'Satellite, Ahmedabad',
    installationId: 'INST-121',
    capacityKw: '6.0 kW',
    category: 'Residential',
    planCode: 'PLAN-RES-01',
    planName: 'Annual Residential Care',
    panels: 12,
    ratePerPanel: 50,
    discountPercent: 0,
    taxPercent: 18,
    startDate: '2026-12-10',
    endDate: '2027-12-09',
    renewalDate: '2027-12-09',
    paymentStatus: 'Pending',
    paymentMethod: 'Gateway Pending',
    paymentRef: '',
    visitsCompleted: 0,
    status: 'Pending Payment',
    auditLog: [],
  },
  {
    id: 'SUB-1055',
    customerId: 'CUST-005',
    customerName: 'Sanjay Kumar',
    customerMobile: '+91 90909 90909',
    propertyId: 'PROP-109',
    siteName: 'Shantiniketan Apt Terrace',
    propertyAddress: 'Piplod, Surat',
    installationId: 'INST-124',
    capacityKw: '5.4 kW',
    category: 'Residential',
    planCode: 'PLAN-RES-01',
    planName: 'Annual Residential Care',
    panels: 10,
    ratePerPanel: 50,
    discountPercent: 0,
    taxPercent: 18,
    startDate: '2026-03-05',
    endDate: '2027-03-04',
    renewalDate: '2027-03-04',
    paymentStatus: 'Verified',
    paymentMethod: 'UPI',
    paymentRef: 'TXN-89941',
    visitsCompleted: 9,
    status: 'Active',
    auditLog: [],
  },
  {
    id: 'SUB-1068',
    customerId: 'CUST-009',
    customerName: 'Rahul Patel',
    customerMobile: '+91 98250 11223',
    propertyId: 'PROP-101',
    siteName: 'Property 01 – Home',
    propertyAddress: 'Adajan, Surat',
    installationId: 'INST-101',
    capacityKw: '8.1 kW',
    category: 'Residential',
    planCode: 'PLAN-RES-01',
    planName: 'Annual Residential Care',
    panels: 15,
    ratePerPanel: 50,
    discountPercent: 0,
    taxPercent: 18,
    startDate: '2026-12-16',
    endDate: '2027-12-15',
    renewalDate: '2027-12-15',
    paymentStatus: 'Failed',
    paymentMethod: 'UPI · Razorpay',
    paymentRef: 'ERR-77210',
    visitsCompleted: 0,
    status: 'Payment Failed',
    auditLog: [
      {
        at: '16 Dec 2026',
        actor: 'Payment Gateway',
        note: 'Checkout payment attempt failed (bank timeout).',
      },
    ],
  },
  {
    id: 'SUB-1070',
    customerId: 'CUST-002',
    customerName: 'Ramesh Patel',
    customerMobile: '+91 98245 67890',
    propertyId: 'PROP-104',
    siteName: 'Surya Row House 7',
    propertyAddress: 'Vesu, Surat',
    installationId: 'INST-109',
    capacityKw: '8.0 kW',
    category: 'Residential',
    planCode: 'PLAN-RES-01',
    planName: 'Annual Residential Care',
    panels: 15,
    ratePerPanel: 50,
    discountPercent: 0,
    taxPercent: 18,
    startDate: '2026-12-17',
    endDate: '2027-12-16',
    renewalDate: '2027-12-16',
    paymentStatus: 'Pending',
    paymentMethod: 'Draft Quote',
    paymentRef: '',
    visitsCompleted: 0,
    status: 'Draft',
    auditLog: [
      { at: '17 Dec 2026', actor: 'Admin', note: 'Saved draft contract for customer review.' },
    ],
  },
  {
    id: 'SUB-0982',
    customerId: 'CUST-006',
    customerName: 'Amit Shah',
    customerMobile: '+91 91717 71717',
    propertyId: 'PROP-107',
    siteName: 'Shah Foundry Works',
    propertyAddress: 'Shapar, Rajkot',
    installationId: 'INST-132',
    capacityKw: '44.0 kW',
    category: 'Industrial',
    planCode: 'PLAN-IND-LEGACY',
    planName: 'Industrial Pilot (2025)',
    panels: 80,
    ratePerPanel: 30,
    discountPercent: 0,
    taxPercent: 18,
    startDate: '2025-10-01',
    endDate: '2026-09-30',
    renewalDate: '2026-09-30',
    paymentStatus: 'Verified',
    paymentMethod: 'Bank Transfer',
    paymentRef: 'TXN-84210',
    visitsCompleted: 12,
    status: 'Expired',
    auditLog: [
      { at: '05 Oct 2026', actor: 'Admin', note: 'Contract expired without renewal.' },
    ],
  },
];

const Subscriptions = () => {
  const [subscriptions, setSubscriptions] = useState(INITIAL_SUBSCRIPTIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [viewState, setViewState] = useState({
    subId: null,
    initialTab: 'contract'
  });
  const [formModalState, setFormModalState] = useState({
    isOpen: false,
    subscription: null
  });
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    actionType: null,
    subscription: null,
  });

  const selectedSubscription = useMemo(
    () => subscriptions.find((s) => s.id === viewState.subId) || null,
    [subscriptions, viewState.subId]
  );

  const getContractTotal = (sub) => {
    const base = sub.panels * sub.ratePerPanel * 12;
    const discount = Math.round((base * (sub.discountPercent || 0)) / 100);
    const taxable = Math.max(0, base - discount);
    const tax = Math.round((taxable * (sub.taxPercent || 18)) / 100);
    return taxable + tax;
  };

  const filteredSubscriptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subscriptions.filter((sub) => {
      if (q) {
        const matches =
          sub.id.toLowerCase().includes(q) ||
          sub.customerName.toLowerCase().includes(q) ||
          sub.siteName.toLowerCase().includes(q) ||
          sub.installationId.toLowerCase().includes(q) ||
          sub.planName.toLowerCase().includes(q) ||
          sub.paymentRef.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (statusFilter !== 'All' && sub.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && sub.category !== categoryFilter) return false;
      return true;
    });
  }, [subscriptions, searchQuery, statusFilter, categoryFilter]);

  const paginatedSubscriptions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredSubscriptions.slice(start, start + pageSize);
  }, [filteredSubscriptions, currentPage, pageSize]);

  const stats = useMemo(() => {
    const active = subscriptions.filter((s) => s.status === 'Active').length;
    const renewalDue = subscriptions.filter((s) => s.status === 'Renewal Due').length;
    const pendingIssue = subscriptions.filter(
      (s) => s.status === 'Pending Payment' || s.status === 'Payment Failed'
    ).length;
    const annualValue = subscriptions
      .filter((s) => s.status === 'Active' || s.status === 'Renewal Due')
      .reduce((sum, s) => sum + getContractTotal(s), 0);
    return { active, renewalDue, pendingIssue, annualValue };
  }, [subscriptions]);

  const handleSaveSubscription = (payload, editingId) => {
    const today = '17 Dec 2026';

    if (editingId) {
      setSubscriptions((prev) =>
        prev.map((sub) => {
          if (sub.id !== editingId) return sub;
          return {
            ...sub,
            siteName: payload.siteName,
            installationId: payload.installationId,
            category: payload.category,
            planCode: payload.planCode,
            planName: payload.planName,
            panels: payload.panels,
            ratePerPanel: payload.ratePerPanel,
            discountPercent: payload.discountPercent,
            taxPercent: payload.taxPercent,
            startDate: payload.startDate,
            endDate: payload.endDate,
            renewalDate: payload.endDate,
            paymentMethod: payload.paymentMethod,
            paymentRef: payload.paymentRef || sub.paymentRef,
            status: payload.status,
            auditLog: [
              {
                at: today,
                actor: 'Admin',
                note: `Adjusted contract: ${payload.auditNote} (${payload.panels} panels @ ₹${payload.ratePerPanel}/panel).`,
              },
              ...(sub.auditLog || []),
            ],
          };
        })
      );
    } else {
      const maxIdNum = subscriptions.reduce((max, s) => {
        const num = parseInt(String(s.id).replace(/\D/g, ''), 10);
        return Number.isFinite(num) && num > max ? num : max;
      }, 1070);
      const newSub = {
        id: `SUB-${maxIdNum + 1}`,
        customerId: payload.customerId || 'CUST-MANUAL',
        customerName: payload.customerName,
        customerMobile: payload.customerMobile || '+91 98000 00000',
        propertyId: payload.propertyId || 'PROP-MANUAL',
        siteName: payload.siteName,
        propertyAddress: payload.propertyAddress || payload.category,
        installationId: payload.installationId,
        capacityKw: payload.capacityKw || 'Standard',
        category: payload.category,
        planCode: payload.planCode,
        planName: payload.planName,
        panels: payload.panels,
        ratePerPanel: payload.ratePerPanel,
        discountPercent: payload.discountPercent,
        taxPercent: payload.taxPercent,
        startDate: payload.startDate,
        endDate: payload.endDate,
        renewalDate: payload.endDate,
        paymentStatus: payload.status === 'Active' ? 'Verified' : 'Pending',
        paymentMethod: payload.paymentMethod,
        paymentRef: payload.paymentRef,
        visitsCompleted: 0,
        status: payload.status,
        auditLog: [
          {
            at: today,
            actor: 'Admin',
            note: `Manual subscription created with offline payment ref ${payload.paymentRef}. ${payload.auditNote}`.trim(),
          },
        ],
      };
      setSubscriptions((prev) => [newSub, ...prev]);
      setCurrentPage(1);
    }
  };

  const handleLifecycleConfirm = (reason) => {
    const { actionType, subscription } = confirmState;
    if (!subscription) return;

    const statusMap = {
      renew: 'Active',
      suspend: 'Suspended',
      cancel: 'Cancelled',
    };
    const nextStatus = statusMap[actionType] || subscription.status;

    setSubscriptions((prev) =>
      prev.map((sub) => {
        if (sub.id !== subscription.id) return sub;
        let nextStartDate = sub.startDate;
        let nextEndDate = sub.endDate;
        let nextRenewalDate = sub.renewalDate;
        if (actionType === 'renew') {
          const base = new Date(sub.endDate || '2026-12-17');
          base.setDate(base.getDate() + 1);
          nextStartDate = base.toISOString().slice(0, 10);
          const end = new Date(base);
          end.setFullYear(end.getFullYear() + 1);
          end.setDate(end.getDate() - 1);
          nextEndDate = end.toISOString().slice(0, 10);
          nextRenewalDate = nextEndDate;
        }
        return {
          ...sub,
          status: nextStatus,
          startDate: nextStartDate,
          endDate: nextEndDate,
          renewalDate: nextRenewalDate,
          paymentStatus: actionType === 'renew' ? 'Verified' : sub.paymentStatus,
          visitsCompleted: actionType === 'renew' ? 0 : sub.visitsCompleted,
          auditLog: [
            {
              at: '17 Dec 2026',
              actor: 'Admin',
              note:
                actionType === 'renew'
                  ? `RENEW (${nextStartDate} → ${nextEndDate}): ${reason}`
                  : `${actionType.toUpperCase()}: ${reason}`,
            },
            ...(sub.auditLog || []),
          ],
        };
      })
    );
    setConfirmState({
      isOpen: false,
      actionType: null,
      subscription: null
    });
  };

  const handleExportCsv = () => {
    const headers = [
      'Subscription ID',
      'Customer Name',
      'Property',
      'Installation',
      'Plan Name',
      'Panel Count',
      'Amount',
      'Start Date',
      'End Date',
      'Status',
    ];
    const rows = filteredSubscriptions.map((s) => [
      s.id,
      `"${s.customerName}"`,
      `"${s.siteName}"`,
      s.installationId,
      `"${s.planName}"`,
      s.panels,
      getContractTotal(s),
      s.startDate,
      s.endDate,
      s.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solar-care-subscriptions.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'id',
      header: 'Subscription ID',
      className: 'font-bold text-slate-800 whitespace-nowrap',
    },
    {
      key: 'customerName',
      header: 'Customer Name',
      render: (row) => (
        <div className="min-w-[140px]">
          <div className="font-medium text-slate-800">{row.customerName}</div>
          <div className="text-[11px] text-slate-400">{row.customerId}</div>
        </div>
      ),
    },
    {
      key: 'siteName',
      header: 'Property',
      render: (row) => (
        <div className="min-w-[160px] max-w-[210px]">
          <div className="text-xs font-medium text-slate-800 truncate">{row.siteName}</div>
          <div className="text-[11px] text-slate-400 truncate">{row.propertyAddress}</div>
        </div>
      ),
    },
    {
      key: 'installationId',
      header: 'Installation',
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="text-xs font-semibold text-slate-700">{row.installationId}</div>
          <div className="text-[11px] text-slate-400">{row.capacityKw}</div>
        </div>
      ),
    },
    {
      key: 'planName',
      header: 'Plan Name',
      className: 'text-xs font-medium text-slate-700 whitespace-nowrap',
    },
    {
      key: 'panels',
      header: 'Panel Count',
      align: 'center',
      className: 'font-semibold text-slate-800 whitespace-nowrap',
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (row) => (
        <span className="font-bold text-slate-900 whitespace-nowrap">
          ₹{getContractTotal(row).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'startDate',
      header: 'Start Date',
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'endDate',
      header: 'End Date',
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'center',
      render: (row) => (
        <ActionMenu
          label={`Actions for ${row.id}`}
          menuWidthClass="min-w-[205px]"
          items={[
            {
              label: 'View Subscription',
              icon: Eye,
              tone: 'success',
              onClick: () => setViewState({
                subId: row.id,
                initialTab: 'contract'
              }),
            },
            {
              label: 'Adjust Subscription',
              icon: Edit3,
              tone: 'info',
              onClick: () => setFormModalState({
                isOpen: true,
                subscription: row
              }),
            },
            {
              label: 'View Contract History',
              icon: History,
              onClick: () => setViewState({
                subId: row.id,
                initialTab: 'history'
              }),
            },
            {
              label: 'Renew Subscription',
              icon: RefreshCw,
              tone: 'success',
              divider: true,
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'renew',
                  subscription: row
                }),
            },
            {
              label: 'Suspend Subscription',
              icon: PauseCircle,
              tone: 'warning',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'suspend',
                  subscription: row
                }),
            },
            {
              label: 'Cancel Subscription',
              icon: Ban,
              tone: 'danger',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'cancel',
                  subscription: row
                }),
            },
          ]}
        />
      ),
    },
  ];

  const confirmSub = confirmState.subscription;
  const confirmTitleMap = {
    renew: 'Renew Subscription',
    suspend: 'Suspend Subscription',
    cancel: 'Cancel Subscription',
  };
  const confirmVariantMap = {
    renew: 'success',
    suspend: 'warning',
    cancel: 'danger',
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Subscription Management"
        subtitle="Manage customer-purchased plans, contracted panel snapshots, entitlements & lifecycle actions"
        actions={
          <button
            type="button"
            onClick={() => setFormModalState({
              isOpen: true,
              subscription: null
            })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Manual Subscription</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Active Subscriptions"
          value={stats.active}
          icon={CheckCircle2}
        />
        <StatCard
          title="Active Contract Value"
          value={`₹${(stats.annualValue / 100000).toFixed(2)}L`}
          icon={IndianRupee}
        />
        <StatCard
          title="Renewals Due"
          value={stats.renewalDue}
          icon={RefreshCw}
        />
        <StatCard
          title="Payment Issues / Pending"
          value={stats.pendingIssue}
          icon={ShieldAlert}
        />
      </div>

      <DataTable
        columns={columns}
        data={paginatedSubscriptions}
        minTableWidth="min-w-[1220px]"
        emptyMessage="No subscriptions match the current filters."
        onRowClick={(row) => setViewState({
          subId: row.id,
          initialTab: 'contract'
        })}
        toolbar={
          <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
            <div className="relative flex items-center flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by subscription ID, customer, property, installation, or plan..."
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-wrap items-center gap-2">
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Categories</option>
                <option value="Residential">Residential</option>
                <option value="Industrial">Industrial</option>
              </select>

              <select
                aria-label="Filter by subscription status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Statuses</option>
                {SUBSCRIPTION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleExportCsv}
                className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-[13px] font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#00397F]" />
                <span>Export</span>
              </button>
            </div>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: filteredSubscriptions.length,
          itemLabel: 'subscriptions',
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedSubscription && (
        <ViewSubscription
          key={`${selectedSubscription.id}-${viewState.initialTab}`}
          subscription={selectedSubscription}
          initialTab={viewState.initialTab}
          onClose={() => setViewState({ subId: null, initialTab: 'contract' })}
          onAmend={(sub) => setFormModalState({
            isOpen: true,
            subscription: sub
          })}
          onLifecycleAction={(actionType, sub) =>
            setConfirmState({
              isOpen: true,
              actionType,
              subscription: sub
            })
          }
        />
      )}

      {formModalState.isOpen && (
        <AddSubscription
          key={formModalState.subscription?.id || 'new-subscription'}
          isOpen={formModalState.isOpen}
          subscription={formModalState.subscription}
          onClose={() => setFormModalState({
            isOpen: false,
            subscription: null
          })}
          onSave={handleSaveSubscription}
        />
      )}

      {confirmState.isOpen && (
        <ConfirmModel
          isOpen={confirmState.isOpen}
          onClose={() =>
            setConfirmState({
              isOpen: false,
              actionType: null,
              subscription: null
            })
          }
          onConfirm={handleLifecycleConfirm}
          variant={confirmVariantMap[confirmState.actionType] || 'warning'}
          title={confirmTitleMap[confirmState.actionType] || 'Confirm Action'}
          description={
            confirmSub
              ? `Apply "${confirmState.actionType}" to ${confirmSub.id} (${confirmSub.customerName}). This action is audit-logged.`
              : ''
          }
          confirmLabel={confirmTitleMap[confirmState.actionType] || 'Confirm'}
          showReasonInput
          reasonRequired
          reasonLabel={confirmState.actionType === 'renew' ? 'Renewal Payment Ref & Audit Note' : 'Reason & Audit Note'}
          reasonPlaceholder={
            confirmState.actionType === 'renew'
              ? 'e.g. NEFT-994821 verified; renewed for 12 months'
              : 'Enter required reason for this subscription action'
          }
        />
      )}
    </div>
  );
};

export default Subscriptions;