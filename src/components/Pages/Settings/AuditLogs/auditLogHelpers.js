export const formatAuditLabel = (val) => {
  if (!val) return '—';
  return String(val)
    .replace(/[._]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

export const formatAuditDateTime = (iso) => {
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

const getActionToneStatus = (action = '') => {
  const lower = String(action).toLowerCase();
  if (
    lower.includes('delete') ||
    lower.includes('reject') ||
    lower.includes('fail') ||
    lower.includes('cancel')
  ) {
    return 'Failed';
  }
  if (
    lower.includes('create') ||
    lower.includes('purchase') ||
    lower.includes('approve') ||
    lower.includes('resolve')
  ) {
    return 'Approved';
  }
  return 'Pending Review';
};

export const mapApiAuditLog = (item) => {
  const actor = item.actor || {};
  return {
    rawId: item.id,
    id: `AUD-${String(item.id).padStart(4, '0')}`,
    actionRaw: item.action || '',
    action: formatAuditLabel(item.action),
    entityTypeRaw: item.entity_type || '',
    entityType: formatAuditLabel(item.entity_type),
    entityId: item.entity_id ?? '—',
    targetId: item.entity_id ? `${formatAuditLabel(item.entity_type)} #${item.entity_id}` : '—',
    actorName: actor.name || `User #${item.actor_id ?? '—'}`,
    actorEmail: actor.email || '',
    actorPhone: actor.phone || '',
    actorRoleRaw: item.actor_role || actor.role?.slug || '',
    actorRole: actor.role?.name || formatAuditLabel(item.actor_role),
    description: item.description || '—',
    oldValue: item.old_value ?? null,
    newValue: item.new_value ?? null,
    ipAddress: item.ip_address || '—',
    userAgent: item.user_agent || '—',
    timestamp: formatAuditDateTime(item.timestamp),
    timestampIso: item.timestamp || '',
    severity: getActionToneStatus(item.action),
  };
};