import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  History,
  IndianRupee,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import RefundAdjustmentModal from './RefundAdjustmentModal';
import ViewPayment from './ViewPayment';

const INITIAL_PAYMENTS = [
  {
    id: 'PAY-901',
    transactionId: 'TXN-88412',
    customerId: 'CUST-001',
    customerName: 'Priya Sharma',
    customerMobile: '+91 98765 43210',
    subscriptionId: 'SUB-1001',
    planName: 'Annual Residential Care',
    panels: 20,
    paymentDate: '2026-01-01',
    paymentMethod: 'UPI · Razorpay',
    baseAmount: 12000,
    discountAmount: 0,
    taxAmount: 2160,
    amount: 14160,
    refundedAmount: 0,
    gatewayRef: 'pay_Rzp88412AA',
    status: 'Successful',
    webhookVerified: true,
    reconciliationStatus: 'Reconciled',
    history: [
      { at: '01 Jan 2026 · 10:15 AM', actor: 'Gateway Webhook', note: 'payment.captured verified via Razorpay signature.' },
      { at: '02 Jan 2026 · 09:00 AM', actor: 'Settlement Sync', note: 'Bank settlement T+1 matched (Reconciled).' },
    ],
  },
  {
    id: 'PAY-902',
    transactionId: 'TXN-90221',
    customerId: 'CUST-008',
    customerName: 'Apex Textile Mills',
    customerMobile: '+91 97777 67676',
    subscriptionId: 'SUB-1064',
    planName: 'Annual Industrial Care',
    panels: 185,
    paymentDate: '2026-04-01',
    paymentMethod: 'NEFT · Offline Ref',
    baseAmount: 66600,
    discountAmount: 3330,
    taxAmount: 11389,
    amount: 74659,
    refundedAmount: 0,
    gatewayRef: 'UTR-HDFC9022188',
    status: 'Successful',
    webhookVerified: true,
    reconciliationStatus: 'Reconciled',
    history: [
      { at: '01 Apr 2026 · 02:40 PM', actor: 'Finance Admin', note: 'Verified bank UTR-HDFC9022188 offline receipt.' },
    ],
  },
  {
    id: 'PAY-903',
    transactionId: 'TXN-90518',
    customerId: 'CUST-004',
    customerName: 'Neha Mehta',
    customerMobile: '+91 90123 45678',
    subscriptionId: 'SUB-1051',
    planName: 'Annual Residential Care',
    panels: 12,
    paymentDate: '2026-12-17',
    paymentMethod: 'NetBanking · Razorpay',
    baseAmount: 7200,
    discountAmount: 0,
    taxAmount: 1296,
    amount: 8496,
    refundedAmount: 0,
    gatewayRef: 'ord_Rzp90518WAIT',
    status: 'Pending',
    webhookVerified: false,
    reconciliationStatus: 'Unreconciled',
    history: [
      { at: '17 Dec 2026 · 08:45 AM', actor: 'Checkout Session', note: 'Customer initiated bank redirect; awaiting webhook confirmation.' },
    ],
  },
  {
    id: 'PAY-904',
    transactionId: 'ERR-77210',
    customerId: 'CUST-009',
    customerName: 'Rahul Patel',
    customerMobile: '+91 98250 11223',
    subscriptionId: 'SUB-1068',
    planName: 'Annual Residential Care',
    panels: 15,
    paymentDate: '2026-12-16',
    paymentMethod: 'UPI · Razorpay',
    baseAmount: 9000,
    discountAmount: 0,
    taxAmount: 1620,
    amount: 10620,
    refundedAmount: 0,
    gatewayRef: 'pay_RzpERR77210',
    status: 'Failed',
    webhookVerified: true,
    reconciliationStatus: 'Unreconciled',
    history: [
      { at: '16 Dec 2026 · 06:14 PM', actor: 'Gateway Webhook', note: 'payment.failed — NPCI UPI bank timeout.' },
    ],
  },
  {
    id: 'PAY-905',
    transactionId: 'TXN-90450',
    customerId: 'CUST-007',
    customerName: 'Rohan Kulkarni',
    customerMobile: '+91 98989 89898',
    subscriptionId: 'SUB-1069',
    planName: 'Annual Residential Care',
    panels: 14,
    paymentDate: '2026-12-17',
    paymentMethod: 'Card · Razorpay',
    baseAmount: 8400,
    discountAmount: 0,
    taxAmount: 1512,
    amount: 9912,
    refundedAmount: 0,
    gatewayRef: 'pay_Rzp90450CARD',
    status: 'Successful',
    webhookVerified: true,
    reconciliationStatus: 'Reconciled',
    history: [
      { at: '17 Dec 2026 · 11:02 AM', actor: 'Gateway Webhook', note: 'Card payment captured & verified.' },
    ],
  },
  {
    id: 'PAY-906',
    transactionId: 'TXN-85120',
    customerId: 'CUST-006',
    customerName: 'Amit Shah',
    customerMobile: '+91 91717 71717',
    subscriptionId: 'SUB-0982',
    planName: 'Industrial Pilot (2025)',
    panels: 80,
    paymentDate: '2026-10-05',
    paymentMethod: 'NEFT · Bank Transfer',
    baseAmount: 28800,
    discountAmount: 0,
    taxAmount: 5184,
    amount: 33984,
    refundedAmount: 5664,
    gatewayRef: 'rfnd_Rzp85120PR',
    status: 'Refunded',
    webhookVerified: true,
    reconciliationStatus: 'Reconciled',
    history: [
      { at: '05 Oct 2026 · 04:00 PM', actor: 'Finance Admin', note: 'Processed prorated refund of ₹5,664 for unused 2 months.' },
    ],
  },
];


const Payments = () => {
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [methodFilter, setMethodFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [viewState, setViewState] = useState({ paymentId: null, initialTab: 'details' });
  const [adjustModal, setAdjustModal] = useState({ isOpen: false, mode: 'refund', payment: null });
  const [verifyTarget, setVerifyTarget] = useState(null);

  const selectedPayment = useMemo(
    () => payments.find((p) => p.id === viewState.paymentId) || null,
    [payments, viewState.paymentId]
  );

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return payments.filter((p) => {
      if (q) {
        const matches =
          p.id.toLowerCase().includes(q) ||
          p.transactionId.toLowerCase().includes(q) ||
          p.customerName.toLowerCase().includes(q) ||
          p.subscriptionId.toLowerCase().includes(q) ||
          p.gatewayRef.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (methodFilter !== 'All' && !p.paymentMethod.includes(methodFilter)) return false;
      return true;
    });
  }, [payments, searchQuery, statusFilter, methodFilter]);

  const paginatedPayments = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredPayments.slice(start, start + pageSize);
  }, [filteredPayments, currentPage, pageSize]);

  const stats = useMemo(() => {
    const successfulList = payments.filter((p) => p.status === 'Successful');
    const totalCollections = successfulList.reduce((sum, p) => sum + p.amount, 0);
    const successfulCount = successfulList.length;
    const pendingCount = payments.filter((p) => p.status === 'Pending').length;
    const failedCount = payments.filter((p) => p.status === 'Failed').length;
    const refundedTotal = payments.reduce((sum, p) => sum + (p.refundedAmount || 0), 0);
    return { totalCollections, successfulCount, pendingCount, failedCount, refundedTotal };
  }, [payments]);

  const handleVerifyConfirm = (reason) => {
    if (!verifyTarget) return;
    setPayments((prev) =>
      prev.map((p) =>
        p.id === verifyTarget.id
          ? {
            ...p,
            status: 'Successful',
            webhookVerified: true,
            reconciliationStatus: 'Reconciled',
            history: [
              {
                at: '17 Dec 2026 · Now',
                actor: 'Gateway Webhook Sync',
                note: reason
                  ? `Verified via gateway webhook: ${reason}`
                  : `Verified payment capture (${p.gatewayRef}).`,
              },
              ...p.history,
            ],
          }
          : p
      )
    );
    setVerifyTarget(null);
  };

  const handleRefundOrAdjustment = (paymentId, payload) => {
    setPayments((prev) =>
      prev.map((p) => {
        if (p.id !== paymentId) return p;
        if (payload.mode === 'refund') {
          const nextRefunded = (p.refundedAmount || 0) + payload.amount;
          const isFullRefund = nextRefunded >= p.amount;
          return {
            ...p,
            refundedAmount: nextRefunded,
            status: isFullRefund ? 'Refunded' : 'Partially Refunded',
            history: [
              {
                at: '17 Dec 2026 · Now',
                actor: 'Finance Admin',
                note: `Processed ${isFullRefund ? 'full' : 'partial'} refund of ₹${payload.amount.toLocaleString('en-IN')} (Total refunded: ₹${nextRefunded.toLocaleString('en-IN')}) — ${payload.reason}${payload.gatewayNote ? ` · Ref: ${payload.gatewayNote}` : ''
                  }`,
              },
              ...p.history,
            ],
          };
        }
        return {
          ...p,
          originalAmount: p.originalAmount ?? p.amount,
          amount: payload.amount,
          reconciliationStatus: 'Reconciled',
          history: [
            {
              at: '17 Dec 2026 · Now',
              actor: 'Finance Admin',
              note: `Recorded adjustment (Original: ₹${(p.originalAmount ?? p.amount).toLocaleString('en-IN')} → Adjusted: ₹${payload.amount.toLocaleString('en-IN')}): ${payload.reason}`,
            },
            ...p.history,
          ],
        };
      })
    );
  };

  const handleExportCsv = () => {
    const headers = [
      'Payment ID',
      'Transaction ID',
      'Customer Name',
      'Subscription ID',
      'Payment Date',
      'Payment Method',
      'Amount',
      'Gateway Reference',
      'Status',
    ];
    const rows = filteredPayments.map((p) => [
      p.id,
      p.transactionId,
      `"${p.customerName}"`,
      p.subscriptionId,
      p.paymentDate,
      `"${p.paymentMethod}"`,
      p.amount,
      p.gatewayRef,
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
      key: 'id',
      header: 'Payment ID',
      className: 'font-bold text-slate-800 whitespace-nowrap',
    },
    {
      key: 'transactionId',
      header: 'Transaction ID',
      className: 'text-xs font-semibold text-slate-700 whitespace-nowrap',
    },
    {
      key: 'customerName',
      header: 'Customer Name',
      className: 'font-medium text-slate-800 whitespace-nowrap',
    },
    {
      key: 'subscriptionId',
      header: 'Subscription ID',
      className: 'text-xs font-semibold text-slate-700 whitespace-nowrap',
    },
    {
      key: 'paymentDate',
      header: 'Payment Date',
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'paymentMethod',
      header: 'Payment Method',
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (row) => (
        <span className="font-bold text-slate-900 whitespace-nowrap">
          ₹{row.amount.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'gatewayRef',
      header: 'Gateway Reference',
      className: 'text-xs font-mono text-slate-500 whitespace-nowrap',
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
          menuWidthClass="min-w-[200px]"
          items={[
            {
              label: 'View Payment',
              icon: Eye,
              tone: 'success',
              onClick: () => setViewState({
                paymentId: row.id,
                initialTab: 'details'
              }),
            },
            {
              label: 'View Payment History',
              icon: History,
              onClick: () => setViewState({
                paymentId: row.id,
                initialTab: 'history'
              }),
            },
            {
              label: 'Verify Gateway Status',
              icon: ShieldCheck,
              tone: 'success',
              hidden: row.status !== 'Pending',
              onClick: () => setVerifyTarget(row),
            },
            {
              label: 'Record Adjustment',
              icon: SlidersHorizontal,
              tone: 'info',
              onClick: () => setAdjustModal({
                isOpen: true,
                mode: 'adjustment',
                payment: row
              }),
            },
            {
              label: 'Process Refund',
              icon: RotateCcw,
              tone: 'danger',
              divider: true,
              hidden: row.status !== 'Successful' && row.status !== 'Partially Refunded',
              onClick: () => setAdjustModal({
                isOpen: true,
                mode: 'refund',
                payment: row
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
        title="Payment Management"
        subtitle="Subscription payment ledger, gateway webhook verification, reconciliations & refunds"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Switch between Payments and Invoices"
              className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1 gap-1"
            >
              <Link
                to="/payments"
                role="tab"
                aria-selected="true"
                className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors bg-[#00397F] text-white shadow-xs"
              >
                Payments
              </Link>
              <Link
                to="/invoices"
                role="tab"
                aria-selected="false"
                className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors text-slate-600 hover:text-slate-900 hover:bg-white/80"
              >
                Invoices
              </Link>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#00397F]" />
              <span>Export</span>
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3.5">
        <StatCard
          variant="compact"
          title="Total Collections"
          value={`₹${stats.totalCollections.toLocaleString('en-IN')}`}
          icon={IndianRupee}
          color="emerald"
        />
        <StatCard
          variant="compact"
          title="Successful Payments"
          value={stats.successfulCount}
          subtitle="Settled transactions"
          icon={CheckCircle2}
          color="sky"
        />
        <StatCard
          variant="compact"
          title="Pending Payments"
          value={stats.pendingCount}
          subtitle="Awaiting webhook"
          icon={Clock}
          color="amber"
        />
        <StatCard
          variant="compact"
          title="Failed Payments"
          value={stats.failedCount}
          subtitle="Review & retry"
          icon={AlertTriangle}
          color="rose"
        />
        <StatCard
          variant="compact"
          title="Refunded Amount"
          value={`₹${stats.refundedTotal.toLocaleString('en-IN')}`}
          subtitle="Audit-logged refunds"
          icon={RotateCcw}
          color="violet"
          className="col-span-2 sm:col-span-1"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: 'All', label: `All Transactions (${payments.length})` },
          { key: 'Pending', label: `Review Pending (${stats.pendingCount})` },
          { key: 'Failed', label: `Review Failed (${stats.failedCount})` },
          { key: 'Refunded', label: 'Refunded' },
          { key: 'Partially Refunded', label: 'Partially Refunded' },
        ].map((pill) => (
          <button
            key={pill.key}
            type="button"
            onClick={() => {
              setStatusFilter(pill.key);
              setCurrentPage(1);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${statusFilter === pill.key
              ? 'bg-[#00397F] text-white border-[#00397F]'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={paginatedPayments}
        minTableWidth="min-w-[1180px]"
        emptyMessage="No payment records match your search or filter."
        onRowClick={(row) => setViewState({
          paymentId: row.id,
          initialTab: 'details'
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
                placeholder="Search by payment ID, transaction ID, customer, subscription or gateway ref..."
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 lg:flex items-center gap-2">
              <select
                aria-label="Filter by payment method"
                value={methodFilter}
                onChange={(e) => {
                  setMethodFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Methods</option>
                <option value="UPI">UPI</option>
                <option value="NEFT">NEFT / Bank</option>
                <option value="Card">Card</option>
                <option value="NetBanking">NetBanking</option>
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
                <option value="All">All Statuses</option>
                <option value="Successful">Successful</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
                <option value="Partially Refunded">Partially Refunded</option>
                <option value="Refunded">Refunded</option>
              </select>
            </div>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: filteredPayments.length,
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
          key={`${selectedPayment.id}-${viewState.initialTab}`}
          payment={selectedPayment}
          initialTab={viewState.initialTab}
          onClose={() => setViewState({
            paymentId: null,
            initialTab: 'details'
          })}
          onVerifyWebhook={(p) => setVerifyTarget(p)}
          onOpenModal={(mode, p) => setAdjustModal({
            isOpen: true,
            mode,
            payment: p
          })}
        />
      )}

      {adjustModal.isOpen && (
        <RefundAdjustmentModal
          key={`${adjustModal.payment?.id}-${adjustModal.mode}`}
          isOpen={adjustModal.isOpen}
          mode={adjustModal.mode}
          payment={adjustModal.payment}
          onClose={() => setAdjustModal({
            isOpen: false,
            mode: 'refund',
            payment: null
          })}
          onSubmit={handleRefundOrAdjustment}
        />
      )}

      {verifyTarget && (
        <ConfirmModel
          isOpen={Boolean(verifyTarget)}
          onClose={() => setVerifyTarget(null)}
          onConfirm={handleVerifyConfirm}
          variant="success"
          title="Verify Gateway Payment Status"
          description={`Confirm backend gateway webhook verification for ${verifyTarget.id} (${verifyTarget.transactionId} · ${verifyTarget.gatewayRef}) before marking as Successful.`}
          confirmLabel="Confirm Webhook Verified"
          showReasonInput
          reasonLabel="Webhook / Settlement Reference (Optional)"
          reasonPlaceholder="e.g. Razorpay webhook event payment.captured verified"
        />
      )}
    </div>
  );
};

export default Payments;