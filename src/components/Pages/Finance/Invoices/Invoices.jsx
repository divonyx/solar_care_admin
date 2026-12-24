import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  IndianRupee,
  ReceiptIndianRupee,
  Search,
  Send,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import ViewInvoice from './ViewInvoice';

const INITIAL_INVOICES = [
  {
    invoiceNumber: 'INV-2026-0101',
    customerName: 'Priya Sharma',
    customerMobile: '+91 98765 43210',
    customerEmail: 'priya@email.com',
    billingAddress: '12 Green Villa Society, Adajan, Surat, Gujarat 395009',
    subscriptionId: 'SUB-1001',
    propertyName: 'Green Villa Bungalow #12',
    category: 'Residential',
    planName: 'Annual Residential Care',
    contractPeriod: '01 Jan 2026 – 31 Dec 2026',
    panelCount: 20,
    ratePerPanel: 50,
    invoiceDate: '2026-01-01',
    subtotal: 12000,
    discount: 0,
    tax: 2160,
    totalAmount: 14160,
    paymentRef: 'TXN-88412',
    paymentMethod: 'UPI · Razorpay',
    status: 'Paid',
  },
  {
    invoiceNumber: 'INV-2026-0312',
    customerName: 'Apex Textile Mills',
    customerMobile: '+91 97777 67676',
    customerEmail: 'ops@apextextiles.in',
    billingAddress: 'Plot 44, Road No 4, Sachin GIDC, Surat, Gujarat 394230',
    subscriptionId: 'SUB-1064',
    propertyName: 'Apex Textile Plot 44, Unit B',
    category: 'Industrial',
    planName: 'Annual Industrial Care',
    contractPeriod: '01 Apr 2026 – 31 Mar 2027',
    panelCount: 185,
    ratePerPanel: 30,
    invoiceDate: '2026-04-01',
    subtotal: 66600,
    discount: 3330,
    tax: 11389,
    totalAmount: 74659,
    paymentRef: 'TXN-90221',
    paymentMethod: 'NEFT · Offline Ref',
    status: 'Paid',
  },
  {
    invoiceNumber: 'INV-2026-0944',
    customerName: 'Rohan Kulkarni',
    customerMobile: '+91 98989 89898',
    customerEmail: 'rohan.k@email.com',
    billingAddress: '14 Palm Avenue, Vesu, Surat, Gujarat 395007',
    subscriptionId: 'SUB-1069',
    propertyName: 'Kulkarni Villa',
    category: 'Residential',
    planName: 'Annual Residential Care',
    contractPeriod: '17 Dec 2026 – 16 Dec 2027',
    panelCount: 14,
    ratePerPanel: 50,
    invoiceDate: '2026-12-17',
    subtotal: 8400,
    discount: 0,
    tax: 1512,
    totalAmount: 9912,
    paymentRef: 'TXN-90450',
    paymentMethod: 'Card · Razorpay',
    status: 'Paid',
  },
  {
    invoiceNumber: 'INV-2026-0945',
    customerName: 'Neha Mehta',
    customerMobile: '+91 90123 45678',
    customerEmail: 'neha@email.com',
    billingAddress: '4B Sunview Enclave, Satellite, Ahmedabad, Gujarat 380015',
    subscriptionId: 'SUB-1051',
    propertyName: 'Sunview Bungalows 4B',
    category: 'Residential',
    planName: 'Annual Residential Care',
    contractPeriod: '10 Dec 2026 – 09 Dec 2027',
    panelCount: 12,
    ratePerPanel: 50,
    invoiceDate: '2026-12-17',
    subtotal: 7200,
    discount: 0,
    tax: 1296,
    totalAmount: 8496,
    paymentRef: '',
    paymentMethod: 'Awaiting Gateway Confirmation',
    status: 'Pending',
  },
  {
    invoiceNumber: 'INV-2026-0218',
    customerName: 'Sanjay Kumar',
    customerMobile: '+91 90909 90909',
    customerEmail: 'sanjay@email.com',
    billingAddress: 'Flat 602, Shantiniketan, Piplod, Surat, Gujarat 395007',
    subscriptionId: 'SUB-1055',
    propertyName: 'Shantiniketan Apt Terrace',
    category: 'Residential',
    planName: 'Annual Residential Care',
    contractPeriod: '05 Mar 2026 – 04 Mar 2027',
    panelCount: 10,
    ratePerPanel: 50,
    invoiceDate: '2026-03-05',
    subtotal: 6000,
    discount: 0,
    tax: 1080,
    totalAmount: 7080,
    paymentRef: 'TXN-89941',
    paymentMethod: 'UPI · Razorpay',
    status: 'Paid',
  },
];


const Invoices = () => {
  const [invoices] = useState(INITIAL_INVOICES);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [viewState, setViewState] = useState({
    invoiceNo: null,
    initialMode: 'invoice'
  });
  const [sendTarget, setSendTarget] = useState(null);
  const [bannerMessage, setBannerMessage] = useState('');

  const selectedInvoice = useMemo(
    () => invoices.find((inv) => inv.invoiceNumber === viewState.invoiceNo) || null,
    [invoices, viewState.invoiceNo]
  );

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (q) {
        const matches =
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.customerName.toLowerCase().includes(q) ||
          inv.subscriptionId.toLowerCase().includes(q) ||
          inv.propertyName.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (statusFilter !== 'All' && inv.status !== statusFilter) return false;
      return true;
    });
  }, [invoices, searchQuery, statusFilter]);

  const paginatedInvoices = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredInvoices.slice(start, start + pageSize);
  }, [filteredInvoices, currentPage, pageSize]);

  const stats = useMemo(() => {
    const total = invoices.length;
    const paid = invoices.filter((inv) => inv.status === 'Paid').length;
    const pending = invoices.filter((inv) => inv.status === 'Pending').length;
    const totalBilled = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    return { total, paid, pending, totalBilled };
  }, [invoices]);

  const handleDownloadPdf = (inv) => {
    const cgst = Math.round(inv.tax / 2);
    const sgst = inv.tax - cgst;
    const printableHtml = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${inv.invoiceNumber}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #1e293b; padding: 32px; max-width: 760px; margin: 0 auto; }
    .row { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { border: 1px solid #e2e8f0; padding: 10px 12px; font-size: 13px; }
    th { background: #f8fafc; text-align: left; }
    .totals { max-width: 280px; margin-left: auto; font-size: 13px; }
    .totals div { display: flex; justify-content: space-between; padding: 4px 0; }
    .grand { font-weight: bold; font-size: 15px; border-top: 1px solid #cbd5e1; padding-top: 8px; margin-top: 4px; color: #00397F; }
    @media print { button { display: none; } }
  </style>
</head>
<body>
  <div class="row">
    <div>
      <h2 style="margin:0;color:#00397F;">Solar Care Services Pvt. Ltd.</h2>
      <p style="margin:4px 0;font-size:12px;color:#64748b;">304 Green Energy Plaza, Adajan, Surat, Gujarat 395009</p>
      <p style="margin:0;font-size:12px;color:#64748b;">GSTIN: 24AABCS8421K1Z9 · billing@solarcare.in</p>
    </div>
    <div style="text-align:right;">
      <strong style="font-size:14px;">TAX INVOICE</strong>
      <p style="margin:4px 0;font-size:13px;">${inv.invoiceNumber}</p>
      <p style="margin:0;font-size:12px;color:#64748b;">Date: ${inv.invoiceDate}</p>
    </div>
  </div>
  <p style="font-size:13px;"><strong>Billed To:</strong> ${inv.customerName} (${inv.customerMobile})<br/>${inv.billingAddress}<br/><strong>Subscription:</strong> ${inv.subscriptionId} · ${inv.propertyName}</p>
  <table>
    <thead><tr><th>Service Plan & Period</th><th>Panels</th><th>Rate/Panel</th><th>Subtotal</th></tr></thead>
    <tbody><tr><td>${inv.planName}<br/><small>${inv.contractPeriod}</small></td><td>${inv.panelCount}</td><td>₹${inv.ratePerPanel}/mo</td><td>₹${inv.subtotal.toLocaleString('en-IN')}</td></tr></tbody>
  </table>
  <div class="totals">
    <div><span>Subtotal</span><span>₹${inv.subtotal.toLocaleString('en-IN')}</span></div>
    <div><span>Discount</span><span>-₹${inv.discount.toLocaleString('en-IN')}</span></div>
    <div><span>CGST (9%)</span><span>+₹${cgst.toLocaleString('en-IN')}</span></div>
    <div><span>SGST (9%)</span><span>+₹${sgst.toLocaleString('en-IN')}</span></div>
    <div class="grand"><span>Grand Total</span><span>₹${inv.totalAmount.toLocaleString('en-IN')}</span></div>
  </div>
  <p style="font-size:12px;color:#64748b;margin-top:24px;">Status: <strong>${inv.status}</strong> · Method: ${inv.paymentMethod} · Ref: ${inv.paymentRef || 'Pending'}</p>
  <button onclick="window.print()" style="margin-top:16px;padding:8px 16px;background:#00397F;color:#fff;border:none;border-radius:6px;cursor:pointer;">Print / Save as PDF</button>
</body>
</html>`;
    const printWin = window.open('', '_blank', 'width=840,height=720');
    if (printWin) {
      printWin.document.write(printableHtml);
      printWin.document.close();
      setBannerMessage(`Opened printable Tax Invoice ${inv.invoiceNumber}. Use "Print / Save as PDF" to save a valid PDF.`);
    } else {
      const blob = new Blob([printableHtml], { type: 'text/html;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${inv.invoiceNumber}.html`;
      link.click();
      URL.revokeObjectURL(url);
      setBannerMessage(`Downloaded printable invoice ${inv.invoiceNumber}.html (open and Save as PDF).`);
    }
  };

  const handleSendConfirm = () => {
    if (!sendTarget) return;
    setBannerMessage(
      `Sent invoice ${sendTarget.invoiceNumber} to ${sendTarget.customerName} (${sendTarget.customerEmail}).`
    );
    setSendTarget(null);
  };

  const handleExportCsv = () => {
    const headers = [
      'Invoice Number',
      'Customer Name',
      'Subscription ID',
      'Invoice Date',
      'Subtotal',
      'Tax',
      'Total Amount',
      'Status',
    ];
    const rows = filteredInvoices.map((inv) => [
      inv.invoiceNumber,
      `"${inv.customerName}"`,
      inv.subscriptionId,
      inv.invoiceDate,
      inv.subtotal,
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
      header: 'Invoice Number',
      className: 'font-bold text-slate-800 whitespace-nowrap',
    },
    {
      key: 'customerName',
      header: 'Customer Name',
      render: (row) => (
        <div className="min-w-[140px]">
          <div className="font-medium text-slate-800">{row.customerName}</div>
          <div className="text-[11px] text-slate-400">{row.propertyName}</div>
        </div>
      ),
    },
    {
      key: 'subscriptionId',
      header: 'Subscription ID',
      className: 'text-xs font-semibold text-slate-700 whitespace-nowrap',
    },
    {
      key: 'invoiceDate',
      header: 'Invoice Date',
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'subtotal',
      header: 'Subtotal',
      render: (row) => (
        <span className="text-xs font-medium text-slate-700 whitespace-nowrap">
          ₹{row.subtotal.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'tax',
      header: 'Tax (GST)',
      render: (row) => (
        <span className="text-xs text-slate-600 whitespace-nowrap">
          ₹{row.tax.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'totalAmount',
      header: 'Total Amount',
      render: (row) => (
        <span className="font-bold text-slate-900 whitespace-nowrap">
          ₹{row.totalAmount.toLocaleString('en-IN')}
        </span>
      ),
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
          label={`Actions for ${row.invoiceNumber}`}
          menuWidthClass="min-w-[205px]"
          items={[
            {
              label: 'View Invoice',
              icon: Eye,
              tone: 'success',
              onClick: () =>
                setViewState({
                  invoiceNo: row.invoiceNumber,
                  initialMode: 'invoice'
                }),
            },
            {
              label: 'View Receipt',
              icon: FileText,
              onClick: () =>
                setViewState({
                  invoiceNo: row.invoiceNumber,
                  initialMode: 'receipt'
                }),
            },
            {
              label: 'Download PDF',
              icon: Download,
              tone: 'info',
              onClick: () => handleDownloadPdf(row),
            },
            {
              label: 'Send to Customer',
              icon: Send,
              tone: 'success',
              divider: true,
              onClick: () => setSendTarget(row),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Invoice Management"
        subtitle="Subscription GST invoices, official customer receipts & PDF downloads"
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
                aria-selected="false"
                className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors text-slate-600 hover:text-slate-900 hover:bg-white/80"
              >
                Payments
              </Link>
              <Link
                to="/invoices"
                role="tab"
                aria-selected="true"
                className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors bg-[#00397F] text-white shadow-xs"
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
              <span>Export CSV</span>
            </button>
          </div>
        }
      />

      {bannerMessage && (
        <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-2.5 flex items-center justify-between text-xs font-medium text-[#00397F]">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#00397F]" />
            {bannerMessage}
          </span>
          <button
            type="button"
            onClick={() => setBannerMessage('')}
            className="text-[#00397F] font-semibold hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Invoices"
          value={stats.total}
          icon={ReceiptIndianRupee}
        />
        <StatCard
          title="Paid Invoices"
          value={stats.paid}
          icon={CheckCircle2}
        />
        <StatCard
          title="Pending Invoices"
          value={stats.pending}
          icon={Clock}
        />
        <StatCard
          title="Total Invoiced Value"
          value={`₹${stats.totalBilled.toLocaleString('en-IN')}`}
          icon={IndianRupee}
        />
      </div>

      <DataTable
        columns={columns}
        data={paginatedInvoices}
        minTableWidth="min-w-[1060px]"
        emptyMessage="No invoices match your search or filter."
        onRowClick={(row) =>
          setViewState({
            invoiceNo: row.invoiceNumber,
            initialMode: 'invoice'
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
                placeholder="Search by invoice number, customer, subscription or property..."
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by invoice status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: filteredInvoices.length,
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
          key={`${selectedInvoice.invoiceNumber}-${viewState.initialMode}`}
          invoice={selectedInvoice}
          initialMode={viewState.initialMode}
          onClose={() => setViewState({
            invoiceNo: null,
            initialMode: 'invoice'
          })}
          onDownloadPdf={handleDownloadPdf}
          onSendCustomer={(inv) => setSendTarget(inv)}
        />
      )}

      {sendTarget && (
        <ConfirmModel
          isOpen={Boolean(sendTarget)}
          onClose={() => setSendTarget(null)}
          onConfirm={handleSendConfirm}
          variant="info"
          title="Send Invoice to Customer"
          description={`Send ${sendTarget.invoiceNumber} (₹${sendTarget.totalAmount.toLocaleString('en-IN')}) PDF to ${sendTarget.customerName} at ${sendTarget.customerEmail}?`}
          confirmLabel="Send Invoice"
        />
      )}
    </div>
  );
};

export default Invoices;