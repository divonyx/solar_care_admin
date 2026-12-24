import { useMemo, useState } from 'react';
import {
  Building2,
  Download,
  Edit3,
  Eye,
  Info,
  Layers,
  PauseCircle,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  UserX,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import Card from '../../../UI/Card';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import AddPlan from './AddPlan';
import ViewPlan from './ViewPlan';

const INITIAL_PLANS = [
  {
    id: 'PLAN-1',
    code: 'PLAN-RES-01',
    name: 'Annual Residential Care',
    description:
      'Complete monthly solar panel cleaning, visual inspection, and inverter indicator check for residential homes and societies.',
    category: 'Residential',
    ratePerPanel: 50,
    billingFrequency: 'Annual',
    billingBasis: 'Monthly',
    serviceFrequency: 'Monthly (12 visits/yr)',
    visitsPerYear: 12,
    taxPercent: 18,
    discountPercent: 0,
    minCharge: 500,
    effectiveFrom: '2026-01-01',
    eligibleZones: ['Adajan', 'Vesu', 'Piplod', 'Katargam', 'Varachha'],
    reschedulingPolicy: 'Reschedule up to 24h before visit (max 2 times/month).',
    inclusions: [
      'Monthly solar panel cleaning with approved tools',
      'Visual check for cracks, mounting & debris',
      'Before & after service photos',
      'Inverter display status reading',
      'Minor included labour (up to 30 mins)',
    ],
    exclusions: [
      'Spare parts & hardware replacements',
      'Major electrical or inverter repairs (separate quotation)',
      'Unauthorized live electrical work',
    ],
    cancellationPolicy:
      'Prorated refund for unused months minus 10% admin fee with 15-day notice.',
    renewalSettings: {
      autoRenewalOptional: true,
      reminderDaysBeforeExpiry: 15,
      gracePeriodDays: 7,
    },
    status: 'Active',
    auditLog: [
      {
        at: '01 Jan 2026',
        actor: 'Owner',
        note: 'Published launch Residential rate ₹50/panel/month (15 panels × ₹50 × 12 = ₹9,000/yr).',
      },
    ],
  },
  {
    id: 'PLAN-2',
    code: 'PLAN-IND-01',
    name: 'Annual Industrial Care',
    description:
      'Scheduled high-capacity array cleaning, safety-compliant roof checks, and monthly supervisor reporting for factories and warehouses.',
    category: 'Industrial',
    ratePerPanel: 30,
    billingFrequency: 'Annual',
    billingBasis: 'Monthly',
    serviceFrequency: 'Monthly (12 visits/yr)',
    visitsPerYear: 12,
    taxPercent: 18,
    discountPercent: 5,
    minCharge: 2500,
    effectiveFrom: '2026-01-01',
    eligibleZones: ['GIDC Sachin', 'Katargam', 'Makarpura', 'Shapar'],
    reschedulingPolicy: 'Reschedule up to 48h before visit (max 1 time/month).',
    inclusions: [
      'Monthly industrial array cleaning & safety check',
      'Safety harness & PPE compliance',
      'Before & after array photos + supervisor report',
      'Accessible cable & conduit visual inspection',
    ],
    exclusions: [
      'Water supply arrangement at height unless contracted',
      'Major inverter/electrical fault diagnosis & parts',
    ],
    cancellationPolicy:
      '30-day written notice; unused full months refunded minus 15% contract fee.',
    renewalSettings: {
      autoRenewalOptional: false,
      reminderDaysBeforeExpiry: 30,
      gracePeriodDays: 10,
    },
    status: 'Active',
    auditLog: [
      {
        at: '01 Jan 2026',
        actor: 'Owner',
        note: 'Published launch Industrial rate ₹30/panel/month with 5% annual bulk discount.',
      },
    ],
  },
  {
    id: 'PLAN-3',
    code: 'PLAN-RES-VISIT',
    name: 'Residential On-Demand Wash',
    description: 'Single-visit post-monsoon or dust-storm cleaning for non-subscribed homes.',
    category: 'Residential',
    ratePerPanel: 50,
    billingFrequency: 'Per Visit',
    billingBasis: 'Per Visit',
    serviceFrequency: 'Other (One-Time)',
    visitsPerYear: 1,
    taxPercent: 18,
    discountPercent: 0,
    minCharge: 600,
    effectiveFrom: '2026-06-01',
    eligibleZones: ['Adajan', 'Vesu', 'Piplod'],
    reschedulingPolicy: 'Free reschedule up to 12 hours before slot.',
    inclusions: ['Full array soft-brush wash', 'Before & after photos'],
    exclusions: ['Recurring monthly visits', 'Spare parts'],
    cancellationPolicy: 'Full refund if cancelled 12h prior to visit.',
    renewalSettings: {
      autoRenewalOptional: false,
      reminderDaysBeforeExpiry: 15,
      gracePeriodDays: 0,
    },
    status: 'Inactive',
    auditLog: [
      { at: '12 Dec 2026', actor: 'Admin', note: 'Kept inactive pending monthly vs per-visit owner sign-off.' },
    ],
  },
  {
    id: 'PLAN-4',
    code: 'PLAN-IND-LEGACY',
    name: 'Industrial Pilot (2025)',
    description: '2025 pilot rate for early industrial plants prior to 2026 rate revision.',
    category: 'Industrial',
    ratePerPanel: 35,
    billingFrequency: 'Annual',
    billingBasis: 'Annual',
    serviceFrequency: 'Monthly (12 visits/yr)',
    visitsPerYear: 12,
    taxPercent: 18,
    discountPercent: 0,
    minCharge: 2000,
    effectiveFrom: '2025-04-01',
    eligibleZones: ['GIDC Sachin'],
    reschedulingPolicy: 'Reschedule with 48h prior notice.',
    inclusions: ['Monthly cleaning', 'Before/after photos'],
    exclusions: ['Parts & major repairs'],
    cancellationPolicy: 'Legacy pilot terms apply until existing contract expiry.',
    renewalSettings: {
      autoRenewalOptional: false,
      reminderDaysBeforeExpiry: 30,
      gracePeriodDays: 0,
    },
    status: 'Inactive',
    auditLog: [
      {
        at: '01 Jan 2026',
        actor: 'Owner',
        note: 'Deactivated for new signups; superseded by Annual Industrial Care (₹30/panel).',
      },
    ],
  },
];

const Plans = () => {
  const [plans, setPlans] = useState(INITIAL_PLANS);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [calcPlanId, setCalcPlanId] = useState('PLAN-1');
  const [calcPanels, setCalcPanels] = useState(15);
  const [selectedPlanId, setSelectedPlanId] = useState(null);

  const [formModalState, setFormModalState] = useState({
    isOpen: false,
    plan: null
  });
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    actionType: null,
    plan: null,
    pendingPayload: null,
  });

  const selectedPlan = useMemo(
    () => plans.find((p) => p.id === selectedPlanId) || null,
    [plans, selectedPlanId]
  );

  const filteredPlans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return plans.filter((p) => {
      if (q) {
        const matches =
          p.id.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      return true;
    });
  }, [plans, searchQuery, categoryFilter, statusFilter]);

  const paginatedPlans = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredPlans.slice(start, start + pageSize);
  }, [filteredPlans, currentPage, pageSize]);

  const stats = useMemo(() => {
    const activePlans = plans.filter((p) => p.status === 'Active').length;
    const inactivePlans = plans.filter((p) => p.status === 'Inactive').length;
    const resPlan = plans.find((p) => p.category === 'Residential' && p.status === 'Active');
    const indPlan = plans.find((p) => p.category === 'Industrial' && p.status === 'Active');
    return {
      resRate: resPlan?.ratePerPanel ?? 50,
      indRate: indPlan?.ratePerPanel ?? 30,
      activePlans,
      inactivePlans,
    };
  }, [plans]);

  const calcResult = useMemo(() => {
    const plan = plans.find((p) => p.id === calcPlanId) || plans[0];
    const panels = Math.max(1, Number(calcPanels) || 1);
    const isMonthly = plan.billingBasis === 'Monthly';
    const base = isMonthly ? panels * plan.ratePerPanel * 12 : panels * plan.ratePerPanel;
    const discount = Math.round((base * (plan.discountPercent || 0)) / 100);
    const afterMin = Math.max(plan.minCharge || 0, base - discount);
    const tax = Math.round((afterMin * (plan.taxPercent || 0)) / 100);
    return {
      plan,
      base,
      discount,
      tax,
      total: afterMin + tax,
    };
  }, [plans, calcPlanId, calcPanels]);

  const applyPlanUpdate = (payload, editingId) => {
    const today = '17 Dec 2026';

    if (editingId) {
      setPlans((prev) =>
        prev.map((p) => {
          if (p.id !== editingId) return p;
          const note =
            payload.auditNote ||
            `Updated pricing/policy: ₹${payload.ratePerPanel}/panel, effective ${payload.effectiveFrom}.`;
          return {
            ...p,
            ...payload,
            auditLog: [{ at: today, actor: 'Admin', note }, ...(p.auditLog || [])],
          };
        })
      );
    } else {
      const nextId = `PLAN-${plans.length + 1}`;
      const newPlan = {
        id: nextId,
        code:
          payload.code || `PLAN-${payload.category.slice(0, 3).toUpperCase()}-0${plans.length + 1}`,
        ...payload,
        auditLog: [
          {
            at: today,
            actor: 'Admin',
            note: payload.auditNote || `Created plan at ₹${payload.ratePerPanel}/panel.`,
          },
        ],
      };
      setPlans((prev) => [newPlan, ...prev]);
      setCurrentPage(1);
    }
  };

  const handleSavePlan = (payload, editingId) => {
    if (editingId) {
      const existing = plans.find((p) => p.id === editingId);
      const activePricingChanged =
        existing &&
        existing.status === 'Active' &&
        (existing.ratePerPanel !== payload.ratePerPanel ||
          existing.billingBasis !== payload.billingBasis ||
          existing.billingFrequency !== payload.billingFrequency ||
          existing.taxPercent !== payload.taxPercent ||
          existing.discountPercent !== payload.discountPercent ||
          existing.minCharge !== payload.minCharge);

      if (activePricingChanged) {
        setFormModalState({ isOpen: false, plan: null });
        setConfirmState({
          isOpen: true,
          actionType: 'pricingChange',
          plan: existing,
          pendingPayload: payload,
        });
        return;
      }
    }

    applyPlanUpdate(payload, editingId);
    setFormModalState({ isOpen: false, plan: null });
  };

  const handleConfirmAction = (reason) => {
    const { actionType, plan, pendingPayload } = confirmState;
    if (!plan) return;

    if (actionType === 'pricingChange' && pendingPayload) {
      applyPlanUpdate(
        { ...pendingPayload, auditNote: reason || pendingPayload.auditNote },
        plan.id
      );
    } else if (actionType === 'status') {
      const nextStatus = plan.status === 'Inactive' ? 'Active' : 'Inactive';
      const note =
        reason ||
        (nextStatus === 'Inactive'
          ? 'Deactivated plan for new customer signups.'
          : 'Activated plan for customer signups.');
      setPlans((prev) =>
        prev.map((p) =>
          p.id === plan.id
            ? {
              ...p,
              status: nextStatus,
              auditLog: [{ at: '17 Dec 2026', actor: 'Admin', note }, ...(p.auditLog || [])],
            }
            : p
        )
      );
    }

    setConfirmState({ isOpen: false, actionType: null, plan: null, pendingPayload: null });
  };

  const handleExportCsv = () => {
    const headers = [
      'Plan ID',
      'Plan Name',
      'Category',
      'Rate Per Panel',
      'Billing Basis',
      'Service Frequency',
      'Status',
    ];
    const rows = filteredPlans.map((p) => [
      p.id,
      `"${p.name}"`,
      p.category,
      p.ratePerPanel,
      `"${p.billingBasis}"`,
      `"${p.serviceFrequency}"`,
      p.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solar-care-plans.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'id',
      header: 'Plan ID',
      className: 'font-semibold text-slate-700 whitespace-nowrap',
    },
    {
      key: 'name',
      header: 'Plan Name',
      render: (row) => (
        <div className="min-w-[190px] max-w-[260px]">
          <div className="font-semibold text-slate-800">{row.name}</div>
          <div className="text-[11px] text-slate-400 truncate">{row.code}</div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${row.category === 'Industrial'
            ? 'bg-violet-50 text-violet-700'
            : 'bg-sky-50 text-sky-700'
            }`}
        >
          {row.category}
        </span>
      ),
    },
    {
      key: 'ratePerPanel',
      header: 'Rate Per Panel',
      render: (row) => (
        <span className="font-bold text-slate-900 whitespace-nowrap">₹{row.ratePerPanel}</span>
      ),
    },
    {
      key: 'billingBasis',
      header: 'Billing Basis',
      className: 'text-xs font-medium text-slate-700 whitespace-nowrap',
    },
    {
      key: 'serviceFrequency',
      header: 'Service Frequency',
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
          label={`Actions for ${row.name}`}
          items={[
            {
              label: 'View Plan',
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedPlanId(row.id),
            },
            {
              label: 'Edit Plan',
              icon: Edit3,
              tone: 'info',
              onClick: () => setFormModalState({ isOpen: true, plan: row }),
            },
            {
              label: row.status === 'Inactive' ? 'Activate Plan' : 'Deactivate Plan',
              icon: row.status === 'Inactive' ? UserCheck : UserX,
              tone: row.status === 'Inactive' ? 'success' : 'danger',
              divider: true,
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'status',
                  plan: row,
                  pendingPayload: null,
                }),
            },
          ]}
        />
      ),
    },
  ];

  const confirmTarget = confirmState.plan;
  const isPricingConfirm = confirmState.actionType === 'pricingChange';
  const isReactivate = confirmTarget?.status === 'Inactive';

  return (
    <div className="space-y-5">
      <PageHeader
        title="Plans & Pricing"
        subtitle="Configure Solar Care service plans, per-panel rates, billing basis & policy terms"
        actions={
          <button
            type="button"
            onClick={() => setFormModalState({
              isOpen: true,
              plan: null
            })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Plan</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Residential Rate"
          value={`₹${stats.resRate}`}
          icon={Building2}
        />
        <StatCard
          title="Industrial Rate"
          value={`₹${stats.indRate}`}
          icon={Layers}
        />
        <StatCard
          title="Active Plans"
          value={stats.activePlans}
          icon={ShieldCheck}
        />
        <StatCard
          title="Inactive Plans"
          value={stats.inactivePlans}
          icon={PauseCircle}
        />
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-950">
        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong>Pricing Basis Note:</strong> Initial PRD launch rates are{' '}
          <strong>₹50/panel</strong> (Residential) and <strong>₹30/panel</strong> (Industrial),
          pending final owner confirmation on Monthly vs Annual vs Per-Visit billing basis. When
          billed monthly over a year:{' '}
          <span className="font-semibold text-amber-900">
            15 Residential Panels × ₹50 × 12 = ₹9,000/year
          </span>
          .
        </div>
      </div>

      <Card
        title="Plan Pricing Preview"
        subtitle="Verify customer calculation (15 Residential Panels × ₹50 × 12 = ₹9,000/year base)"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5">
            <label className="block text-xs font-medium text-slate-600 mb-1">Select Plan</label>
            <select
              value={calcPlanId}
              onChange={(e) => setCalcPlanId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (₹{p.ratePerPanel}/panel · {p.billingBasis})
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">Panels</label>
            <input
              type="number"
              min={1}
              value={calcPanels}
              onChange={(e) => setCalcPanels(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div className="md:col-span-5 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 border border-slate-200/70 p-2.5 text-xs">
            <div>
              <span className="text-slate-400 block">Base</span>
              <span className="font-bold text-slate-800">
                ₹{calcResult.base.toLocaleString('en-IN')}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Tax ({calcResult.plan.taxPercent}%)</span>
              <span className="font-bold text-slate-800">
                +₹{calcResult.tax.toLocaleString('en-IN')}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Total</span>
              <span className="font-bold text-[#00397F]">
                ₹{calcResult.total.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>
      </Card>

      <DataTable
        columns={columns}
        data={paginatedPlans}
        minTableWidth="min-w-[960px]"
        emptyMessage="No plans match the current search or filters."
        onRowClick={(row) => setSelectedPlanId(row.id)}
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
                placeholder="Search by plan ID, plan name, code, or description..."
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
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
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
          totalItems: filteredPlans.length,
          itemLabel: 'plans',
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedPlan && (
        <ViewPlan
          key={selectedPlan.id}
          plan={selectedPlan}
          onClose={() => setSelectedPlanId(null)}
          onEdit={(p) => setFormModalState({
            isOpen: true,
            plan: p
          })}
        />
      )}

      {formModalState.isOpen && (
        <AddPlan
          key={formModalState.plan?.id || 'new-plan'}
          isOpen={formModalState.isOpen}
          plan={formModalState.plan}
          onClose={() => setFormModalState({
            isOpen: false,
            plan: null
          })}
          onSave={handleSavePlan}
        />
      )}

      {confirmState.isOpen && (
        <ConfirmModel
          isOpen={confirmState.isOpen}
          onClose={() =>
            setConfirmState({
              isOpen: false,
              actionType: null,
              plan: null,
              pendingPayload: null,
            })
          }
          onConfirm={handleConfirmAction}
          variant={isPricingConfirm ? 'warning' : isReactivate ? 'success' : 'warning'}
          title={
            isPricingConfirm
              ? 'Confirm Active Pricing Change'
              : isReactivate
                ? 'Activate Plan'
                : 'Deactivate Plan'
          }
          description={
            confirmTarget
              ? isPricingConfirm
                ? `You are changing active pricing for "${confirmTarget.name}" (₹${confirmTarget.ratePerPanel} → ₹${confirmState.pendingPayload?.ratePerPanel}/panel). Existing paid contracts keep their original rate; new pricing applies from ${confirmState.pendingPayload?.effectiveFrom}.`
                : isReactivate
                  ? `Activate "${confirmTarget.name}" (${confirmTarget.id}) for new customer purchases.`
                  : `Deactivate "${confirmTarget.name}" (${confirmTarget.id}). Existing customer contracts will remain unaffected.`
              : ''
          }
          confirmLabel={
            isPricingConfirm ? 'Confirm Pricing Update' : isReactivate ? 'Activate' : 'Deactivate'
          }
          showReasonInput
          reasonRequired={isPricingConfirm}
          reasonLabel={isPricingConfirm ? 'Pricing Change Audit Reason' : 'Audit Reason'}
          reasonPlaceholder={isPricingConfirm ? 'e.g. Approved FY26 tariff revision' : 'e.g. Seasonal rate update'}
        />
      )}
    </div>
  );
};

export default Plans;