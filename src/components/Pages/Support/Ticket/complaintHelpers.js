import { resolveMediaUrl } from '../../../../utils/auth';

export const COMPLAINT_STATUS_OPTIONS = [
  {
    value: 'submitted',
    label: 'Submitted'
  },
  {
    value: 'acknowledged',
    label: 'Acknowledged'
  },
  {
    value: 'under_review',
    label: 'Under Review'
  },
  {
    value: 'technician_visit_required',
    label: 'Technician Visit Required'
  },
  {
    value: 'resolved',
    label: 'Resolved'
  },
  {
    value: 'rejected',
    label: 'Rejected'
  },
  {
    value: 'reopened',
    label: 'Reopened'
  },
];

export const COMPLAINT_PRIORITY_OPTIONS = [
  {
    value: 'urgent',
    label: 'Urgent'
  },
  {
    value: 'high',
    label: 'High'
  },
  {
    value: 'medium',
    label: 'Medium'
  },
  {
    value: 'low',
    label: 'Low'
  },
];

export const COMPLAINT_CATEGORY_OPTIONS = [
  {
    value: 'cleaning_quality',
    label: 'Cleaning Quality'
  },
  {
    value: 'missed_visit',
    label: 'Missed Visit'
  },
  {
    value: 'technician_conduct',
    label: 'Technician Conduct'
  },
  {
    value: 'panel_damage',
    label: 'Panel Damage Concern'
  },
  {
    value: 'inverter_issue',
    label: 'Inverter / System Concern'
  },
  {
    value: 'billing_payment',
    label: 'Billing / Payment'
  },
  {
    value: 'scheduling',
    label: 'Scheduling'
  },
  {
    value: 'other',
    label: 'Other'
  },
];

const formatEnum = (val, options, fallback = '—') => {
  if (!val) return fallback;
  const match = options.find((opt) => opt.value === String(val).toLowerCase());
  if (match) return match.label;
  return String(val)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

export const formatComplaintStatus = (val) => formatEnum(val, COMPLAINT_STATUS_OPTIONS, 'Submitted');
export const formatComplaintPriority = (val) => formatEnum(val, COMPLAINT_PRIORITY_OPTIONS, 'Medium');
export const formatComplaintCategory = (val) => formatEnum(val, COMPLAINT_CATEGORY_OPTIONS, 'Other');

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
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getFilename = (pathOrUrl, fallback = 'attachment') => {
  if (!pathOrUrl) return fallback;
  const parts = String(pathOrUrl).split('/');
  return parts[parts.length - 1] || fallback;
};

const isVideoPath = (pathOrUrl = '') => /\.(mp4|webm|mov|avi|mkv)$/i.test(String(pathOrUrl));

const mapAttachments = (paths = [], urls = []) => {
  const source = Array.isArray(paths) && paths.length > 0 ? paths : Array.isArray(urls) ? urls : [];
  return source.map((entry, idx) => ({
    name: getFilename(entry, `Attachment ${idx + 1}`),
    url: resolveMediaUrl(entry || urls?.[idx]),
    kind: isVideoPath(entry || urls?.[idx]) ? 'video' : 'photo',
  }));
};

export const mapApiComplaint = (item) => {
  const customer = item.customer || {};
  const address = item.address || {};
  const installation = item.installation || {};
  const subscription = item.subscription || {};

  const ageHours = Number(item.age_hours ?? 0);
  const ageDays = Number(item.age_days ?? 0);
  const ageLabel = ageDays > 0 ? `${ageDays}d ago` : ageHours > 0 ? `${ageHours}h ago` : 'Just now';

  const timeline = Array.isArray(item.timeline)
    ? item.timeline.map((step) => ({
      status: formatComplaintStatus(step.status),
      action: step.action || '',
      note: step.note || '',
      byName: step.by_name || '',
      byRole: step.by_role || '',
      at: formatDateTime(step.timestamp),
    }))
    : [];

  return {
    rawId: item.id,
    id: item.ticket_number || `CMP-${item.id}`,
    ticketNumber: item.ticket_number || `CMP-${item.id}`,
    subject: item.subject || '—',
    description: item.description || '',
    categoryRaw: item.category || 'other',
    category: formatComplaintCategory(item.category),
    priorityRaw: item.priority || 'medium',
    priority: formatComplaintPriority(item.priority),
    statusRaw: item.status || 'submitted',
    status: formatComplaintStatus(item.status),
    assignedTo: item.assigned_to ?? null,
    assignedStaff: item.assigned_to ? `ID #${item.assigned_to}` : 'Unassigned',
    preferredContactTime: item.preferred_contact_time || '—',
    attachments: mapAttachments(item.attachments, item.attachment_urls),
    supportResponse: item.support_response || '',
    internalNotes: item.internal_notes || '',
    resolutionReason: item.resolution_reason || '',
    resolutionNotes: item.resolution_notes || '',
    resolvedAt: item.resolved_at ? formatDateTime(item.resolved_at) : null,
    reopenedAt: item.reopened_at ? formatDateTime(item.reopened_at) : null,
    reopenReason: item.reopen_reason || '',
    customerConfirmed: Boolean(item.customer_confirmed),
    canReopen: Boolean(item.can_reopen),
    slaTargetHours: item.sla_target_hours ?? null,
    slaDeadline: item.sla_deadline ? formatDateTime(item.sla_deadline) : null,
    isSlaBreached: Boolean(item.is_sla_breached),
    isEscalated: Boolean(item.is_escalated),
    ageDays,
    ageHours,
    ageLabel,
    timeline,
    submittedAt: formatDate(item.created_at),
    createdAt: item.created_at || '',
    updatedAt: item.updated_at || '',
    customerId: customer.id ? `CUST-${String(customer.id).padStart(3, '0')}` : '—',
    customerName: customer.name || '—',
    customerMobile: customer.phone || '—',
    customerEmail: customer.email || '',
    propertyName: address.property_name || address.label || '—',
    propertyAddress: [address.full_address, address.locality, address.city]
      .filter(Boolean)
      .join(', '),
    installationId: installation.id ? `INST-${String(installation.id).padStart(3, '0')}` : '—',
    installationName: installation.installation_name || '',
    subscriptionId:
      subscription.subscription_number ||
      (item.subscription_id ? `SUB-${item.subscription_id}` : '—'),
    planName: subscription.plan_name || '',
  };
};