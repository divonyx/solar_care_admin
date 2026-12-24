import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MoreHorizontal } from 'lucide-react';

const TONE_CLASSES = {
  default: 'text-slate-700 hover:bg-slate-50 hover:text-slate-900',
  info: 'text-sky-700 hover:bg-sky-50',
  success: 'text-[#00397F] hover:bg-blue-50',
  warning: 'text-amber-700 hover:bg-amber-50',
  danger: 'text-rose-600 hover:bg-rose-50',
};

const ICON_TONE_CLASSES = {
  default: 'text-slate-500',
  info: 'text-sky-600',
  success: 'text-[#00397F]',
  warning: 'text-amber-600',
  danger: 'text-rose-600',
};

/**
 * Reusable three-dot (...) row action dropdown menu.
 * Renders via a body portal so menus inside overflow-x-auto tables are never clipped.
 */
const ActionMenu = ({
  items = [],
  label = 'Row actions',
  buttonClassName = '',
  menuWidthClass = 'min-w-[185px]',
}) => {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, right: 0, bottom: undefined });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const visibleItems = items.filter((item) => item && !item.hidden);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleClose = () => setOpen(false);
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('scroll', handleClose, true);
    window.addEventListener('resize', handleClose);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('scroll', handleClose, true);
      window.removeEventListener('resize', handleClose);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (visibleItems.length === 0) return null;

  const handleToggle = (e) => {
    e.stopPropagation();
    if (open) {
      setOpen(false);
      return;
    }

    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const estimatedHeight = Math.min(visibleItems.length * 38 + 20, 320);
      const shouldOpenUp =
        rect.bottom + estimatedHeight > window.innerHeight - 12 &&
        rect.top > estimatedHeight;

      setCoords({
        top: shouldOpenUp ? undefined : rect.bottom + 6,
        bottom: shouldOpenUp ? window.innerHeight - rect.top + 6 : undefined,
        right: Math.max(8, window.innerWidth - rect.right),
      });
    }

    setOpen(true);
  };

  return (
    <div className="inline-flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
      <button
        ref={triggerRef}
        type="button"
        title={label}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={handleToggle}
        className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors cursor-pointer ${
          open
            ? 'border-blue-200 bg-blue-50 text-[#00397F]'
            : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100 hover:border-slate-200/80'
        } ${buttonClassName}`}
      >
        <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{
              position: 'fixed',
              top: coords.top,
              bottom: coords.bottom,
              right: coords.right,
            }}
            onClick={(e) => e.stopPropagation()}
            className={`z-[90] ${menuWidthClass} rounded-xl border border-slate-200/90 bg-white py-1.5 shadow-[0_12px_32px_rgba(15,23,42,0.14)]`}
          >
            {visibleItems.map((item, idx) => {
              const Icon = item.icon;
              const tone = item.tone || 'default';
              return (
                <div key={item.key || item.label || idx}>
                  {item.divider && idx > 0 && (
                    <div className="my-1 border-t border-slate-100" />
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (item.disabled) return;
                      setOpen(false);
                      item.onClick?.();
                    }}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-xs sm:text-[13px] font-medium transition-colors ${
                      item.disabled
                        ? 'opacity-45 cursor-not-allowed text-slate-400'
                        : `cursor-pointer ${TONE_CLASSES[tone] || TONE_CLASSES.default}`
                    }`}
                  >
                    {Icon && (
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          item.disabled
                            ? 'text-slate-400'
                            : ICON_TONE_CLASSES[tone] || ICON_TONE_CLASSES.default
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{item.label}</span>
                  </button>
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
};

export default ActionMenu;
