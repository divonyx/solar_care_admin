import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  ReceiptIndianRupee,
  Send,
} from 'lucide-react';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';

/**
 * 14. Invoice & Receipt Preview Drawer (SideModel).
 * Renders Solar Care Logo, Company Info, Invoice Number/Date, Customer Billing,
 * Subscription/Property/Plan/Panel Breakdown, Tax Breakdown, Discount, Grand Total,
 * Payment Status & Reference, plus Download PDF / Send Invoice / View Receipt actions.
 */
const ViewInvoice = ({
  invoice,
  initialMode = 'invoice', // 'invoice' | 'receipt'
  onClose,
  onDownloadPdf,
  onSendCustomer,
}) => {
  const [docMode, setDocMode] = useState(initialMode);

  if (!invoice) return null;

  const cgst = Math.round(invoice.tax / 2);
  const sgst = invoice.tax - cgst;

  return (
    <SideModel
      isOpen={Boolean(invoice)}
      onClose={onClose}
      size="xl"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200/80 text-[#00397F] flex items-center justify-center shrink-0">
            <ReceiptIndianRupee className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {invoice.invoiceNumber} · {invoice.customerName}
              </h2>
              <StatusBadge status={invoice.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {invoice.subscriptionId} · {invoice.invoiceDate} · ₹
              {invoice.totalAmount.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      }
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onDownloadPdf?.(invoice)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#00397F]" />
            <span className="hidden sm:inline">Download PDF</span>
          </button>
          <button
            type="button"
            onClick={() => onSendCustomer?.(invoice)}
            className="inline-flex items-center gap-1 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-2.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Send to Customer</span>
          </button>
        </div>
      }
    >
      <div className="flex flex-col h-full">
        {/* Invoice vs Receipt Mode Toggle */}
        <div className="px-5 py-2.5 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => setDocMode('invoice')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                docMode === 'invoice'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Tax Invoice Preview</span>
            </button>
            <button
              type="button"
              onClick={() => setDocMode('receipt')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                docMode === 'receipt'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Official Receipt</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onDownloadPdf?.(invoice)}
            className="text-xs font-semibold text-[#00397F] hover:underline cursor-pointer"
          >
            Re-download Invoice PDF
          </button>
        </div>

        {/* Printable Document Sheet */}
        <div className="flex-1 overflow-y-auto p-5 bg-[#F8FAFC]">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-5 text-xs">
            {/* Header: Solar Care Logo + Company Info + Invoice Number/Date */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
              <div className="flex items-start gap-3">
                <svg
                  className="w-11 h-11 shrink-0"
                  viewBox="0 0 48 48"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <rect width="48" height="48" rx="12" fill="#00397F" />
                  <path d="M14 22a10 10 0 0 1 20 0H14Z" fill="#FBBF24" />
                  <path
                    d="M8 23h14l-2 10H6l2-10Z"
                    fill="#0EA5E9"
                    stroke="#E0F2FE"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M25.5 23H40l2 10H27.5l-2-10Z"
                    fill="#0284C7"
                    stroke="#E0F2FE"
                    strokeWidth="1.2"
                  />
                </svg>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Solar Care Services Pvt. Ltd.</h3>
                  <p className="text-slate-500 mt-0.5">
                    304 Green Energy Plaza, LP Savani Rd, Adajan, Surat, Gujarat 395009
                  </p>
                  <p className="text-slate-500">
                    GSTIN: <strong className="text-slate-700">24AABCS8421K1Z9</strong> ·
                    billing@solarcare.in
                  </p>
                </div>
              </div>

              <div className="sm:text-right space-y-1">
                <span className="inline-block rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#00397F]">
                  {docMode === 'receipt' ? 'Payment Receipt' : 'Tax Invoice'}
                </span>
                <p className="text-sm font-bold text-slate-900">{invoice.invoiceNumber}</p>
                <p className="text-slate-500">Date: {invoice.invoiceDate}</p>
              </div>
            </div>

            {/* Customer Billing Details + Subscription & Property Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-slate-50/70 border border-slate-200/70 p-3.5 space-y-1">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block">
                  Billed To (Customer Details)
                </span>
                <p className="text-sm font-bold text-slate-900">{invoice.customerName}</p>
                <p className="text-slate-600">{invoice.billingAddress}</p>
                <p className="text-slate-500">
                  {invoice.customerMobile} · {invoice.customerEmail}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50/70 border border-slate-200/70 p-3.5 space-y-1">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block">
                  Subscription & Property Details
                </span>
                <p className="font-bold text-slate-900">
                  Subscription #{invoice.subscriptionId}
                </p>
                <p className="text-slate-600">
                  Property: <strong>{invoice.propertyName}</strong>
                </p>
                <p className="text-slate-500">
                  Plan: {invoice.planName} ({invoice.category})
                </p>
              </div>
            </div>

            {/* Line Items Table: Plan Name, Panel Count, Price Per Panel */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                  <tr>
                    <th className="py-2.5 px-3.5">Service Plan & Period</th>
                    <th className="py-2.5 px-3 text-center">Panel Count</th>
                    <th className="py-2.5 px-3 text-right">Price / Panel</th>
                    <th className="py-2.5 px-3.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-100">
                    <td className="py-3 px-3.5">
                      <p className="font-bold text-slate-800">{invoice.planName}</p>
                      <p className="text-[11px] text-slate-500">
                        12 Monthly Cleaning Visits ({invoice.contractPeriod})
                      </p>
                    </td>
                    <td className="py-3 px-3 text-center font-semibold text-slate-800">
                      {invoice.panelCount}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-700">
                      ₹{invoice.ratePerPanel} / mo
                    </td>
                    <td className="py-3 px-3.5 text-right font-bold text-slate-900">
                      ₹{invoice.subtotal.toLocaleString('en-IN')}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Discount, Tax Breakdown & Grand Total + Payment Status / Reference */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start pt-1">
              <div className="rounded-xl border border-slate-200/80 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Payment Status</span>
                  <StatusBadge status={invoice.status} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Payment Reference</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {invoice.paymentRef || 'Pending Payment'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Payment Method</span>
                  <span className="font-medium text-slate-700">{invoice.paymentMethod}</span>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1.5">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-medium text-slate-800">
                    ₹{invoice.subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Discount</span>
                  <span className="text-[#00397F]">
                    -₹{invoice.discount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>CGST (9%)</span>
                  <span>+₹{cgst.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>SGST (9%)</span>
                  <span>+₹{sgst.toLocaleString('en-IN')}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-slate-900">
                  <span>Grand Total</span>
                  <span className="text-[#00397F]">
                    ₹{invoice.totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SideModel>
  );
};

export default ViewInvoice;
