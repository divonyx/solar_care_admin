import { useEffect, useState } from 'react';
import axios from 'axios';
import { Loader2, Send } from 'lucide-react';
import Model from '../../../UI/Model';
import { getCustomers } from '../../../Redux/Services/customerServices';
import {
  NOTIFICATION_CHANNEL_OPTIONS,
  NOTIFICATION_TYPE_OPTIONS,
} from './notificationHelpers';
import { useTranslation } from '../../../../i18n/languageContextValue';

const inputCls = () => `w-full rounded-lg border px-3 py-2 text-sm focus:outline-none border-slate-200 focus:border-[#00397F]`;

const SendNotificationModal = ({
  isOpen,
  submitting = false,
  onClose,
  onSubmit
}) => {
  const { t } = useTranslation();
  const [customers, setCustomers] = useState([]);
  const [loadingCustomers, setLoadingCustomers] = useState(false);

  const [formState, setFormState] = useState({
    user_id: '',
    title: '',
    message: '',
    type: 'upcoming_service_reminder',
    reference: '',
    channels: ['push', 'sms', 'email'],
    scheduled_at: '',
    force: false,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();

    const loadCustomers = async () => {
      setLoadingCustomers(true);
      try {
        const res = await getCustomers({
          page: 1,
          limit: 100
        },
          controller.signal);
        if (!controller.signal.aborted) {
          setCustomers(Array.isArray(res?.data) ? res.data : []);
        }
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
      } finally {
        if (!controller.signal.aborted) setLoadingCustomers(false);
      }
    };

    loadCustomers();
    return () => controller.abort();
  }, [isOpen]);

  const toggleChannel = (value) => {
    setFormState((prev) => {
      const exists = prev.channels.includes(value);
      const next = exists
        ? prev.channels.filter((c) => c !== value)
        : [...prev.channels, value];
      return {
        ...prev,
        channels: next
      };
    });
    if (errors.channels) setErrors((prev) => ({
      ...prev,
      channels: ''
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!formState.user_id) nextErrors.user_id = t('notifications.sendModal.errCustomer');
    if (!formState.title.trim()) nextErrors.title = t('notifications.sendModal.errTitle');
    if (!formState.message.trim()) nextErrors.message = t('notifications.sendModal.errMessage');
    if (formState.channels.length === 0) nextErrors.channels = t('notifications.sendModal.errChannels');

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const payload = {
      user_id: Number(formState.user_id),
      title: formState.title.trim(),
      message: formState.message.trim(),
      type: formState.type,
      reference: formState.reference.trim() || null,
      channels: formState.channels,
      scheduled_at: formState.scheduled_at
        ? new Date(formState.scheduled_at).toISOString()
        : null,
      force: Boolean(formState.force),
    };

    try {
      await onSubmit?.(payload);
    } catch {
      // Toast handled by parent
    }
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={t('notifications.sendModal.title')}
      subtitle={t('notifications.sendModal.subtitle')}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block font-medium text-slate-700 mb-1">
              {t('notifications.sendModal.customerLabel')} <span className="text-red-500">*</span>
            </label>
            <select
              value={formState.user_id}
              onChange={(e) => {
                setFormState((prev) => ({
                  ...prev,
                  user_id: e.target.value
                }));
                if (errors.user_id)
                  setErrors((prev) => ({
                    ...prev,
                    user_id: ''
                  }));
              }}
              disabled={loadingCustomers}
              className={inputCls(errors.user_id)}
            >
              <option value="">
                {loadingCustomers
                  ? t('notifications.sendModal.loadingCustomers')
                  : t('notifications.sendModal.selectCustomer')}
              </option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.phone ? `(${c.phone})` : ''}
                </option>
              ))}
            </select>
            {errors.user_id && <p className="text-xs text-red-600 mt-1">{errors.user_id}</p>}
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">
              {t('notifications.sendModal.typeLabel')}
            </label>
            <select
              value={formState.type}
              onChange={(e) => setFormState((prev) => ({
                ...prev,
                type: e.target.value
              }))}
              className={inputCls(false)}
            >
              {NOTIFICATION_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {t(`notifications.typeOptions.${opt.value}`, opt.label)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-1">
            {t('notifications.sendModal.titleLabel')} <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formState.title}
            onChange={(e) => {
              setFormState((prev) => ({
                ...prev,
                title: e.target.value
              }));
              if (errors.title)
                setErrors((prev) => ({
                  ...prev,
                  title: ''
                }));
            }}
            placeholder={t('notifications.sendModal.titlePlaceholder')}
            className={inputCls(errors.title)}
          />
          {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-1">
            {t('notifications.sendModal.messageLabel')} <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={3}
            value={formState.message}
            onChange={(e) => {
              setFormState((prev) => ({
                ...prev,
                message: e.target.value
              }));
              if (errors.message)
                setErrors((prev) => ({
                  ...prev,
                  message: ''
                }));
            }}
            placeholder={t('notifications.sendModal.messagePlaceholder')}
            className={inputCls(errors.message)}
          />
          {errors.message && <p className="text-xs text-red-600 mt-1">{errors.message}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block font-medium text-slate-700 mb-1">
              {t('notifications.sendModal.referenceLabel')}
            </label>
            <input
              type="text"
              value={formState.reference}
              onChange={(e) => setFormState((prev) => ({
                ...prev,
                reference: e.target.value
              }))}
              placeholder={t('notifications.sendModal.referencePlaceholder')}
              className={inputCls(false)}
            />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">
              {t('notifications.sendModal.scheduleAtLabel')}
            </label>
            <input
              type="datetime-local"
              value={formState.scheduled_at}
              onChange={(e) => setFormState((prev) => ({
                ...prev,
                scheduled_at: e.target.value
              }))}
              className={inputCls(false)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-medium text-slate-700">
            {t('notifications.sendModal.channelsLabel')} <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {NOTIFICATION_CHANNEL_OPTIONS.map((ch) => {
              const checked = formState.channels.includes(ch.value);
              return (
                <button
                  key={ch.value}
                  type="button"
                  onClick={() => toggleChannel(ch.value)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${checked
                    ? 'bg-[#00397F] border-[#00397F] text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'}`}
                >
                  {t(`notifications.channelOptions.${ch.value}`, ch.label)}
                </button>
              );
            })}
          </div>
          {errors.channels && <p className="text-xs text-red-600">{errors.channels}</p>}
        </div>

        <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={formState.force}
            onChange={(e) => setFormState((prev) => ({
              ...prev,
              force: e.target.checked
            }))}
            className="rounded border-slate-300 text-[#00397F] focus:ring-[#00397F]"
          />
          <span>{t('notifications.sendModal.forceLabel')}</span>
        </label>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
          >
            {t('notifications.sendModal.cancel')}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] disabled:opacity-60 px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>
              {submitting
                ? t('notifications.sendModal.sending')
                : t('notifications.sendModal.sendBtn')}
            </span>
          </button>
        </div>
      </form>
    </Model>
  );
};

export default SendNotificationModal;