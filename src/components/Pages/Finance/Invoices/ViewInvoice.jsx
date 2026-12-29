import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Download,
  ReceiptIndianRupee,
} from 'lucide-react';
import Loader from '../../../UI/Loader';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';
import { getInvoiceById } from '../../../Redux/Services/invoiceServices';
import { formatCurrency, mapApiInvoice } from './invoiceHelpers';
import { useTranslation } from '../../../../i18n/languageContextValue';

const ViewInvoice = ({
  invoice,
  companyInfo = {
    company_name: 'Solar Care',
    company_address: 'Surat, Gujarat, India',
    gst_number: '',
  },
  initialMode = 'invoice',
  onClose,
  onDownloadPdf,
}) => {
  const { t } = useTranslation();
  const [docMode, setDocMode] = useState(initialMode);
  const [freshInvoice, setFreshInvoice] = useState(invoice);
  const [loading, setLoading] = useState(false);

  const rawId = invoice?.rawId;

  useEffect(() => {
    if (!rawId) return;
    const controller = new AbortController();

    const loadDetail = async () => {
      setLoading(true);
      try {
        const res = await getInvoiceById(rawId, controller.signal);
        if (!controller.signal.aborted && res?.data) {
          setFreshInvoice(mapApiInvoice(res.data));
        }
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadDetail();
    return () => controller.abort();
  }, [rawId]);

  if (!invoice) return null;

  const active = freshInvoice || invoice;
  const cgst = Math.round(active.tax / 2);
  const sgst = active.tax - cgst;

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
                {active.invoiceNumber} · {active.customerName}
              </h2>
              <StatusBadge status={active.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {active.subscriptionId} · {active.invoiceDate} · {formatCurrency(active.totalAmount)}
            </p>
          </div>
        </div>
      }
      headerActions={
        <button
          type="button"
          onClick={() => onDownloadPdf?.(active, docMode)}
          className="inline-flex items-center gap-1 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t('invoices.view.downloadPdf')}</span>
        </button>
      }
    >
      <div className="flex flex-col h-full">
        <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F8FAFC]">
          {loading && (
            <div className="bg-white rounded-xl border border-slate-200/80 px-3.5 py-2.5">
              <Loader variant="inline" size="sm" text={t('invoices.view.refreshingDetails')} />
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-5 text-xs">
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
                  <h3 className="text-base font-bold text-slate-900">
                    {companyInfo.company_name}
                  </h3>
                  <p className="text-slate-500 mt-0.5">{companyInfo.company_address}</p>
                  {companyInfo.gst_number && (
                    <p className="text-slate-500">
                      GSTIN: <strong className="text-slate-700">{companyInfo.gst_number}</strong>
                    </p>
                  )}
                </div>
              </div>

              <div className="sm:text-right space-y-1">
                <span className="inline-block rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#00397F]">
                  {docMode === 'receipt' ? t('invoices.view.paymentReceipt') : t('invoices.view.taxInvoice')}
                </span>
                <p className="text-sm font-bold text-slate-900">{active.invoiceNumber}</p>
                <p className="text-slate-500">{t('invoices.view.dateLabel')}: {active.invoiceDate}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-slate-50/70 border border-slate-200/70 p-3.5 space-y-1">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block">
                  {t('invoices.view.billedTo')}
                </span>
                <p className="text-sm font-bold text-slate-900">{active.customerName}</p>
                <p className="text-slate-600">{active.customerMobile}</p>
                {active.customerEmail && (
                  <p className="text-slate-500">{active.customerEmail}</p>
                )}
              </div>

              <div className="rounded-xl bg-slate-50/70 border border-slate-200/70 p-3.5 space-y-1">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block">
                  {t('invoices.view.subscriptionDetails')}
                </span>
                <p className="font-bold text-slate-900">{active.subscriptionId}</p>
                <p className="text-slate-600 font-medium">{active.planName}</p>
                <p className="text-slate-500">
                  {t('invoices.view.categoryLabel')}: {active.category} · {t('invoices.view.periodLabel')}: {active.contractPeriod}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                  <tr>
                    <th className="py-2.5 px-3.5">{t('invoices.view.colServicePlan')}</th>
                    <th className="py-2.5 px-3 text-center">{t('invoices.view.colPanelCount')}</th>
                    <th className="py-2.5 px-3 text-right">{t('invoices.view.colPricePerPanel')}</th>
                    <th className="py-2.5 px-3.5 text-right">{t('invoices.view.colAmount')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-100">
                    <td className="py-3 px-3.5">
                      <p className="font-bold text-slate-800">{active.planName}</p>
                      <p className="text-[11px] text-slate-500">
                        {t('invoices.view.subscriptionPeriod')} ({active.contractPeriod})
                      </p>
                    </td>
                    <td className="py-3 px-3 text-center font-semibold text-slate-800">
                      {active.panelCount}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-700">
                      {active.ratePerPanel > 0 ? `${formatCurrency(active.ratePerPanel)} / ${t('invoices.view.moShort')}` : '—'}
                    </td>
                    <td className="py-3 px-3.5 text-right font-bold text-slate-900">
                      {formatCurrency(active.subtotal)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start pt-1">
              <div className="rounded-xl border border-slate-200/80 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">{t('invoices.view.paymentStatus')}</span>
                  <StatusBadge status={active.status} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">{t('invoices.view.reconciliation')}</span>
                  <StatusBadge status={active.reconciliationStatus} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">{t('invoices.view.paymentReference')}</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {active.paymentRef || t('invoices.view.pending')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">{t('invoices.view.paymentMethod')}</span>
                  <span className="font-medium text-slate-700">{active.paymentMethod}</span>
                </div>
                {active.paidAt && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">{t('invoices.view.paidAt')}</span>
                    <span className="text-slate-700">{active.paidAt}</span>
                  </div>
                )}
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1.5">
                <div className="flex justify-between text-slate-600">
                  <span>{t('invoices.view.subtotal')}</span>
                  <span className="font-medium text-slate-800">
                    {formatCurrency(active.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{t('invoices.view.discount')}</span>
                  <span className="text-[#00397F]">-{formatCurrency(active.discount)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>CGST (9%)</span>
                  <span>+{formatCurrency(cgst)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>SGST (9%)</span>
                  <span>+{formatCurrency(sgst)}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-slate-900">
                  <span>{t('invoices.view.grandTotal')}</span>
                  <span className="text-[#00397F]">{formatCurrency(active.totalAmount)}</span>
                </div>
              </div>
            </div>

            {active.notes && (
              <p className="text-[11.5px] text-slate-600 border-t border-slate-100 pt-3">
                <strong className="text-slate-700">{t('invoices.view.notes')}:</strong> {active.notes}
              </p>
            )}
            {companyInfo.terms_note && (
              <p className="text-[11px] text-slate-400 text-center pt-1">
                {companyInfo.terms_note}
              </p>
            )}
          </div>
        </div>
      </div>
    </SideModel>
  );
};

export default ViewInvoice;