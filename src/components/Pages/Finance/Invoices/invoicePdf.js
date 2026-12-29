import { jsPDF } from 'jspdf';

const BRAND_RGB = [0, 57, 127]; // #00397F
const SLATE_900 = [15, 23, 42];
const SLATE_600 = [71, 85, 105];
const SLATE_400 = [148, 163, 184];
const BORDER_RGB = [226, 232, 240];
const LIGHT_BG = [248, 250, 252];

const toAscii = (val) =>
  String(val ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/₹/g, 'Rs. ')
    .replace(/[^\x20-\x7E]/g, '')
    .trim();

const formatPdfMoney = (amount) => {
  const num = Number(amount ?? 0);
  if (Number.isNaN(num)) return 'Rs. 0';
  return `Rs. ${num.toLocaleString('en-IN')}`;
};

export const downloadInvoicePdf = (invoice, companyInfo = {}, docMode = 'invoice') => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  const companyName = toAscii(companyInfo.company_name || 'Solar Care');
  const companyAddress = toAscii(companyInfo.company_address || 'Surat, Gujarat, India');
  const gstNumber = toAscii(companyInfo.gst_number || '');


  doc.setFillColor(...BRAND_RGB);
  doc.rect(0, 0, pageWidth, 5, 'F');

  let y = 18;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...BRAND_RGB);
  doc.text(companyName, margin, y);

  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...SLATE_600);
  const addrLines = doc.splitTextToSize(companyAddress, 105);
  doc.text(addrLines, margin, y);
  y += addrLines.length * 4.5;

  if (gstNumber) {
    doc.text(`GSTIN: ${gstNumber}`, margin, y);
    y += 4.5;
  }

  const badgeLabel = docMode === 'receipt' ? 'PAYMENT RECEIPT' : 'TAX INVOICE';
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(pageWidth - margin - 46, 12, 46, 8, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...BRAND_RGB);
  doc.text(badgeLabel, pageWidth - margin - 23, 17.3, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...SLATE_900);
  doc.text(toAscii(invoice.invoiceNumber), pageWidth - margin, 26, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...SLATE_600);
  doc.text(`Date: ${toAscii(invoice.invoiceDate)}`, pageWidth - margin, 31.5, { align: 'right' });

  y = Math.max(y, 35) + 4;
  doc.setDrawColor(...BORDER_RGB);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  const boxGap = 6;
  const boxWidth = (contentWidth - boxGap) / 2;
  const boxHeight = 28;

  doc.setFillColor(...LIGHT_BG);
  doc.setDrawColor(...BORDER_RGB);
  doc.roundedRect(margin, y, boxWidth, boxHeight, 2, 2, 'FD');
  doc.roundedRect(margin + boxWidth + boxGap, y, boxWidth, boxHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...SLATE_400);
  doc.text('BILLED TO (CUSTOMER DETAILS)', margin + 4, y + 6);

  doc.setFontSize(10.5);
  doc.setTextColor(...SLATE_900);
  doc.text(toAscii(invoice.customerName), margin + 4, y + 12.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...SLATE_600);
  doc.text(toAscii(invoice.customerMobile), margin + 4, y + 18);
  if (invoice.customerEmail) {
    doc.text(toAscii(invoice.customerEmail), margin + 4, y + 23);
  }

  const rx = margin + boxWidth + boxGap + 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...SLATE_400);
  doc.text('SUBSCRIPTION DETAILS', rx, y + 6);

  doc.setFontSize(10.5);
  doc.setTextColor(...SLATE_900);
  doc.text(toAscii(invoice.subscriptionId), rx, y + 12.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...SLATE_600);
  const planLines = doc.splitTextToSize(toAscii(invoice.planName), boxWidth - 8);
  doc.text(planLines[0] || '-', rx, y + 18);
  doc.text(
    `${toAscii(invoice.category)} | ${toAscii(invoice.contractPeriod)}`,
    rx,
    y + 23
  );

  y += boxHeight + 9;

  const colPlanX = margin;
  const colPanelsX = margin + 96;
  const colRateX = margin + 124;
  const colAmtX = pageWidth - margin;

  doc.setFillColor(...BRAND_RGB);
  doc.rect(margin, y, contentWidth, 9, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text('SERVICE PLAN & PERIOD', colPlanX + 4, y + 6);
  doc.text('PANELS', colPanelsX + 8, y + 6, { align: 'center' });
  doc.text('RATE / PANEL', colRateX + 20, y + 6, { align: 'right' });
  doc.text('AMOUNT', colAmtX - 4, y + 6, { align: 'right' });

  y += 9;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...BORDER_RGB);
  doc.rect(margin, y, contentWidth, 16, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...SLATE_900);
  doc.text(toAscii(invoice.planName), colPlanX + 4, y + 6.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...SLATE_600);
  doc.text(`Subscription Period: ${toAscii(invoice.contractPeriod)}`, colPlanX + 4, y + 11.8);

  doc.setFontSize(9.5);
  doc.setTextColor(...SLATE_900);
  doc.text(String(invoice.panelCount ?? 0), colPanelsX + 8, y + 9, { align: 'center' });
  doc.text(
    invoice.ratePerPanel > 0 ? `${formatPdfMoney(invoice.ratePerPanel)}/mo` : '-',
    colRateX + 20,
    y + 9,
    { align: 'right' }
  );

  doc.setFont('helvetica', 'bold');
  doc.text(formatPdfMoney(invoice.subtotal), colAmtX - 4, y + 9, { align: 'right' });

  y += 24;

  const payBoxH = invoice.paidAt ? 36 : 30;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...BORDER_RGB);
  doc.roundedRect(margin, y, boxWidth, payBoxH, 2, 2, 'FD');

  const payRows = [
    ['Payment Status', toAscii(invoice.status)],
    ['Reconciliation', toAscii(invoice.reconciliationStatus)],
    ['Payment Ref', toAscii(invoice.paymentRef || 'Pending')],
    ['Method', toAscii(invoice.paymentMethod)],
    ...(invoice.paidAt ? [['Paid At', toAscii(invoice.paidAt)]] : []),
  ];

  let py = y + 6.5;
  payRows.forEach(([label, val]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...SLATE_600);
    doc.text(label, margin + 4, py);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...SLATE_900);
    doc.text(val, margin + boxWidth - 4, py, { align: 'right' });
    py += 6;
  });

  const tx = margin + boxWidth + boxGap;
  const cgst = Math.round(Number(invoice.tax || 0) / 2);
  const sgst = Number(invoice.tax || 0) - cgst;

  doc.setFillColor(...LIGHT_BG);
  doc.setDrawColor(...BORDER_RGB);
  doc.roundedRect(tx, y, boxWidth, 38, 2, 2, 'FD');

  let ty = y + 6.5;
  const totalRows = [
    ['Subtotal', formatPdfMoney(invoice.subtotal)],
    ['Discount', `-${formatPdfMoney(invoice.discount)}`],
    ['CGST (9%)', `+${formatPdfMoney(cgst)}`],
    ['SGST (9%)', `+${formatPdfMoney(sgst)}`],
  ];
  totalRows.forEach(([label, val]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...SLATE_600);
    doc.text(label, tx + 4, ty);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...SLATE_900);
    doc.text(val, tx + boxWidth - 4, ty, { align: 'right' });
    ty += 5.8;
  });

  doc.setDrawColor(...BORDER_RGB);
  doc.line(tx + 4, ty - 1.5, tx + boxWidth - 4, ty - 1.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...BRAND_RGB);
  doc.text('Grand Total', tx + 4, ty + 5);
  doc.text(formatPdfMoney(invoice.totalAmount), tx + boxWidth - 4, ty + 5, { align: 'right' });

  y += Math.max(payBoxH, 38) + 10;

  if (invoice.notes) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...SLATE_600);
    doc.text('Notes:', margin, y);
    doc.setFont('helvetica', 'normal');
    const noteLines = doc.splitTextToSize(toAscii(invoice.notes), contentWidth - 14);
    doc.text(noteLines, margin + 12, y);
    y += noteLines.length * 4.5 + 4;
  }

  const footerY = doc.internal.pageSize.getHeight() - 16;
  doc.setDrawColor(...BORDER_RGB);
  doc.line(margin, footerY - 5, pageWidth - margin, footerY - 5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...SLATE_400);
  doc.text(pageWidth / 2, footerY, { align: 'center' });

  const safeFileName = toAscii(invoice.invoiceNumber || 'invoice').replace(/[^a-zA-Z0-9_-]/g, '_');
  const suffix = docMode === 'receipt' ? '-receipt' : '';
  doc.save(`${safeFileName}${suffix}.pdf`);
};