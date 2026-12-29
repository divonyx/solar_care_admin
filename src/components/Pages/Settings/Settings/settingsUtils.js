export const formatUpdatedAt = (iso) => {
  if (!iso) return 'Not updated yet';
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

export const formatEnumLabel = (val) => {
  if (!val) return '—';
  return String(val)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

export const fieldInputCls = (hasError, extra = '') =>
  `w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${hasError
    ? 'border-red-500 focus:border-red-500'
    : 'border-slate-200 focus:border-[#00397F]'
    } ${extra}`.trim();