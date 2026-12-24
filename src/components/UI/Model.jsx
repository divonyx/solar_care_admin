import { useEffect } from 'react';
import { X } from 'lucide-react';

const SIZE_CLASSES = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-2xl',
    '2xl': 'max-w-4xl',
};


const Model = ({
    isOpen,
    onClose,
    title,
    subtitle,
    headerIcon: HeaderIcon,
    headerActions,
    footer,
    size = 'lg',
    closeOnBackdrop = true,
    noPadding = false,
    className = '',
    children,
}) => {

    useEffect(() => {
        if (!isOpen) return undefined;
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                onClose?.();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.lg;
    const hasHeader = Boolean(title || subtitle || HeaderIcon || headerActions);

    return (
        <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[1px] p-3 sm:p-4"
            onClick={closeOnBackdrop ? onClose : undefined}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className={`w-full ${sizeClass} bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col ${className}`}
            >
                {hasHeader && (
                    <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3 shrink-0">
                        <div className="flex items-start gap-2.5 min-w-0">
                            {HeaderIcon && (
                                <span className="w-9 h-9 rounded-xl bg-blue-50 text-[#00397F] flex items-center justify-center shrink-0">
                                    <HeaderIcon className="w-4 h-4" aria-hidden="true" />
                                </span>
                            )}
                            <div className="min-w-0">
                                {title && (
                                    <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug truncate">
                                        {title}
                                    </h2>
                                )}
                                {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                            {headerActions}
                            {onClose && (
                                <button
                                    type="button"
                                    aria-label="Close modal"
                                    onClick={onClose}
                                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            )}
                        </div>
                    </div>
                )}

                <div className={`flex-1 overflow-y-auto ${noPadding ? '' : 'p-5'}`}>{children}</div>

                {footer && (
                    <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/70 shrink-0">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Model