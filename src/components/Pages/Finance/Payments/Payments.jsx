import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  CheckCircle2,
  Clock, Download,
  Eye, IndianRupee,
  RotateCcw, Search,
  ShieldCheck, TrendingUp,
  SlidersHorizontal,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import {
  getPayments,
  reconcilePayment,
  refundPayment,
} from '../../../Redux/Services/paymentServices';
import {
  formatCurrency,
  mapApiPayment,
  PAYMENT_STATUS_OPTIONS,
} from './paymentHelpers';
import ReconcilePaymentModal from './ReconcilePaymentModal';
import RefundAdjustmentModal from './RefundAdjustmentModal';
import ViewPayment from './ViewPayment';
import { useTranslation } from '../../../../i18n/languageContextValue';

const Payments = () => {
  const { t } = useTranslation();
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState({
    total_records: 0,
    total_collected: 0,
    total_refunded: 0,
    net_revenue: 0,
    pending_reconciliation: 0,
    reconciled_count: 0,
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
    total_pages: 1,
  });
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedRawId, setSelectedRawId] = useState(null);
  const [reconcileTarget, setReconcileTarget] = useState(null);
  const [adjustModal, setAdjustModal] = useState({
    isOpen: false,
    mode: 'refund',
    payment: null,
  });

  const refreshPayments = useCallback(() => {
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

    const loadPayments = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getPayments(
          {
            page: currentPage,
            limit: pageSize,
            status: statusFilter,
            search: debouncedSearch,
          },
          controller.signal
        );

        const rows = Array.isArray(res?.data) ? res.data.map(mapApiPayment) : [];
        setPayments(rows);

        if (res?.summary) {
          setSummary({
            total_records: Number(res.summary.total_records ?? rows.length),
            total_collected: Number(res.summary.total_collected ?? 0),
            total_refunded: Number(res.summary.total_refunded ?? 0),
            net_revenue: Number(res.summary.net_revenue ?? 0),
            pending_reconciliation: Number(res.summary.pending_reconciliation ?? 0),
            reconciled_count: Number(res.summary.reconciled_count ?? 0),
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
        const msg = err.response?.data?.message || err.message || t('payments.loadFailed');
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadPayments();
    return () => controller.abort();
  }, [currentPage, pageSize, statusFilter, debouncedSearch, refreshKey, t]);

  const selectedPayment = useMemo(
    () => payments.find((p) => p.rawId === selectedRawId) || null,
    [payments, selectedRawId]
  );

  const handleReconcileSubmit = async (rawId, payload) => {
    setSubmitting(true);
    try {
      const res = await reconcilePayment(rawId, payload);
      toast.success(res?.message || t('payments.reconcileSuccess'));
      setReconcileTarget(null);
      refreshPayments();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('payments.reconcileFailed');
      toast.error(msg);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefundSubmit = async (rawId, payload) => {
    setSubmitting(true);
    try {
      const res = await refundPayment(rawId, payload);
      toast.success(res?.message || t('payments.refundSuccess'));
      setAdjustModal({ isOpen: false, mode: 'refund', payment: null });
      refreshPayments();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('payments.refundFailed');
      toast.error(msg);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Invoice Number',
      'Transaction ID',
      'Type',
      'Customer Name',
      'Subscription ID',
      'Payment Date',
      'Payment Method',
      'Amount',
      'Reconciliation',
      'Status',
    ];
    const rows = payments.map((p) => [
      p.invoiceNumber,
      p.transactionId,
      p.paymentType,
      `"${p.customerName}"`,
      p.subscriptionId,
      p.paymentDate,
      `"${p.paymentMethod}"`,
      p.amount,
      p.reconciliationStatus,
      p.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solar-care-payment-ledger.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'invoiceNumber',
      header: t('payments.colInvoiceNo'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="font-bold text-slate-800">{row.invoiceNumber}</div>
          <div className="text-[10.5px] text-slate-400">{row.paymentType}</div>
        </div>
      ),
    },
    {
      key: 'transactionId',
      header: t('payments.colTransactionId'),
      className: 'text-xs font-mono font-semibold text-slate-700 whitespace-nowrap',
    },
    {
      key: 'customerName',
      header: t('payments.colCustomer'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="font-medium text-slate-800">{row.customerName}</div>
          <div className="text-[11px] text-slate-400">{row.customerMobile}</div>
        </div>
      ),
    },
    {
      key: 'subscriptionId',
      header: t('payments.colSubscription'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="text-xs font-semibold text-slate-700">{row.subscriptionId}</div>
          <div className="text-[11px] text-slate-400 truncate max-w-[160px]">{row.planName}</div>
        </div>
      ),
    },
    {
      key: 'paymentDate',
      header: t('payments.colPaymentDate'),
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'paymentMethod',
      header: t('payments.colMethod'),
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'amount',
      header: t('payments.colAmount'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <span className="font-bold text-slate-900">{formatCurrency(row.amount)}</span>
          <span className="block text-[10.5px] text-slate-400">
            {t('payments.taxLabel')} {formatCurrency(row.taxAmount)}
          </span>
        </div>
      ),
    },
    {
      key: 'reconciliationStatus',
      header: t('payments.colReconciliation'),
      render: (row) => <StatusBadge status={row.reconciliationStatus} />,
    },
    {
      key: 'status',
      header: t('payments.colStatus'),
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: t('common.actions'),
      align: 'center',
      render: (row) => (
        <ActionMenu
          label={`${t('common.actions')} - ${row.invoiceNumber}`}
          menuWidthClass="min-w-[205px]"
          items={[
            {
              label: t('payments.viewPayment'),
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedRawId(row.rawId),
            },
            {
              label:
                row.reconciliationStatusRaw === 'reconciled'
                  ? t('payments.updateReconciliation')
                  : t('payments.reconcilePayment'),
              icon: ShieldCheck,
              tone: 'success',
              divider: true,
              onClick: () => setReconcileTarget(row),
            },
            {
              label: t('payments.recordAdjustment'),
              icon: SlidersHorizontal,
              tone: 'info',
              onClick: () =>
                setAdjustModal({
                  isOpen: true,
                  mode: 'adjustment',
                  payment: row,
                }),
            },
            {
              label: t('payments.processRefund'),
              icon: RotateCcw,
              tone: 'danger',
              hidden: row.statusRaw !== 'paid' || row.paymentTypeRaw !== 'payment',
              onClick: () =>
                setAdjustModal({
                  isOpen: true,
                  mode: 'refund',
                  payment: row,
                }),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('payments.title')}
        subtitle={t('payments.subtitle')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label={t('payments.switchAria')}
              className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1 gap-1"
            >
              <Link
                to="/payments"
                role="tab"
                aria-selected="true"
                className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors bg-[#00397F] text-white shadow-xs"
              >
                {t('payments.tabPayments')}
              </Link>
              <Link
                to="/invoices"
                role="tab"
                aria-selected="false"
                className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors text-slate-600 hover:text-slate-900 hover:bg-white/80"
              >
                {t('payments.tabInvoices')}
              </Link>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#00397F]" />
              <span>{t('common.export')}</span>
            </button>
          </div>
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

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3.5">
        <StatCard
          variant="compact"
          title={t('payments.totalCollected')}
          value={formatCurrency(summary.total_collected)}
          subtitle={`${summary.total_records} ${t('payments.recordsSuffix')}`}
          icon={IndianRupee}
          color="emerald"
        />
        <StatCard
          variant="compact"
          title={t('payments.netRevenue')}
          value={formatCurrency(summary.net_revenue)}
          subtitle={t('payments.afterRefunds')}
          icon={TrendingUp}
          color="sky"
        />
        <StatCard
          variant="compact"
          title={t('payments.totalRefunded')}
          value={formatCurrency(summary.total_refunded)}
          subtitle={t('payments.processedRefunds')}
          icon={RotateCcw}
          color="violet"
        />
        <StatCard
          variant="compact"
          title={t('payments.pendingReconciliation')}
          value={summary.pending_reconciliation}
          subtitle={t('payments.needsVerification')}
          icon={Clock}
          color="amber"
        />
        <StatCard
          variant="compact"
          title={t('payments.reconciled')}
          value={summary.reconciled_count}
          subtitle={t('payments.verifiedSettlements')}
          icon={CheckCircle2}
          color="emerald"
          className="col-span-2 sm:col-span-1"
        />
      </div>

      <DataTable
        columns={columns}
        data={payments}
        loading={loading}
        loadingText={t('payments.loadingList')}
        minTableWidth="min-w-[1180px]"
        emptyMessage={t('payments.emptyMessage')}
        onRowClick={(row) => setSelectedRawId(row.rawId)}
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
                placeholder={t('payments.searchPlaceholder')}
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex items-center gap-2">
              <select
                aria-label={t('payments.filterByStatus')}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="all">{t('payments.allStatuses')}</option>
                {PAYMENT_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {t(`subscriptions.paymentStatusOptions.${opt.value}`, opt.label)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: pagination.total,
          itemLabel: 'payments',
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedPayment && (
        <ViewPayment
          key={`${selectedPayment.rawId}-${refreshKey}`}
          payment={selectedPayment}
          onClose={() => setSelectedRawId(null)}
          onReconcile={(p) => setReconcileTarget(p)}
          onOpenModal={(mode, p) =>
            setAdjustModal({
              isOpen: true,
              mode,
              payment: p,
            })
          }
        />
      )}

      {reconcileTarget && (
        <ReconcilePaymentModal
          key={reconcileTarget.rawId}
          isOpen={Boolean(reconcileTarget)}
          payment={reconcileTarget}
          submitting={submitting}
          onClose={() => setReconcileTarget(null)}
          onSubmit={handleReconcileSubmit}
        />
      )}

      {adjustModal.isOpen && (
        <RefundAdjustmentModal
          key={`${adjustModal.payment?.rawId}-${adjustModal.mode}`}
          isOpen={adjustModal.isOpen}
          mode={adjustModal.mode}
          payment={adjustModal.payment}
          submitting={submitting}
          onClose={() =>
            setAdjustModal({
              isOpen: false,
              mode: 'refund',
              payment: null,
            })
          }
          onSubmit={handleRefundSubmit}
        />
      )}
    </div>
  );
};

export default Payments;