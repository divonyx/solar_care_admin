export const PAYMENT_STATUS_OPTIONS = [
  { value: 'paid', label: 'Paid' },
  { value: 'pending', label: 'Pending' },
  { value: 'failed', label: 'Failed' },
  { value: 'partially_refunded', label: 'Partially Refunded' },
  { value: 'refunded', label: 'Refunded' },
];

export const RECONCILIATION_STATUS_OPTIONS = [
  { value: 'reconciled', label: 'Reconciled' },
  { value: 'pending', label: 'Pending' },
  { value: 'disputed', label: 'Disputed' },
];

export const PAYMENT_METHOD_OPTIONS = [
  { value: 'upi', label: 'UPI' },
  { value: 'card', label: 'Card' },
  { value: 'netbanking', label: 'NetBanking' },
  { value: 'bank_transfer', label: 'Bank Transfer / NEFT' },
  { value: 'cash', label: 'Cash' },
];

export const formatEnum = (val, options = [], fallback = '—') => {
  if (!val) return fallback;
  const key = String(val).toLowerCase();
  const match = options.find((opt) => opt.value === key);
  if (match) return match.label;
  return String(val)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

export const formatCurrency = (amount) => {
  const num = Number(amount ?? 0);
  if (Number.isNaN(num)) return '₹0';
  return `₹${num.toLocaleString('en-IN')}`;
};

export const formatDate = (iso) => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (iso) => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const mapApiPayment = (item) => {
  const customer = item.customer || {};
  const subscription = item.subscription || {};

  const statusRaw = String(item.status || 'pending').toLowerCase();
  const reconciliationStatusRaw = String(item.reconciliation_status || 'pending').toLowerCase();
  const paymentMethodRaw = String(item.payment_method || 'upi').toLowerCase();

  return {
    rawId: item.id,
    id: item.invoice_number || `PAY-${item.id}`,
    invoiceNumber: item.invoice_number || `PAY-${item.id}`,
    transactionId: item.transaction_id || '—',
    paymentTypeRaw: String(item.payment_type || 'payment').toLowerCase(),
    paymentType: formatEnum(item.payment_type || 'payment'),
    currency: item.currency || 'INR',
    baseAmount: Number(item.base_amount ?? 0),
    discountAmount: Number(item.discount_amount ?? 0),
    taxAmount: Number(item.tax_amount ?? 0),
    amount: Number(item.amount ?? 0),
    paymentMethodRaw,
    paymentMethod: formatEnum(paymentMethodRaw, PAYMENT_METHOD_OPTIONS, 'UPI'),
    statusRaw,
    status: formatEnum(statusRaw, PAYMENT_STATUS_OPTIONS, 'Pending'),
    reconciliationStatusRaw,
    reconciliationStatus: formatEnum(
      reconciliationStatusRaw,
      RECONCILIATION_STATUS_OPTIONS,
      'Pending'
    ),
    parentPaymentId: item.parent_payment_id ?? null,
    refundReason: item.refund_reason || '',
    notes: item.notes || '',
    paidAt: item.paid_at ? formatDateTime(item.paid_at) : null,
    refundedAt: item.refunded_at ? formatDateTime(item.refunded_at) : null,
    paymentDate: formatDate(item.paid_at || item.created_at),
    createdAt: formatDateTime(item.created_at),
    updatedAt: formatDateTime(item.updated_at),
    customerRawId: customer.id ?? item.user_id ?? null,
    customerId: customer.id
      ? `CUST-${String(customer.id).padStart(3, '0')}`
      : item.user_id
        ? `CUST-${String(item.user_id).padStart(3, '0')}`
        : '—',
    customerName: customer.name || '—',
    customerMobile: customer.phone || '—',
    customerEmail: customer.email || '',
    subscriptionRawId: subscription.id ?? item.subscription_id ?? null,
    subscriptionId:
      subscription.subscription_number ||
      (item.subscription_id ? `SUB-${item.subscription_id}` : '—'),
    planName: subscription.plan_name || '—',
    category: formatEnum(subscription.category),
    panels: Number(subscription.panel_count ?? 0),
    subscriptionStatus: subscription.status ? formatEnum(subscription.status) : '—',
    startDate: subscription.start_date || '',
    endDate: subscription.end_date || '',
  };
};