export const SUBSCRIPTION_STATUS_OPTIONS = [
  { value: 'pending_payment', label: 'Pending Payment' },
  { value: 'active', label: 'Active' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'expired', label: 'Expired' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'payment_failed', label: 'Payment Failed' },
];

export const PAYMENT_STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: 'failed', label: 'Failed' },
  { value: 'refunded', label: 'Refunded' },
];

export const PAYMENT_METHOD_OPTIONS = [
  { value: 'cash', label: 'Cash' },
  { value: 'upi', label: 'UPI' },
  { value: 'neft', label: 'NEFT / Bank Transfer' },
  { value: 'card', label: 'Card' },
  { value: 'netbanking', label: 'NetBanking' },
  { value: 'cheque', label: 'Cheque' },
];

const STATUS_LABEL_MAP = {
  draft: 'Draft',
  pending_payment: 'Pending Payment',
  active: 'Active',
  payment_failed: 'Payment Failed',
  expired: 'Expired',
  cancelled: 'Cancelled',
  suspended: 'Suspended',
  renewal_due: 'Renewal Due',
};

const PAYMENT_STATUS_LABEL_MAP = {
  pending: 'Pending',
  paid: 'Paid',
  verified: 'Verified',
  failed: 'Failed',
  refunded: 'Refunded',
};

export const formatSubscriptionStatus = (status) => {
  if (!status) return 'Pending';
  const key = String(status).toLowerCase();
  return STATUS_LABEL_MAP[key] || status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
};

export const formatPaymentStatus = (status) => {
  if (!status) return 'Pending';
  const key = String(status).toLowerCase();
  return (
    PAYMENT_STATUS_LABEL_MAP[key] ||
    status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  );
};

export const formatPaymentMethod = (method) => {
  if (!method) return '—';
  const match = PAYMENT_METHOD_OPTIONS.find((opt) => opt.value === String(method).toLowerCase());
  return match ? match.label : String(method).toUpperCase();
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

export const mapApiSubscription = (item) => {
  const customer = item.customer || {};
  const address = item.address || {};
  const installation = item.installation || {};
  const plan = item.plan || {};
  const snapshot = item.plan_snapshot || {};
  const pricing = item.pricing || {};
  const breakdown = pricing.breakdown || {};
  const visits = item.visits || {};

  const addressLine = [address.locality, address.city, address.state].filter(Boolean).join(', ');
  const categoryRaw = snapshot.category || installation.category || plan.category || 'residential';

  return {
    rawId: item.id,
    id: item.subscription_number || `SUB-${item.id}`,
    subscriptionNumber: item.subscription_number || `SUB-${item.id}`,
    userId: item.user_id || customer.id || null,
    customerId:
      customer.id || item.user_id
        ? `CUST-${String(customer.id || item.user_id).padStart(3, '0')}`
        : '—',
    customerName: customer.name || '—',
    customerMobile: customer.phone || '—',
    customerEmail: customer.email || '',
    propertyId:
      address.id || item.address_id
        ? `PROP-${String(address.id || item.address_id).padStart(3, '0')}`
        : '—',
    siteName: address.property_name || address.label || '—',
    propertyAddress: addressLine || '—',
    fullAddress: address.full_address || '',
    installationId:
      installation.id || item.installation_id
        ? `INST-${String(installation.id || item.installation_id).padStart(3, '0')}`
        : '—',
    installationName: installation.installation_name || '',
    capacityKw:
      installation.capacity_kw !== undefined && installation.capacity_kw !== null
        ? `${installation.capacity_kw} kW`
        : '—',
    categoryRaw,
    category: categoryRaw.charAt(0).toUpperCase() + categoryRaw.slice(1).toLowerCase(),
    planId: item.plan_id || plan.id || null,
    planCode: snapshot.code || plan.code || '',
    planName: snapshot.name || plan.name || '—',
    panels: Number(snapshot.panel_count ?? breakdown.panel_count ?? installation.panel_count ?? 0),
    ratePerPanel: Number(snapshot.rate_per_panel ?? breakdown.rate_per_panel ?? plan.rate_per_panel ?? 0),
    pricing: {
      currency: pricing.currency || 'INR',
      baseAmount: Number(pricing.base_amount ?? breakdown.base_amount ?? 0),
      discountAmount: Number(pricing.discount_amount ?? breakdown.discount_amount ?? 0),
      taxAmount: Number(pricing.tax_amount ?? breakdown.tax_amount ?? 0),
      totalAmount: Number(pricing.total_amount ?? breakdown.total_payable ?? 0),
      taxPercent: Number(breakdown.tax_percent ?? plan.tax_percent ?? 18),
      formula: breakdown.formula || '',
      discountType: breakdown.discount_type || 'none',
      discountValue: Number(breakdown.discount_value ?? 0),
    },
    startDate: item.start_date || '—',
    endDate: item.end_date || '—',
    expiryDate: item.expiry_date || item.end_date || '—',
    renewalDueDate: item.renewal_due_date || '—',
    daysRemaining: item.days_remaining ?? null,
    isExpired: Boolean(item.is_expired),
    isExpiringSoon: Boolean(item.is_expiring_soon),
    visitsTotal: Number(visits.total_entitled ?? breakdown.service_frequency_per_year ?? 12),
    visitsCompleted: Number(visits.completed ?? 0),
    visitsRemaining: Number(visits.remaining ?? 0),
    autoRenew: Boolean(item.auto_renew),
    paymentStatusRaw: item.payment_status || 'pending',
    paymentStatus: formatPaymentStatus(item.payment_status),
    paymentMethodRaw: item.payment_method || '',
    paymentMethod: formatPaymentMethod(item.payment_method),
    paymentRef: item.payment_reference || '',
    paidAt: item.paid_at ? formatDate(item.paid_at) : null,
    statusRaw: item.status || 'pending_payment',
    status: formatSubscriptionStatus(item.status),
    notes: item.notes || '',
    cancelledReason: item.cancelled_reason || '',
    cancelledAt: item.cancelled_at ? formatDate(item.cancelled_at) : null,
    createdAt: formatDate(item.created_at),
    updatedAt: formatDate(item.updated_at),
    inclusions: Array.isArray(snapshot.inclusions)
      ? snapshot.inclusions
      : Array.isArray(plan.inclusions)
        ? plan.inclusions
        : [],
    exclusions: Array.isArray(snapshot.exclusions)
      ? snapshot.exclusions
      : Array.isArray(plan.exclusions)
        ? plan.exclusions
        : [],
    reschedulePolicy: snapshot.reschedule_policy || plan.reschedule_policy || null,
    cancellationPolicy: snapshot.cancellation_policy || plan.cancellation_policy || '',
  };
};