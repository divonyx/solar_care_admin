import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Trash2 } from 'lucide-react';
import Model from './Model';

const VARIANT_STYLES = {
  danger: {
    icon: Trash2,
    iconBg: 'bg-rose-50 text-rose-600',
    button: 'bg-rose-600 hover:bg-rose-700 text-white',
  },
  warning: {
    icon: AlertTriangle,
    iconBg: 'bg-amber-50 text-amber-600',
    button: 'bg-amber-600 hover:bg-amber-700 text-white',
  },
  success: {
    icon: CheckCircle2,
    iconBg: 'bg-blue-50 text-[#00397F]',
    button: 'bg-[#00397F] hover:bg-[#002B61] text-white',
  },
  primary: {
    icon: Info,
    iconBg: 'bg-sky-50 text-sky-600',
    button: 'bg-sky-600 hover:bg-sky-700 text-white',
  },
};

const ConfirmModel = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  description,
  variant = 'danger',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  loading = false,
  showReasonInput = false,
  reasonLabel = 'Reason / Audit Note',
  reasonPlaceholder = 'Enter reason...',
  reasonRequired = false,
}) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.danger;
  const Icon = style.icon;

  const handleConfirm = () => {
    if (showReasonInput && reasonRequired && !reason.trim()) {
      setError('Please enter a reason to continue.');
      return;
    }
    setError('');
    onConfirm?.(reason.trim());
  };

  return (
    <Model isOpen={isOpen} onClose={onClose} size="md" noPadding>
      <div className="p-5 space-y-4">
        <div className="flex items-start gap-3">
          <span
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${style.iconBg}`}
          >
            <Icon className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-slate-900">{title}</h2>
            {description && (
              <p className="text-xs sm:text-[13px] text-slate-500 mt-1">{description}</p>
            )}
          </div>
        </div>

        {showReasonInput && (
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {reasonLabel}
              {reasonRequired && <span className="text-rose-500 ml-0.5">*</span>}
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError('');
              }}
              placeholder={reasonPlaceholder}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-[#00397F] focus:outline-none"
            />
            {error && <p className="text-xs text-rose-600 mt-1">{error}</p>}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleConfirm}
            className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer ${style.button}`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </Model>
  );
};

export default ConfirmModel;