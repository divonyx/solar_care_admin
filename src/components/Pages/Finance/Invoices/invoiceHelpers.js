import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatEnum,
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  RECONCILIATION_STATUS_OPTIONS,
} from '../Payments/paymentHelpers';

export { formatCurrency, PAYMENT_STATUS_OPTIONS };

export const mapApiInvoice = (item) => {
  const customer = item.customer || {};
  const subscription = item.subscription || {};
  const panelCount = Number(subscription.panel_count ?? 0);
  const subtotal = Number(item.base_amount ?? 0);
  const discount = Number(item.discount_amount ?? 0);
  const tax = Number(item.tax_amount ?? 0);
  const totalAmount = Number(item.amount ?? 0);

  const startDate = subscription.start_date || '';
  const endDate = subscription.end_date || '';
  const contractPeriod =
    startDate && endDate ? `${startDate} – ${endDate}` : startDate || endDate || '—';

  const statusRaw = String(item.status || 'pending').toLowerCase();
  const reconciliationRaw = String(item.reconciliation_status || 'pending').toLowerCase();

  return {
    rawId: item.id,
    invoiceNumber: item.invoice_number || `INV-${item.id}`,
    paymentRef: item.transaction_id || '',
    paymentType: formatEnum(item.payment_type || 'payment'),
    customerName: customer.name || '—',
    customerMobile: customer.phone || '—',
    customerEmail: customer.email || '',
    subscriptionId:
      subscription.subscription_number ||
      (item.subscription_id ? `SUB-${item.subscription_id}` : '—'),
    planName: subscription.plan_name || '—',
    category: formatEnum(subscription.category),
    contractPeriod,
    panelCount,
    ratePerPanel: panelCount > 0 ? Math.round(subtotal / (panelCount * 12)) : 0,
    invoiceDate: formatDate(item.paid_at || item.created_at),
    paidAt: item.paid_at ? formatDateTime(item.paid_at) : null,
    currency: item.currency || 'INR',
    subtotal,
    discount,
    tax,
    totalAmount,
    paymentMethod: formatEnum(item.payment_method, PAYMENT_METHOD_OPTIONS, 'UPI'),
    statusRaw,
    status: formatEnum(statusRaw, PAYMENT_STATUS_OPTIONS, 'Pending'),
    reconciliationStatus: formatEnum(
      reconciliationRaw,
      RECONCILIATION_STATUS_OPTIONS,
      'Pending'
    ),
    notes: item.notes || '',
  };
};