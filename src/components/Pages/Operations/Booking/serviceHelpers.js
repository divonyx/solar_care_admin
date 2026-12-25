import { resolveMediaUrl } from '../../../../utils/auth';

export const SERVICE_STATUS_OPTIONS = [
  { value: 'not_scheduled', label: 'Not Scheduled' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'reschedule_requested', label: 'Reschedule Requested' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'missed', label: 'Missed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const TIME_SLOT_OPTIONS = [
  '09:00 AM - 11:00 AM',
  '11:00 AM - 01:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
];

export const DEFAULT_CHECKLIST_ITEMS = [
  { item: 'Site safety', status: 'ok', options: ['ok', 'issue'] },
  { item: 'Panel condition', status: 'ok', options: ['ok', 'issue'] },
  { item: 'Cleaning', status: 'completed', options: ['completed', 'pending', 'issue'] },
  { item: 'Inverter status', status: 'normal', options: ['normal', 'warning', 'fault'] },
];

const STATUS_LABELS = {
  not_scheduled: 'Not Scheduled',
  scheduled: 'Scheduled',
  assigned: 'Assigned',
  reschedule_requested: 'Reschedule Requested',
  confirmed: 'Confirmed',
  in_progress: 'In Progress',
  completed: 'Completed',
  missed: 'Missed',
  cancelled: 'Cancelled',
  on_hold: 'On Hold',
};

export const formatServiceStatus = (status) => {
  if (!status) return 'Not Scheduled';
  const key = String(status).toLowerCase();
  return (
    STATUS_LABELS[key] ||
    String(status).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  );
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

const getFilename = (pathOrUrl, fallback = 'photo.jpg') => {
  if (!pathOrUrl) return fallback;
  const parts = String(pathOrUrl).split('/');
  return parts[parts.length - 1] || fallback;
};

const mapPhotoList = (paths = [], urls = [], labelPrefix = 'Photo') => {
  const source = Array.isArray(paths) && paths.length > 0 ? paths : Array.isArray(urls) ? urls : [];
  return source.map((entry, idx) => ({
    label: getFilename(entry, `${labelPrefix} ${idx + 1}`),
    url: resolveMediaUrl(entry || urls?.[idx]),
  }));
};

export const mapApiService = (item) => {
  const customer = item.customer || {};
  const address = item.address || {};
  const installation = item.installation || {};
  const subscription = item.subscription || {};
  const technician = item.technician || null;
  const report = item.report || {};

  const addressLine = [address.full_address, address.locality, address.city, address.state]
    .filter(Boolean)
    .join(', ');

  return {
    rawId: item.id,
    id: item.service_number || `SRV-${item.id}`,
    serviceNumber: item.service_number || `SRV-${item.id}`,
    subscriptionRawId: item.subscription_id || subscription.id || null,
    subscriptionId:
      subscription.subscription_number ||
      (item.subscription_id ? `SUB-${item.subscription_id}` : '—'),
    planName: subscription.plan_name || '—',
    monthIndex: Number(item.month_index ?? 1),
    dueWindowStart: item.due_window_start || '',
    dueWindowEnd: item.due_window_end || '',
    scheduledDate: item.scheduled_date || '',
    scheduledSlot: item.scheduled_slot || '',
    preferredDate: item.preferred_date || '',
    preferredSlot: item.preferred_slot || '',
    bookingDate: item.scheduled_date || item.preferred_date || item.due_window_start || '—',
    slot: item.scheduled_slot || item.preferred_slot || '—',
    technicianRawId: technician?.id || null,
    technicianName: technician?.name || 'Unassigned',
    technicianCode: technician?.technician_code || '',
    technicianPhone: technician?.phone || '',
    technician,
    statusRaw: item.status || 'not_scheduled',
    status: formatServiceStatus(item.status),
    rescheduleCount: Number(item.reschedule_count ?? 0),
    maxReschedules: Number(item.max_reschedules ?? 2),
    reschedulesRemaining: Number(item.reschedules_remaining ?? 0),
    canReschedule: Boolean(item.can_reschedule),
    rescheduleReason: item.reschedule_reason || '',
    missedOrCancelReason: item.missed_or_cancel_reason || '',
    isOverdue: Boolean(item.is_overdue),
    customerRawId: customer.id || item.user_id || null,
    customerId:
      customer.id || item.user_id
        ? `CUST-${String(customer.id || item.user_id).padStart(3, '0')}`
        : '—',
    customerName: customer.name || '—',
    customerMobile: customer.phone || '—',
    customerEmail: customer.email || '',
    addressRawId: address.id || item.address_id || null,
    siteName: address.property_name || address.label || '—',
    propertyAddress: addressLine || '—',
    zone: address.service_zone || address.locality || '—',
    accessInstructions: address.access_instructions || '',
    installationRawId: installation.id || item.installation_id || null,
    installationId:
      installation.id || item.installation_id
        ? `INST-${String(installation.id || item.installation_id).padStart(3, '0')}`
        : '—',
    installationName: installation.installation_name || '',
    category: installation.category
      ? installation.category.charAt(0).toUpperCase() + installation.category.slice(1).toLowerCase()
      : 'Residential',
    panels: Number(installation.panel_count ?? subscription.panel_count ?? 0),
    capacityKw:
      installation.capacity_kw !== undefined && installation.capacity_kw !== null
        ? `${installation.capacity_kw} kW`
        : '—',
    panelMakeModel: installation.panel_make_model || '',
    inverterMakeModel: installation.inverter_make_model || '',
    report: {
      completedAt: report.completed_at ? formatDate(report.completed_at) : null,
      checklist: Array.isArray(report.checklist) ? report.checklist : [],
      beforePhotos: mapPhotoList(report.before_photos, report.before_photo_urls, 'Before'),
      afterPhotos: mapPhotoList(report.after_photos, report.after_photo_urls, 'After'),
      inspectionNotes: report.inspection_notes || '',
      recommendations: report.recommendations || '',
      partsRequired: report.parts_required || '',
      safetyFlag: Boolean(report.safety_flag),
      customerAcknowledged: Boolean(report.customer_acknowledged),
      customerAcknowledgedAt: report.customer_acknowledged_at
        ? formatDate(report.customer_acknowledged_at)
        : null,
    },
    createdAt: formatDate(item.created_at),
    updatedAt: formatDate(item.updated_at),
  };
};