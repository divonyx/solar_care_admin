export const BILLING_BASIS_LABELS = {
  per_panel_per_month: 'Per Panel / Month',
  per_panel_per_year: 'Per Panel / Year',
  per_visit: 'Per Visit',
  flat: 'Flat',
};

export const BILLING_FREQUENCY_LABELS = {
  annual: 'Annual',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  one_time: 'One-Time',
  per_visit: 'Per Visit',
};

export const DISCOUNT_TYPE_LABELS = {
  none: 'None',
  percentage: 'Percentage (%)',
  fixed: 'Fixed Amount (₹)',
};

export const capitalize = (val, fallback = 'Active') => {
  if (!val) return fallback;
  const str = String(val);
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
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

export const formatServiceFrequency = (visitsPerYear) => {
  const n = Number(visitsPerYear || 0);
  if (n === 12) return 'Monthly (12 visits/yr)';
  if (n === 4) return 'Quarterly (4 visits/yr)';
  if (n === 2) return 'Half-Yearly (2 visits/yr)';
  if (n === 1) return 'One-Time (1 visit/yr)';
  if (n > 0) return `${n} visits/yr`;
  return '—';
};

export const formatDiscountLabel = (discountType, discountValue) => {
  const val = Number(discountValue || 0);
  if (!discountType || discountType === 'none' || val <= 0) return 'No discount';
  if (discountType === 'percentage') return `${val}% off`;
  return `₹${val.toLocaleString('en-IN')} off`;
};

export const mapApiPlan = (item) => {
  const policy = item.reschedule_policy || {};
  const visits = Number(item.service_frequency_per_year ?? 12);

  return {
    rawId: item.id,
    id: `PLAN-${item.id}`,
    name: item.name || '—',
    code: item.code || '',
    description: item.description || '',
    category: capitalize(item.category, 'Residential'),
    categoryRaw: item.category || 'residential',
    ratePerPanel: Number(item.rate_per_panel ?? 0),
    billingBasisRaw: item.billing_basis || 'per_panel_per_month',
    billingBasis:
      BILLING_BASIS_LABELS[item.billing_basis] || capitalize(item.billing_basis, 'Per Panel / Month'),
    billingFrequencyRaw: item.billing_frequency || 'annual',
    billingFrequency:
      BILLING_FREQUENCY_LABELS[item.billing_frequency] || capitalize(item.billing_frequency, 'Annual'),
    serviceFrequencyPerYear: visits,
    serviceFrequency: formatServiceFrequency(visits),
    durationMonths: Number(item.duration_months ?? 12),
    minCharge: Number(item.min_charge ?? 0),
    minPanels: Number(item.min_panels ?? 1),
    taxPercent: Number(item.tax_percent ?? 0),
    discountType: item.discount_type || 'none',
    discountValue: Number(item.discount_value ?? 0),
    discountLabel: formatDiscountLabel(item.discount_type, item.discount_value),
    inclusions: Array.isArray(item.inclusions) ? item.inclusions : [],
    exclusions: Array.isArray(item.exclusions) ? item.exclusions : [],
    eligibleAreas: Array.isArray(item.eligible_areas) ? item.eligible_areas : [],
    reschedulePolicy: {
      cutoff_hours: Number(policy.cutoff_hours ?? 24),
      max_reschedules_per_month: Number(policy.max_reschedules_per_month ?? 2),
      notes: policy.notes || '',
    },
    cancellationPolicy: item.cancellation_policy || '',
    renewalTerms: item.renewal_terms || '',
    effectiveFrom: item.effective_from || '',
    effectiveTo: item.effective_to || '',
    isDefault: Boolean(item.is_default),
    status: capitalize(item.status, 'Active'),
    statusRaw: item.status || 'active',
    createdAt: formatDate(item.created_at),
    updatedAt: formatDate(item.updated_at),
    createdAtIso: item.created_at || '',
    updatedAtIso: item.updated_at || '',
  };
};