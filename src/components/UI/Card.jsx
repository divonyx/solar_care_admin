const Card = ({
  title,
  subtitle,
  icon: Icon,
  action,
  footer,
  noPadding = false,
  className = '',
  children,
}) => {
  const hasHeader = Boolean(title || subtitle || Icon || action);

  return (
    <section
      className={`bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden ${className}`}
    >
      {hasHeader && (
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {Icon && <Icon className="w-4 h-4 text-[#00397F] shrink-0" aria-hidden="true" />}
            <div className="min-w-0">
              {title && (
                <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">{title}</h2>
              )}
              {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}

      <div className={noPadding ? '' : 'p-4 sm:p-5'}>{children}</div>

      {footer && (
        <div className="px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/50">{footer}</div>
      )}
    </section>
  );
}

export default Card;