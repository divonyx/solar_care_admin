import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  Building2, Download,
  Edit3, Eye, Layers,
  PauseCircle, Plus,
  Search, ShieldCheck,
  Trash2, UserCheck,
  UserX,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import Card from '../../../UI/Card';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import Loader from '../../../UI/Loader';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import {
  calculatePlanPrice,
  createPlan,
  deletePlan,
  getPlans,
  updatePlan,
  updatePlanStatus,
} from '../../../Redux/Services/planServices';
import { mapApiPlan } from './planHelpers';
import AddPlan from './AddPlan';
import ViewPlan from './ViewPlan';
import { useTranslation } from '../../../../i18n/languageContextValue';

const Plans = () => {
  const { t } = useTranslation();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    total_pages: 1,
  });

  const [calcPlanId, setCalcPlanId] = useState('');
  const [calcPanels, setCalcPanels] = useState(15);
  const [debouncedCalcPanels, setDebouncedCalcPanels] = useState(15);
  const [calcBreakdown, setCalcBreakdown] = useState(null);
  const [calcLoading, setCalcLoading] = useState(false);
  const [calcError, setCalcError] = useState('');

  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [formModalState, setFormModalState] = useState({
    isOpen: false,
    plan: null,
  });
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    actionType: null,
    plan: null,
    pendingPayload: null,
  });
  const [refreshKey, setRefreshKey] = useState(0);

  const refreshPlans = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedCalcPanels(Math.max(1, Number(calcPanels) || 1));
    }, 300);
    return () => clearTimeout(timer);
  }, [calcPanels]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchPlansList = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getPlans(
          {
            page: currentPage,
            limit: pageSize,
            search: debouncedSearch,
            status: statusFilter,
          },
          controller.signal
        );

        const rows = Array.isArray(res?.data) ? res.data.map(mapApiPlan) : [];
        setPlans(rows);
        if (res?.pagination) {
          setPagination({
            total: Number(res.pagination.total ?? rows.length),
            page: Number(res.pagination.page ?? currentPage),
            limit: Number(res.pagination.limit ?? pageSize),
            total_pages: Number(res.pagination.total_pages ?? 1),
          });
        } else {
          setPagination({
            total: rows.length,
            page: currentPage,
            limit: pageSize,
            total_pages: 1,
          });
        }

        if (rows.length > 0) {
          setCalcPlanId((prev) => {
            if (prev && rows.some((r) => String(r.rawId) === String(prev))) return prev;
            return String(rows[0].rawId);
          });
        } else {
          setCalcPlanId('');
        }
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        const msg = err.response?.data?.message || err.message || t('plans.loadFailed');
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchPlansList();
    return () => controller.abort();
  }, [currentPage, pageSize, debouncedSearch, statusFilter, refreshKey, t]);

  useEffect(() => {
    if (!calcPlanId) {
      return;
    }
    const controller = new AbortController();

    const runCalculation = async () => {
      setCalcLoading(true);
      setCalcError('');
      try {
        const res = await calculatePlanPrice(calcPlanId, debouncedCalcPanels, controller.signal);
        setCalcBreakdown(res?.data?.breakdown || null);
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        setCalcBreakdown(null);
        setCalcError(err.response?.data?.message || t('plans.calcError'));
      } finally {
        if (!controller.signal.aborted) {
          setCalcLoading(false);
        }
      }
    };

    runCalculation();
    return () => controller.abort();
  }, [calcPlanId, debouncedCalcPanels, refreshKey, t]);

  const selectedPlan = useMemo(
    () => plans.find((p) => p.rawId === selectedPlanId) || null,
    [plans, selectedPlanId]
  );

  const stats = useMemo(() => {
    const activePlans = plans.filter((p) => p.status === 'Active').length;
    const inactivePlans = plans.filter((p) => p.status === 'Inactive').length;
    const resPlan = plans.find((p) => p.category === 'Residential' && p.status === 'Active');
    const indPlan = plans.find((p) => p.category === 'Industrial' && p.status === 'Active');
    return {
      resRate: resPlan ? `₹${resPlan.ratePerPanel}` : '—',
      indRate: indPlan ? `₹${indPlan.ratePerPanel}` : '—',
      activePlans,
      inactivePlans,
    };
  }, [plans]);

  const executeSavePlan = async (apiPayload, editingRawId) => {
    setSubmitting(true);
    try {
      if (editingRawId) {
        const res = await updatePlan(editingRawId, apiPayload);
        toast.success(res?.message || t('plans.updatedSuccess'));
      } else {
        const res = await createPlan(apiPayload);
        toast.success(res?.message || t('plans.createdSuccess'));
        setCurrentPage(1);
      }
      setFormModalState({ isOpen: false, plan: null });
      refreshPlans();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('plans.saveFailed');
      toast.error(msg);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleSavePlan = async (apiPayload, editingRawId) => {
    if (editingRawId) {
      const existing = plans.find((p) => p.rawId === editingRawId);
      const activePricingChanged =
        existing &&
        existing.status === 'Active' &&
        (existing.ratePerPanel !== apiPayload.rate_per_panel ||
          existing.billingBasisRaw !== apiPayload.billing_basis ||
          existing.billingFrequencyRaw !== apiPayload.billing_frequency ||
          existing.taxPercent !== apiPayload.tax_percent ||
          existing.discountType !== apiPayload.discount_type ||
          existing.discountValue !== apiPayload.discount_value ||
          existing.minCharge !== apiPayload.min_charge);

      if (activePricingChanged) {
        setFormModalState({ isOpen: false, plan: null });
        setConfirmState({
          isOpen: true,
          actionType: 'pricingChange',
          plan: existing,
          pendingPayload: apiPayload,
        });
        return;
      }
    }
    await executeSavePlan(apiPayload, editingRawId);
  };

  const handleConfirmAction = async () => {
    const { actionType, plan, pendingPayload } = confirmState;
    if (!plan) return;

    setSubmitting(true);
    try {
      if (actionType === 'pricingChange' && pendingPayload) {
        const res = await updatePlan(plan.rawId, pendingPayload);
        toast.success(res?.message || t('plans.pricingUpdatedSuccess'));
      } else if (actionType === 'status') {
        const nextStatus = plan.status === 'Inactive' ? 'active' : 'inactive';
        const res = await updatePlanStatus(plan.rawId, nextStatus);
        toast.success(
          res?.message ||
          (nextStatus === 'active' ? t('plans.activatedSuccess') : t('plans.deactivatedSuccess'))
        );
      } else if (actionType === 'delete') {
        const res = await deletePlan(plan.rawId);
        toast.success(res?.message || t('plans.deletedSuccess'));
        if (selectedPlanId === plan.rawId) {
          setSelectedPlanId(null);
        }
      }
      refreshPlans();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('plans.actionFailed');
      toast.error(msg);
    } finally {
      setSubmitting(false);
      setConfirmState({
        isOpen: false,
        actionType: null,
        plan: null,
        pendingPayload: null
      });
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Plan ID',
      'Plan Name',
      'Code',
      'Category',
      'Rate Per Panel',
      'Billing Basis',
      'Billing Frequency',
      'Service Frequency',
      'Tax (%)',
      'Discount',
      'Status',
    ];
    const rows = plans.map((p) => [
      p.id,
      `"${p.name}"`,
      p.code,
      p.category,
      p.ratePerPanel,
      `"${p.billingBasis}"`,
      `"${p.billingFrequency}"`,
      `"${p.serviceFrequency}"`,
      p.taxPercent,
      `"${p.discountLabel}"`,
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
      header: t('plans.colPlanId'),
      className: 'font-semibold text-slate-700 whitespace-nowrap',
    },
    {
      key: 'name',
      header: t('plans.colPlanName'),
      render: (row) => (
        <div className="min-w-[190px] max-w-[260px]">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold text-slate-800">{row.name}</span>
          </div>
          <div className="text-[11px] text-slate-400 truncate">{row.code || '—'}</div>
        </div>
      ),
    },
    {
      key: 'category',
      header: t('plans.colCategory'),
      render: (row) => (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${row.category === 'Industrial'
            ? 'bg-violet-50 text-violet-700'
            : 'bg-sky-50 text-sky-700'
            }`}
        >
          {row.category === 'Industrial' ? t('common.industrial') : t('common.residential')}
        </span>
      ),
    },
    {
      key: 'ratePerPanel',
      header: t('plans.colRatePerPanel'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <span className="font-bold text-slate-900">₹{row.ratePerPanel}</span>
          {row.discountValue > 0 && row.discountType !== 'none' && (
            <span className="block text-[10.5px] text-emerald-700 font-medium">
              {row.discountLabel}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'billingBasis',
      header: t('plans.colBillingBasis'),
      render: (row) => (
        <div className="text-xs whitespace-nowrap">
          <span className="font-medium text-slate-700">{row.billingBasis}</span>
          <span className="block text-[11px] text-slate-400">{row.billingFrequency}</span>
        </div>
      ),
    },
    {
      key: 'serviceFrequency',
      header: t('plans.colServiceFrequency'),
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'status',
      header: t('plans.colStatus'),
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: t('common.actions'),
      align: 'center',
      render: (row) => (
        <ActionMenu
          label={`${t('common.actions')} - ${row.name}`}
          items={[
            {
              label: t('plans.viewPlan'),
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedPlanId(row.rawId),
            },
            {
              label: t('plans.editPlan'),
              icon: Edit3,
              tone: 'info',
              onClick: () => setFormModalState({ isOpen: true, plan: row }),
            },
            {
              label: row.status === 'Inactive' ? t('plans.activatePlan') : t('plans.deactivatePlan'),
              icon: row.status === 'Inactive' ? UserCheck : UserX,
              tone: row.status === 'Inactive' ? 'success' : 'warning',
              divider: true,
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'status',
                  plan: row,
                  pendingPayload: null,
                }),
            },
            {
              label: t('plans.deletePlan'),
              icon: Trash2,
              tone: 'danger',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'delete',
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
  const isDeleteConfirm = confirmState.actionType === 'delete';
  const isReactivate = confirmTarget?.status === 'Inactive';

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('plans.title')}
        subtitle={t('plans.subtitle')}
        actions={
          <button
            type="button"
            onClick={() =>
              setFormModalState({
                isOpen: true,
                plan: null,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('plans.addNewPlan')}</span>
          </button>
        }
      />

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs sm:text-sm text-rose-700"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title={t('plans.residentialRate')}
          value={stats.resRate}
          icon={Building2}
        />
        <StatCard
          title={t('plans.industrialRate')}
          value={stats.indRate}
          icon={Layers}
        />
        <StatCard
          title={t('plans.activePlans')}
          value={stats.activePlans}
          icon={ShieldCheck}
        />
        <StatCard
          title={t('plans.inactivePlans')}
          value={stats.inactivePlans}
          icon={PauseCircle}
        />
      </div>

      <Card
        title={t('plans.pricingPreviewTitle')}
        subtitle={
          calcBreakdown?.formula
            ? `${t('plans.formulaLabel')}: ${calcBreakdown.formula}`
            : t('plans.pricingPreviewSubtitle')
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-slate-600 mb-1">{t('plans.selectPlan')}</label>
            <select
              value={calcPlanId}
              disabled={plans.length === 0}
              onChange={(e) => setCalcPlanId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 disabled:bg-slate-50 focus:border-[#00397F] focus:outline-none"
            >
              {plans.length === 0 ? (
                <option value="">{t('plans.noPlansAvailable')}</option>
              ) : (
                plans.map((p) => (
                  <option key={p.rawId} value={p.rawId}>
                    {p.name} (₹{p.ratePerPanel}/{t('plans.panelUnit')} · {p.billingBasis})
                  </option>
                ))
              )}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">{t('plans.panelsLabel')}</label>
            <input
              type="number"
              min={1}
              value={calcPanels}
              onChange={(e) => setCalcPanels(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div className="md:col-span-6 rounded-xl bg-slate-50 border border-slate-200/70 p-2.5 text-xs min-h-[54px] flex items-center">
            {calcLoading ? (
              <Loader variant="inline" size="sm" text={t('plans.calculatingBreakdown')} />
            ) : calcError ? (
              <span className="text-red-600">{calcError}</span>
            ) : calcPlanId && calcBreakdown ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full">
                <div>
                  <span className="text-slate-400 block">{t('plans.base')}</span>
                  <span className="font-bold text-slate-800">
                    ₹{Number(calcBreakdown.base_amount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">{t('plans.discount')}</span>
                  <span className="font-bold text-emerald-700">
                    -₹{Number(calcBreakdown.discount_amount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">
                    {t('plans.tax')} ({calcBreakdown.tax_percent ?? 0}%)
                  </span>
                  <span className="font-bold text-slate-800">
                    +₹{Number(calcBreakdown.tax_amount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">{t('plans.totalPayable')}</span>
                  <span className="font-bold text-[#00397F]">
                    ₹{Number(calcBreakdown.total_payable || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            ) : (
              <span className="text-slate-400">{t('plans.selectPlanPrompt')}</span>
            )}
          </div>
        </div>
      </Card>

      <DataTable
        columns={columns}
        data={plans}
        loading={loading}
        loadingText={t('plans.loadingList')}
        minTableWidth="min-w-[960px]"
        emptyMessage={t('plans.emptyMessage')}
        onRowClick={(row) => setSelectedPlanId(row.rawId)}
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
                placeholder={t('plans.searchPlaceholder')}
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-wrap items-center gap-2">
              <select
                aria-label={t('plans.filterByStatus')}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">{t('plans.allStatus')}</option>
                <option value="Active">{t('common.active')}</option>
                <option value="Inactive">{t('common.inactive')}</option>
              </select>

              <button
                type="button"
                onClick={handleExportCsv}
                className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-[13px] font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#00397F]" />
                <span>{t('common.export')}</span>
              </button>
            </div>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: pagination.total,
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
          key={`${selectedPlan.rawId}-${refreshKey}`}
          plan={selectedPlan}
          onClose={() => setSelectedPlanId(null)}
          onEdit={(p) =>
            setFormModalState({
              isOpen: true,
              plan: p,
            })
          }
        />
      )}

      {formModalState.isOpen && (
        <AddPlan
          key={formModalState.plan?.rawId || 'new-plan'}
          isOpen={formModalState.isOpen}
          plan={formModalState.plan}
          submitting={submitting}
          onClose={() =>
            setFormModalState({
              isOpen: false,
              plan: null,
            })
          }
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
          variant={
            isDeleteConfirm
              ? 'danger'
              : isPricingConfirm
                ? 'warning'
                : isReactivate
                  ? 'success'
                  : 'warning'
          }
          title={
            isDeleteConfirm
              ? t('plans.confirmDeleteTitle')
              : isPricingConfirm
                ? t('plans.confirmPricingTitle')
                : isReactivate
                  ? t('plans.activatePlan')
                  : t('plans.deactivatePlan')
          }
          description={
            confirmTarget
              ? isDeleteConfirm
                ? `${t('plans.deleteDescPrefix')} "${confirmTarget.name}" (${confirmTarget.id})?`
                : isPricingConfirm
                  ? `${t('plans.pricingDescPrefix')} "${confirmTarget.name}" (₹${confirmTarget.ratePerPanel} → ₹${confirmState.pendingPayload?.rate_per_panel}/${t('plans.panelUnit')}). ${t('plans.pricingDescSuffix')}`
                  : isReactivate
                    ? `${t('plans.activate')} "${confirmTarget.name}" (${confirmTarget.id}) ${t('plans.activateDescSuffix')}`
                    : `${t('plans.deactivate')} "${confirmTarget.name}" (${confirmTarget.id}). ${t('plans.deactivateDescSuffix')}`
              : ''
          }
          confirmLabel={
            isDeleteConfirm
              ? t('plans.delete')
              : isPricingConfirm
                ? t('plans.confirmPricingUpdate')
                : isReactivate
                  ? t('plans.activate')
                  : t('plans.deactivate')
          }
        />
      )}
    </div>
  );
};

export default Plans;