import { useEffect } from 'react';
import { X } from 'lucide-react';

const SIDE_SIZE_CLASSES = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-3xl',
};


const SideModel = ({
    isOpen,
    onClose,
    title,
    subtitle,
    headerContent,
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

    const sizeClass = SIDE_SIZE_CLASSES[size] || SIDE_SIZE_CLASSES.lg;

    return (
        <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]"
            onClick={closeOnBackdrop ? onClose : undefined}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className={`w-full ${sizeClass} bg-white h-full shadow-2xl flex flex-col overflow-hidden ${className}`}
            >
                <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3 bg-slate-50/70 shrink-0">
                    {headerContent ? (
                        <div className="min-w-0 flex-1">{headerContent}</div>
                    ) : (
                        <div className="min-w-0 flex-1">
                            {title && (
                                <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">{title}</h2>
                            )}
                            {subtitle && <p className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>}
                        </div>
                    )}

                    <div className="flex items-center gap-1.5 shrink-0">
                        {headerActions}
                        {onClose && (
                            <button
                                type="button"
                                aria-label="Close drawer"
                                onClick={onClose}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 transition-colors cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        )}
                    </div>
                </div>

                <div className={`flex-1 overflow-y-auto ${noPadding ? '' : 'p-5 bg-[#F8FAFC]'}`}>
                    {children}
                </div>

                {footer && (
                    <div className="px-5 py-3.5 border-t border-slate-200 bg-white shrink-0">{footer}</div>
                )}
            </div>
        </div>
    );
}

export default SideModel