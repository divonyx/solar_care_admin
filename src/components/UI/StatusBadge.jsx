const VARIANT_CLASSES = {
  success: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    dot: 'bg-emerald-500',
  },
  info: {
    pill: 'bg-sky-50 text-sky-700 border-sky-200/70',
    dot: 'bg-sky-500',
  },
  warning: {
    pill: 'bg-amber-50 text-amber-700 border-amber-200/70',
    dot: 'bg-amber-500',
  },
  danger: {
    pill: 'bg-rose-50 text-rose-700 border-rose-200/70',
    dot: 'bg-rose-500',
  },
  purple: {
    pill: 'bg-violet-50 text-violet-700 border-violet-200/70',
    dot: 'bg-violet-500',
  },
  neutral: {
    pill: 'bg-slate-100 text-slate-700 border-slate-200/80',
    dot: 'bg-slate-400',
  },
};

const STATUS_TO_VARIANT = {
  active: 'success',
  approved: 'success',
  completed: 'success',
  confirmed: 'success',
  resolved: 'success',
  paid: 'success',
  successful: 'success',
  reconciled: 'success',
  sent: 'success',
  verified: 'success',
  pending: 'info',
  open: 'info',
  draft: 'neutral',
  closed: 'neutral',
  refunded: 'purple',
  'partially refunded': 'purple',
  unreconciled: 'warning',
  'not scheduled': 'neutral',
  'on hold': 'warning',
  submitted: 'info',
  upcoming: 'info',
  assigned: 'info',
  accepted: 'info',
  'en route': 'info',
  'arrived at site': 'info',
  'in progress': 'info',
  acknowledged: 'info',
  scheduled: 'warning',
  'reschedule requested': 'warning',
  'pending payment': 'warning',
  'pending review': 'warning',
  'correction requested': 'warning',
  'technician visit required': 'warning',
  'renewal due': 'warning',
  'under review': 'warning',
  medium: 'warning',
  inactive: 'danger',
  blocked: 'danger',
  expired: 'danger',
  failed: 'danger',
  'payment failed': 'danger',
  'safety flagged': 'danger',
  overdue: 'danger',
  missed: 'danger',
  escalated: 'danger',
  rejected: 'danger',
  'unable to complete': 'danger',
  suspended: 'danger',
  cancelled: 'danger',
  high: 'danger',
  reopened: 'purple',
  low: 'neutral',
  none: 'neutral',
};

const StatusBadge = ({
  status,
  label,
  variant,
  showDot = true,
  className = '',
}) => {
  const displayText = label ?? status;
  const resolvedVariant =
    variant ||
    STATUS_TO_VARIANT[String(displayText || '').toLowerCase()] ||
    'neutral';
  const style = VARIANT_CLASSES[resolvedVariant] || VARIANT_CLASSES.neutral;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${style.pill} ${className}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`} aria-hidden="true" />}
      <span>{displayText}</span>
    </span>
  );
}

export default StatusBadge;