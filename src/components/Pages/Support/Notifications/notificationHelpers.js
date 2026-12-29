export const NOTIFICATION_CHANNEL_OPTIONS = [
  {
    value: 'push',
    label: 'Push'
  },
  {
    value: 'sms',
    label: 'SMS'
  },
  {
    value: 'email',
    label: 'Email'
  },
  {
    value: 'whatsapp',
    label: 'WhatsApp'
  },
];

export const NOTIFICATION_STATUS_OPTIONS = [
  {
    value: 'sent',
    label: 'Sent'
  },
  {
    value: 'failed',
    label: 'Failed'
  },
  {
    value: 'scheduled',
    label: 'Scheduled'
  },
];

export const NOTIFICATION_TYPE_OPTIONS = [
  {
    value: 'upcoming_service_reminder',
    label: 'Upcoming Service Reminder'
  },
  {
    value: 'service_completed',
    label: 'Service Completed'
  },
  {
    value: 'technician_en_route',
    label: 'Technician En-route'
  },
  {
    value: 'invoice_notification',
    label: 'Invoice Notification'
  },
  {
    value: 'payment_failure',
    label: 'Payment Failure'
  },
  {
    value: 'subscription_renewal_reminder',
    label: 'Subscription Renewal Reminder'
  },
  {
    value: 'complaint_status_update',
    label: 'Complaint Status Update'
  },
  {
    value: 'complaint_chat_reply',
    label: 'Complaint Chat Reply'
  },
  {
    value: 'general',
    label: 'General Alert'
  },
];

const formatEnum = (val, options, fallback = '—') => {
  if (!val) return fallback;
  const key = String(val).toLowerCase();
  const match = options.find((opt) => opt.value === key);
  if (match) return match.label;
  return String(val)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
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

export const mapApiNotification = (item) => {
  const customer = item.customer || {};
  const channelRaw = String(item.channel || 'push').toLowerCase();
  const statusRaw = String(item.status || 'sent').toLowerCase();
  const recipientTarget =
    channelRaw === 'email'
      ? customer.email || customer.phone || '—'
      : customer.phone || customer.email || '—';

  return {
    rawId: item.id,
    id: item.notification_id || `NTF-${item.id}`,
    userId: item.user_id ?? customer.id ?? null,
    title: item.title || '—',
    message: item.message || '',
    typeRaw: item.type || 'general',
    type: formatEnum(item.type, NOTIFICATION_TYPE_OPTIONS, 'General'),
    relatedRef: item.reference || '',
    channelRaw,
    channel: formatEnum(channelRaw, NOTIFICATION_CHANNEL_OPTIONS, 'Push'),
    statusRaw,
    status: formatEnum(statusRaw, NOTIFICATION_STATUS_OPTIONS, 'Sent'),
    failureReason: item.failure_reason || '',
    scheduledAt: item.scheduled_at ? formatDateTime(item.scheduled_at) : null,
    sentDate: item.sent_at
      ? formatDateTime(item.sent_at)
      : item.scheduled_at
        ? `Scheduled: ${formatDateTime(item.scheduled_at)}`
        : '—',
    createdDate: formatDate(item.created_at),
    createdAtFull: formatDateTime(item.created_at),
    isRead: Boolean(item.is_read),
    readAt: item.read_at ? formatDateTime(item.read_at) : null,
    customerName: customer.name || (item.user_id ? `Customer #${item.user_id}` : '—'),
    customerPhone: customer.phone || '',
    customerEmail: customer.email || '',
    recipientTarget,
  };
};