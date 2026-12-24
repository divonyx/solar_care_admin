const COLOR_THEMES = {
  emerald: {
    iconBg: 'bg-blue-50 text-[#00397F]',
    stroke: '#00397F',
    fill: '#60A5FA',
  },
  sky: {
    iconBg: 'bg-sky-50 text-sky-600',
    stroke: '#0284C7',
    fill: '#38BDF8',
  },
  amber: {
    iconBg: 'bg-amber-50 text-amber-600',
    stroke: '#D97706',
    fill: '#FBBF24',
  },
  violet: {
    iconBg: 'bg-violet-50 text-violet-600',
    stroke: '#7C3AED',
    fill: '#A78BFA',
  },
  rose: {
    iconBg: 'bg-rose-50 text-rose-600',
    stroke: '#E11D48',
    fill: '#FB7185',
  },
};

const StatCard = ({
  title,
  value,
  trend,
  trendDirection = 'up',
  subtitle,
  icon: Icon,
  color = 'emerald',
  sparkline,
  variant = 'default',
  onClick,
  className = '',
}) => {
  const theme = COLOR_THEMES[color] || COLOR_THEMES.emerald;
  const isPositive = trendDirection !== 'down';
  const Wrapper = onClick ? 'button' : 'div';
  const hasSparkline = Array.isArray(sparkline) && sparkline.length > 1;

  let sparklinePaths = null;
  if (hasSparkline) {
    const max = Math.max(...sparkline);
    const min = Math.min(...sparkline);
    const range = max - min || 1;
    const width = 120;
    const height = 34;

    const coords = sparkline.map((val, idx) => {
      const x = (idx / Math.max(sparkline.length - 1, 1)) * width;
      const y = height - ((val - min) / range) * (height - 6) - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    const linePath = `M ${coords.join(' L ')}`;
    sparklinePaths = {
      linePath,
      areaPath: `${linePath} L ${width},${height} L 0,${height} Z`,
    };
  }

  if (variant === 'compact') {
    return (
      <Wrapper
        type={onClick ? 'button' : undefined}
        onClick={onClick}
        className={`w-full text-left bg-white rounded-xl border border-slate-200/80 p-3.5 flex flex-col justify-between shadow-[0_1px_2px_rgba(15,23,42,0.02)] ${onClick ? 'hover:border-blue-300 transition-colors cursor-pointer' : ''} ${className}`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-medium text-slate-500 truncate">{title}</span>
          {Icon && (
            <span
              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${theme.iconBg}`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          )}
        </div>
        <div className="mt-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg sm:text-xl font-bold text-slate-900">{value}</span>
            {trend && (
              <span
                className={`text-[11px] font-semibold ${isPositive ? 'text-[#00397F]' : 'text-rose-600'}`}
              >
                {isPositive ? '↑' : '↓'} {trend}
              </span>
            )}
          </div>
          {subtitle && (
            <div className="text-[11px] text-slate-400 mt-0.5 truncate">{subtitle}</div>
          )}
        </div>
      </Wrapper>
    );
  }

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left bg-white rounded-xl border border-slate-200/80 p-4 ${hasSparkline ? 'pb-2' : 'pb-4'
        } shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden ${onClick ? 'hover:border-blue-300 transition-colors cursor-pointer' : ''} ${className}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {Icon && (
          <span
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${theme.iconBg}`}
          >
            <Icon className="w-5 h-5" aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-slate-500 truncate">{title}</p>
          <div className="mt-0.5 flex items-baseline gap-2 flex-wrap">
            <span className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
              {value}
            </span>
            {trend && (
              <span
                className={`text-xs font-semibold ${isPositive ? 'text-[#00397F]' : 'text-rose-600'}`}
              >
                {isPositive ? '↑' : '↓'} {trend}
              </span>
            )}
          </div>
          {subtitle && <p className="text-[11px] text-slate-400 mt-0.5 truncate">{subtitle}</p>}
        </div>
      </div>

      {sparklinePaths && (
        <div className="mt-2 -mx-4">
          <svg viewBox="0 0 120 34" className="w-full h-9 overflow-visible" aria-hidden="true">
            <path d={sparklinePaths.areaPath} fill={theme.fill} opacity="0.2" />
            <path
              d={sparklinePaths.linePath}
              fill="none"
              stroke={theme.stroke}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </Wrapper>
  );
};

export default StatCard;