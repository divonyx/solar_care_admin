const SIZE_CLASSES = {
  sm: {
    ring: 'w-5 h-5 border-2',
    text: 'text-xs',
    gap: 'gap-2',
  },
  md: {
    ring: 'w-9 h-9 border-[3px]',
    text: 'text-xs sm:text-sm',
    gap: 'gap-2.5',
  },
  lg: {
    ring: 'w-12 h-12 border-4',
    text: 'text-sm',
    gap: 'gap-3',
  },
};

const Loader = ({
  size = 'md',
  text = 'Loading...',
  variant = 'section',
  className = '',
}) => {
  const cfg = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  const content = (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex flex-col items-center justify-center ${cfg.gap} ${className}`}
    >
      <div className="relative flex items-center justify-center">
        <span
          className={`${cfg.ring} rounded-full border-blue-100 border-t-[#00397F] animate-spin`}
        />
      </div>
      {text && (
        <span className={`${cfg.text} font-medium text-slate-600 tracking-wide`}>
          {text}
        </span>
      )}
    </div>
  );

  if (variant === 'fullScreen') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/75 backdrop-blur-[2px]">
        {content}
      </div>
    );
  }

  if (variant === 'overlay') {
    return (
      <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 backdrop-blur-[1px] rounded-b-xl">
        {content}
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <span
        role="status"
        aria-live="polite"
        className={`inline-flex items-center gap-2 ${className}`}
      >
        <span
          className={`${cfg.ring} rounded-full border-blue-100 border-t-[#00397F] animate-spin shrink-0`}
        />
        {text && <span className={`${cfg.text} font-medium text-slate-600`}>{text}</span>}
      </span>
    );
  }

  return <div className="w-full flex items-center justify-center py-6">{content}</div>;
};

export default Loader;