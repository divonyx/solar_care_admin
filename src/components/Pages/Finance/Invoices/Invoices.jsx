import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  Clock, Download,
  Eye, IndianRupee,
  ReceiptIndianRupee,
  Search, TrendingUp,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import { getInvoices } from '../../../Redux/Services/invoiceServices';
import { getSettingsGroup } from '../../../Redux/Services/settingsServices';
import {
  formatCurrency,
  mapApiInvoice,
  PAYMENT_STATUS_OPTIONS,
} from './invoiceHelpers';
import { downloadInvoicePdf } from './invoicePdf';
import ViewInvoice from './ViewInvoice';
import { useTranslation } from '../../../../i18n/languageContextValue';

const DEFAULT_COMPANY = {
  company_name: 'Solar Care',
  company_address: 'Surat, Gujarat, India',
  gst_number: '',
};

const Invoices = () => {
  const { t } = useTranslation();
  const [invoices, setInvoices] = useState([]);
  const [companyInfo, setCompanyInfo] = useState(DEFAULT_COMPANY);
  const [summary, setSummary] = useState({
    total_records: 0,
    total_collected: 0,
    total_refunded: 0,
    net_revenue: 0,
    pending_reconciliation: 0,
    reconciled_count: 0,
  });
  const [loading, setLoading] = useState(true);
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

  const [viewState, setViewState] = useState({
    rawId: null,
    initialMode: 'invoice',
  });

  useEffect(() => {
    const controller = new AbortController();
    getSettingsGroup('invoices', controller.signal)
      .then((res) => {
        if (!controller.signal.aborted && res?.data) {
          setCompanyInfo({
            company_name: res.data.company_name || DEFAULT_COMPANY.company_name,
            company_address: res.data.company_address || DEFAULT_COMPANY.company_address,
            gst_number: res.data.gst_number || '',
            terms_note: res.data.terms_note || DEFAULT_COMPANY.terms_note,
          });
        }
      })
      .catch(() => { });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const controller = new AbortController();

    const loadInvoices = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getInvoices(
          {
            page: currentPage,
            limit: pageSize,
            search: debouncedSearch,
            status: statusFilter,
          },
          controller.signal
        );

        const rows = Array.isArray(res?.data) ? res.data.map(mapApiInvoice) : [];
        setInvoices(rows);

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
        const msg = err.response?.data?.message || err.message || t('invoices.loadFailed');
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadInvoices();
    return () => controller.abort();
  }, [currentPage, pageSize, debouncedSearch, statusFilter, t]);

  const selectedInvoice = useMemo(
    () => invoices.find((inv) => inv.rawId === viewState.rawId) || null,
    [invoices, viewState.rawId]
  );

  const handleDownloadPdf = (inv, docMode = 'invoice') => {
    try {
      downloadInvoicePdf(inv, companyInfo, docMode);
      toast.success(`${t('invoices.downloadedPrefix')} ${inv.invoiceNumber}${docMode === 'receipt' ? '-receipt' : ''}.pdf`);
    } catch (err) {
      toast.error(err?.message || t('invoices.pdfFailed'));
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Invoice Number',
      'Transaction ID',
      'Customer Name',
      'Subscription ID',
      'Plan Name',
      'Invoice Date',
      'Subtotal',
      'Discount',
      'Tax',
      'Total Amount',
      'Status',
    ];
    const rows = invoices.map((inv) => [
      inv.invoiceNumber,
      inv.paymentRef || '',
      `"${inv.customerName}"`,
      inv.subscriptionId,
      `"${inv.planName}"`,
      inv.invoiceDate,
      inv.subtotal,
      inv.discount,
      inv.tax,
      inv.totalAmount,
      inv.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solar-care-invoices.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'invoiceNumber',
      header: t('invoices.colInvoiceNumber'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="font-bold text-slate-800">{row.invoiceNumber}</div>
          <div className="text-[10.5px] font-mono text-slate-400">{row.paymentRef || '—'}</div>
        </div>
      ),
    },
    {
      key: 'customerName',
      header: t('invoices.colCustomerName'),
      render: (row) => (
        <div className="min-w-[140px]">
          <div className="font-medium text-slate-800">{row.customerName}</div>
          <div className="text-[11px] text-slate-400">{row.customerMobile}</div>
        </div>
      ),
    },
    {
      key: 'subscriptionId',
      header: t('invoices.colSubscription'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="text-xs font-semibold text-slate-700">{row.subscriptionId}</div>
          <div className="text-[11px] text-slate-400 truncate max-w-[160px]">{row.planName}</div>
        </div>
      ),
    },
    {
      key: 'invoiceDate',
      header: t('invoices.colInvoiceDate'),
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'subtotal',
      header: t('invoices.colSubtotal'),
      render: (row) => (
        <span className="text-xs font-medium text-slate-700 whitespace-nowrap">
          {formatCurrency(row.subtotal)}
        </span>
      ),
    },
    {
      key: 'tax',
      header: t('invoices.colTax'),
      render: (row) => (
        <span className="text-xs text-slate-600 whitespace-nowrap">
          {formatCurrency(row.tax)}
        </span>
      ),
    },
    {
      key: 'totalAmount',
      header: t('invoices.colTotalAmount'),
      render: (row) => (
        <span className="font-bold text-slate-900 whitespace-nowrap">
          {formatCurrency(row.totalAmount)}
        </span>
      ),
    },
    {
      key: 'status',
      header: t('invoices.colStatus'),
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
              label: t('invoices.viewInvoice'),
              icon: Eye,
              tone: 'success',
              onClick: () =>
                setViewState({
                  rawId: row.rawId,
                  initialMode: 'invoice',
                }),
            },
            {
              label: t('invoices.downloadPdf'),
              icon: Download,
              tone: 'info',
              divider: true,
              onClick: () => handleDownloadPdf(row),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('invoices.title')}
        subtitle={t('invoices.subtitle')}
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
                aria-selected="false"
                className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors text-slate-600 hover:text-slate-900 hover:bg-white/80"
              >
                {t('payments.tabPayments')}
              </Link>
              <Link
                to="/invoices"
                role="tab"
                aria-selected="true"
                className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors bg-[#00397F] text-white shadow-xs"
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
              <span>{t('invoices.exportCsv')}</span>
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

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title={t('invoices.totalInvoices')}
          value={summary.total_records}
          subtitle={`${summary.reconciled_count} ${t('invoices.reconciledSuffix')}`}
          icon={ReceiptIndianRupee}
        />
        <StatCard
          title={t('invoices.totalCollected')}
          value={formatCurrency(summary.total_collected)}
          icon={IndianRupee}
        />
        <StatCard
          title={t('invoices.netRevenue')}
          value={formatCurrency(summary.net_revenue)}
          subtitle={`${t('invoices.refundedLabel')} ${formatCurrency(summary.total_refunded)}`}
          icon={TrendingUp}
        />
        <StatCard
          title={t('invoices.pendingReconciliation')}
          value={summary.pending_reconciliation}
          icon={Clock}
        />
      </div>

      <DataTable
        columns={columns}
        data={invoices}
        loading={loading}
        loadingText={t('invoices.loadingList')}
        minTableWidth="min-w-[1060px]"
        emptyMessage={t('invoices.emptyMessage')}
        onRowClick={(row) =>
          setViewState({
            rawId: row.rawId,
            initialMode: 'invoice',
          })
        }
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
                placeholder={t('invoices.searchPlaceholder')}
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <select
              aria-label={t('invoices.filterByStatus')}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
            >
              <option value="all">{t('invoices.allStatuses')}</option>
              {PAYMENT_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {t(`subscriptions.paymentStatusOptions.${opt.value}`, opt.label)}
                </option>
              ))}
            </select>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: pagination.total,
          itemLabel: 'invoices',
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedInvoice && (
        <ViewInvoice
          key={`${selectedInvoice.rawId}-${viewState.initialMode}`}
          invoice={selectedInvoice}
          companyInfo={companyInfo}
          initialMode={viewState.initialMode}
          onClose={() =>
            setViewState({
              rawId: null,
              initialMode: 'invoice',
            })
          }
          onDownloadPdf={handleDownloadPdf}
        />
      )}
    </div>
  );
};

export default Invoices;