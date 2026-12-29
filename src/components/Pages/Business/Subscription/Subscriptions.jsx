import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  Ban, CheckCircle2,
  CreditCard, Eye,
  Download, Trash2,
  RefreshCw, Search,
  ShieldAlert,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import {
  deleteSubscription,
  getSubscriptions,
  updateSubscriptionStatus,
} from '../../../Redux/Services/subscriptionServices';
import {
  mapApiSubscription,
  SUBSCRIPTION_STATUS_OPTIONS,
} from './subscriptionHelpers';
import UpdateSubscriptionStatusModal from './UpdateSubscriptionStatusModal';
import ViewSubscription from './ViewSubscription';
import { useTranslation } from '../../../../i18n/languageContextValue';

const Subscriptions = () => {
  const { t } = useTranslation();
  const [subscriptions, setSubscriptions] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    active: 0,
    pending_payment: 0,
    expired: 0,
    cancelled: 0,
    expiring_in_30_days: 0,
  });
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
  const [refreshKey, setRefreshKey] = useState(0);

  const [viewState, setViewState] = useState({
    subId: null,
    initialTab: 'contract',
  });
  const [statusModalState, setStatusModalState] = useState({
    isOpen: false,
    subscription: null,
    initialStatus: null,
  });
  const [deleteState, setDeleteState] = useState({
    isOpen: false,
    subscription: null,
  });

  const refreshSubscriptions = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchSubscriptionsList = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getSubscriptions(
          {
            page: currentPage,
            limit: pageSize,
            search: debouncedSearch,
            status: statusFilter,
          },
          controller.signal
        );

        const rows = Array.isArray(res?.data) ? res.data.map(mapApiSubscription) : [];
        setSubscriptions(rows);

        if (res?.summary) {
          setSummary({
            total: Number(res.summary.total ?? rows.length),
            active: Number(res.summary.active ?? 0),
            pending_payment: Number(res.summary.pending_payment ?? 0),
            expired: Number(res.summary.expired ?? 0),
            cancelled: Number(res.summary.cancelled ?? 0),
            expiring_in_30_days: Number(res.summary.expiring_in_30_days ?? 0),
          });
        }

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
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        const msg = err.response?.data?.message || err.message || t('subscriptions.loadFailed');
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSubscriptionsList();
    return () => controller.abort();
  }, [currentPage, pageSize, debouncedSearch, statusFilter, refreshKey, t]);

  const selectedSubscription = useMemo(
    () => subscriptions.find((s) => s.rawId === viewState.subId) || null,
    [subscriptions, viewState.subId]
  );

  const handleUpdateStatus = async (rawId, payload) => {
    setSubmitting(true);
    try {
      const res = await updateSubscriptionStatus(rawId, payload);
      toast.success(res?.message || t('subscriptions.statusUpdatedSuccess'));
      setStatusModalState({ isOpen: false, subscription: null, initialStatus: null });
      refreshSubscriptions();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('subscriptions.statusUpdateFailed');
      toast.error(msg);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    const sub = deleteState.subscription;
    if (!sub) return;

    setSubmitting(true);
    try {
      const res = await deleteSubscription(sub.rawId);
      toast.success(res?.message || t('subscriptions.deletedSuccess'));
      if (viewState.subId === sub.rawId) {
        setViewState({ subId: null, initialTab: 'contract' });
      }
      refreshSubscriptions();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('subscriptions.deleteFailed');
      toast.error(msg);
    } finally {
      setSubmitting(false);
      setDeleteState({ isOpen: false, subscription: null });
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Subscription Number',
      'Customer Name',
      'Property',
      'Installation',
      'Plan Name',
      'Panel Count',
      'Amount',
      'Payment Status',
      'Start Date',
      'End Date',
      'Status',
    ];
    const rows = subscriptions.map((s) => [
      s.id,
      `"${s.customerName}"`,
      `"${s.siteName}"`,
      s.installationId,
      `"${s.planName}"`,
      s.panels,
      s.pricing.totalAmount,
      s.paymentStatus,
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
      header: t('subscriptions.colSubscriptionId'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="font-bold text-slate-800">{row.id}</div>
          <div className="text-[11px] text-slate-400">
            {row.visitsCompleted}/{row.visitsTotal} {t('subscriptions.visitsShort')}
          </div>
        </div>
      ),
    },
    {
      key: 'customerName',
      header: t('subscriptions.colCustomerName'),
      render: (row) => (
        <div className="min-w-[140px]">
          <div className="font-medium text-slate-800">{row.customerName}</div>
          <div className="text-[11px] text-slate-400">
            {row.customerId}
            {row.customerMobile && row.customerMobile !== '—' ? ` · ${row.customerMobile}` : ''}
          </div>
        </div>
      ),
    },
    {
      key: 'siteName',
      header: t('subscriptions.colProperty'),
      render: (row) => (
        <div className="min-w-[160px] max-w-[210px]">
          <div className="text-xs font-medium text-slate-800 truncate">{row.siteName}</div>
          <div className="text-[11px] text-slate-400 truncate">{row.propertyAddress}</div>
        </div>
      ),
    },
    {
      key: 'installationId',
      header: t('subscriptions.colInstallation'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="text-xs font-semibold text-slate-700">{row.installationId}</div>
          <div className="text-[11px] text-slate-400">{row.capacityKw}</div>
        </div>
      ),
    },
    {
      key: 'planName',
      header: t('subscriptions.colPlanName'),
      render: (row) => (
        <div className="min-w-[160px]">
          <div className="text-xs font-medium text-slate-800">{row.planName}</div>
          <div className="text-[11px] text-slate-400">
            {row.panels} {t('subscriptions.panelsShort')} @ ₹{row.ratePerPanel}
          </div>
        </div>
      ),
    },
    {
      key: 'amount',
      header: t('subscriptions.colAmount'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="font-bold text-slate-900">
            ₹{Number(row.pricing.totalAmount || 0).toLocaleString('en-IN')}
          </div>
          <div className="text-[10.5px] text-slate-400">
            {row.paymentStatus} · {row.paymentMethod}
          </div>
        </div>
      ),
    },
    {
      key: 'startDate',
      header: t('subscriptions.colStartEndDate'),
      render: (row) => (
        <div className="text-xs whitespace-nowrap">
          <div className="text-slate-700">{row.startDate}</div>
          <div className="text-[11px] text-slate-400">{t('subscriptions.toLabel')} {row.endDate}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: t('subscriptions.colStatus'),
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: t('common.actions'),
      align: 'center',
      render: (row) => (
        <ActionMenu
          label={`${t('common.actions')} - ${row.id}`}
          menuWidthClass="min-w-[215px]"
          items={[
            {
              label: t('subscriptions.viewSubscription'),
              icon: Eye,
              tone: 'success',
              onClick: () =>
                setViewState({
                  subId: row.rawId,
                  initialTab: 'contract',
                }),
            },
            {
              label: t('subscriptions.updateStatusPayment'),
              icon: CreditCard,
              tone: 'info',
              onClick: () =>
                setStatusModalState({
                  isOpen: true,
                  subscription: row,
                  initialStatus: row.statusRaw === 'pending_payment' ? 'active' : row.statusRaw,
                }),
            },
            {
              label: t('subscriptions.deleteSubscription'),
              icon: Trash2,
              tone: 'danger',
              onClick: () =>
                setDeleteState({
                  isOpen: true,
                  subscription: row,
                }),
            },
          ]}
        />
      ),
    },
  ];

  const deleteTarget = deleteState.subscription;

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('subscriptions.title')}
        subtitle={t('subscriptions.subtitle')}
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
          title={t('subscriptions.activeSubscriptions')}
          value={summary.active}
          icon={CheckCircle2}
        />
        <StatCard
          title={t('subscriptions.pendingPayment')}
          value={summary.pending_payment}
          icon={ShieldAlert}
        />
        <StatCard
          title={t('subscriptions.expiringSoon')}
          value={summary.expiring_in_30_days}
          icon={RefreshCw}
        />
        <StatCard
          title={t('subscriptions.expiredCancelled')}
          value={summary.expired + summary.cancelled}
          icon={Ban}
        />
      </div>

      <DataTable
        columns={columns}
        data={subscriptions}
        loading={loading}
        loadingText={t('subscriptions.loadingList')}
        minTableWidth="min-w-[1180px]"
        emptyMessage={t('subscriptions.emptyMessage')}
        onRowClick={(row) =>
          setViewState({
            subId: row.rawId,
            initialTab: 'contract',
          })
        }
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
                placeholder={t('subscriptions.searchPlaceholder')}
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-wrap items-center gap-2">
              <select
                aria-label={t('subscriptions.filterByStatus')}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">{t('subscriptions.allStatuses')}</option>
                {SUBSCRIPTION_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {t(`subscriptions.statusOptions.${opt.value}`, opt.label)}
                  </option>
                ))}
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
          key={`${selectedSubscription.rawId}-${viewState.initialTab}-${refreshKey}`}
          subscription={selectedSubscription}
          initialTab={viewState.initialTab}
          onClose={() => setViewState({
            subId: null,
            initialTab: 'contract'
          })}
          onOpenStatusModal={(sub, initialStatus) =>
            setStatusModalState({
              isOpen: true,
              subscription: sub,
              initialStatus,
            })
          }
          onDelete={(sub) =>
            setDeleteState({
              isOpen: true,
              subscription: sub,
            })
          }
        />
      )}

      {statusModalState.isOpen && statusModalState.subscription && (
        <UpdateSubscriptionStatusModal
          key={`${statusModalState.subscription.rawId}-${statusModalState.initialStatus || 'default'}`}
          isOpen={statusModalState.isOpen}
          subscription={statusModalState.subscription}
          initialStatus={statusModalState.initialStatus}
          submitting={submitting}
          onClose={() =>
            setStatusModalState({
              isOpen: false,
              subscription: null,
              initialStatus: null,
            })
          }
          onSubmit={handleUpdateStatus}
        />
      )}

      {deleteState.isOpen && (
        <ConfirmModel
          isOpen={deleteState.isOpen}
          onClose={() => setDeleteState({
            isOpen: false,
            subscription: null
          })}
          onConfirm={handleConfirmDelete}
          variant="danger"
          title={t('subscriptions.confirmDeleteTitle')}
          description={
            deleteTarget
              ? `${t('subscriptions.deleteDescPrefix')} ${deleteTarget.id} (${deleteTarget.customerName})?`
              : ''
          }
          confirmLabel={t('subscriptions.delete')}
        />
      )}
    </div>
  );
};

export default Subscriptions;