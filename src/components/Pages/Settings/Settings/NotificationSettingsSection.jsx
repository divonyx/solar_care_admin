import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Bell, Loader2, Plus, Save, X } from 'lucide-react';
import Card from '../../../UI/Card';
import Loader from '../../../UI/Loader';
import StatusBadge from '../../../UI/StatusBadge';
import { getSettingsGroup, updateSettingsGroup } from '../../../Redux/Services/settingsServices';
import { fieldInputCls } from './settingsUtils';
import { useTranslation } from '../../../../i18n/languageContextValue';

const CHANNELS = [
  {
    key: 'push_enabled',
    title: 'Push Notifications',
    desc: 'Enable Customer & Technician App push alerts'
  },
  {
    key: 'sms_enabled',
    title: 'SMS Alerts',
    desc: 'Enable OTP & fallback SMS alerts'
  },
  {
    key: 'email_enabled',
    title: 'Email Alerts',
    desc: 'Enable invoice, receipt & report emails'
  },
  {
    key: 'whatsapp_enabled',
    title: 'WhatsApp Alerts',
    desc: 'Enable WhatsApp reminder templates'
  },
];

const NotificationSettingsSection = () => {
  const { t } = useTranslation();
  const [notifCfg, setNotifCfg] = useState({
    push_enabled: true,
    sms_enabled: true,
    email_enabled: true,
    whatsapp_enabled: false,
    upcoming_visit_reminder_hours: 24,
    renewal_reminder_days: [30, 15, 7],
    newReminderDay: '',
  });
  const [updatedAt, setUpdatedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const controller = new AbortController();

    const loadSettings = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getSettingsGroup('notifications', controller.signal);
        if (controller.signal.aborted) return;
        const data = res?.data || {};
        setNotifCfg((prev) => ({
          ...prev,
          push_enabled: data.push_enabled !== undefined ? Boolean(data.push_enabled) : prev.push_enabled,
          sms_enabled: data.sms_enabled !== undefined ? Boolean(data.sms_enabled) : prev.sms_enabled,
          email_enabled: data.email_enabled !== undefined ? Boolean(data.email_enabled) : prev.email_enabled,
          whatsapp_enabled: data.whatsapp_enabled !== undefined ? Boolean(data.whatsapp_enabled) : prev.whatsapp_enabled,
          upcoming_visit_reminder_hours: Number(data.upcoming_visit_reminder_hours ?? prev.upcoming_visit_reminder_hours),
          renewal_reminder_days: Array.isArray(data.renewal_reminder_days)
            ? data.renewal_reminder_days.map(Number).filter((n) => !Number.isNaN(n))
            : prev.renewal_reminder_days,
        }));
        if (res?.updated_at) setUpdatedAt(res.updated_at);
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        const msg = err.response?.data?.message || err.message || t('settings.notifications.errLoad');
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadSettings();
    return () => controller.abort();
  }, [refreshKey, t]);

  const validate = () => {
    const errors = {};
    if (Number(notifCfg.upcoming_visit_reminder_hours) <= 0 || Number.isNaN(Number(notifCfg.upcoming_visit_reminder_hours))) {
      errors.upcoming_visit_reminder_hours = t('settings.notifications.errReminderPositive');
    }
    if (!Array.isArray(notifCfg.renewal_reminder_days) || notifCfg.renewal_reminder_days.length === 0) {
      errors.renewal_reminder_days = t('settings.notifications.errRenewalEmpty');
    }
    return errors;
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    setSuccessMsg('');
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setErrorMsg('');
    setSaving(true);
    try {
      const payload = {
        push_enabled: Boolean(notifCfg.push_enabled),
        sms_enabled: Boolean(notifCfg.sms_enabled),
        email_enabled: Boolean(notifCfg.email_enabled),
        whatsapp_enabled: Boolean(notifCfg.whatsapp_enabled),
        upcoming_visit_reminder_hours: Number(notifCfg.upcoming_visit_reminder_hours),
        renewal_reminder_days: [...notifCfg.renewal_reminder_days]
          .map(Number)
          .filter((n) => !Number.isNaN(n) && n > 0)
          .sort((a, b) => b - a),
      };
      const res = await updateSettingsGroup('notifications', payload);
      if (res?.data) {
        setNotifCfg((prev) => ({
          ...prev,
          push_enabled: Boolean(res.data.push_enabled ?? payload.push_enabled),
          sms_enabled: Boolean(res.data.sms_enabled ?? payload.sms_enabled),
          email_enabled: Boolean(res.data.email_enabled ?? payload.email_enabled),
          whatsapp_enabled: Boolean(res.data.whatsapp_enabled ?? payload.whatsapp_enabled),
          upcoming_visit_reminder_hours: Number(res.data.upcoming_visit_reminder_hours ?? payload.upcoming_visit_reminder_hours),
          renewal_reminder_days: Array.isArray(res.data.renewal_reminder_days)
            ? res.data.renewal_reminder_days.map(Number)
            : payload.renewal_reminder_days,
        }));
      }
      if (res?.updated_at) setUpdatedAt(res.updated_at);
      const msg = res?.message || t('settings.notifications.msgUpdated');
      setSuccessMsg(msg);
      toast.success(msg);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('settings.notifications.errUpdate');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleAddDay = () => {
    const val = Number(notifCfg.newReminderDay);
    if (!val || Number.isNaN(val) || val <= 0) {
      setFieldErrors((prev) => ({
        ...prev,
        renewal_reminder_days: t('settings.notifications.errValidDays')
      }));
      return;
    }
    setNotifCfg((n) => ({
      ...n,
      renewal_reminder_days: [...new Set([...n.renewal_reminder_days, Math.floor(val)])].sort((a, b) => b - a),
      newReminderDay: '',
    }));
    if (fieldErrors.renewal_reminder_days)
      setFieldErrors((prev) => ({
        ...prev,
        renewal_reminder_days: ''
      }));
  };

  return (
    <Card
      icon={Bell}
      title={t('settings.notifications.title')}
      subtitle={t('settings.notifications.subtitle')}
      action={
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={loading || saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] disabled:opacity-60 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saving ? t('settings.saving') : t('settings.saveBtn')}</span>
          </button>
        </div>
      }
    >
      <form
        onSubmit={handleSave}
        noValidate
        className="space-y-4 text-xs"
      >
        {loading ? (
          <Loader size="md" text={t('settings.notifications.loading')} />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {CHANNELS.map((channel) => (
                <label
                  key={channel.key}
                  className="rounded-xl border border-slate-200/80 bg-white hover:border-blue-200 p-4 flex items-start justify-between gap-3 cursor-pointer transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">
                        {t(`settings.notifications.channels.${channel.key}.title`, channel.title)}
                      </span>
                      <StatusBadge status={notifCfg[channel.key] ? 'Active' : 'Inactive'} />
                    </div>
                    <p className="text-slate-500">
                      {t(`settings.notifications.channels.${channel.key}.desc`, channel.desc)}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(notifCfg[channel.key])}
                    onChange={(e) => setNotifCfg((n) => ({ ...n, [channel.key]: e.target.checked }))}
                    className="mt-1 rounded border-slate-300 text-[#00397F] focus:ring-[#00397F]"
                  />
                </label>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.notifications.upcomingReminder')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  value={notifCfg.upcoming_visit_reminder_hours}
                  onChange={(e) => {
                    setNotifCfg((n) => ({
                      ...n,
                      upcoming_visit_reminder_hours: e.target.value
                    }));
                    if (fieldErrors.upcoming_visit_reminder_hours) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        upcoming_visit_reminder_hours: ''
                      }));
                    }
                  }}
                  className={fieldInputCls(fieldErrors.upcoming_visit_reminder_hours)}
                />
                {fieldErrors.upcoming_visit_reminder_hours && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.upcoming_visit_reminder_hours}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block font-medium text-slate-700">
                  {t('settings.notifications.renewalReminderDays')} <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {notifCfg.renewal_reminder_days.map((day) => (
                    <span
                      key={day}
                      className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 font-semibold text-[#00397F]"
                    >
                      {day} {day === 1 ? t('settings.notifications.daySingular') : t('settings.notifications.dayPlural')}
                      <button
                        type="button"
                        aria-label={`${t('settings.notifications.removeAria')} ${day}`}
                        onClick={() =>
                          setNotifCfg((n) => ({
                            ...n,
                            renewal_reminder_days: n.renewal_reminder_days.filter((d) => d !== day),
                          }))
                        }
                        className="text-[#00397F] hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2 max-w-xs">
                  <input
                    type="number"
                    min={1}
                    value={notifCfg.newReminderDay}
                    onChange={(e) => {
                      setNotifCfg((n) => ({
                        ...n,
                        newReminderDay: e.target.value
                      }));
                      if (fieldErrors.renewal_reminder_days) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          renewal_reminder_days: ''
                        }));
                      }
                    }}
                    placeholder={t('settings.notifications.dayPlaceholder')}
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-[#00397F] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddDay}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#00397F] hover:bg-[#002B61] text-white px-3 py-1.5 font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> {t('settings.notifications.addBtn')}
                  </button>
                </div>
                {fieldErrors.renewal_reminder_days && (
                  <p className="text-xs text-red-600">{fieldErrors.renewal_reminder_days}</p>
                )}
              </div>
            </div>
          </>
        )}
      </form>
    </Card>
  );
};

export default NotificationSettingsSection;