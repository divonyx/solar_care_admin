import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Loader2, MessageSquareWarning, Save } from 'lucide-react';
import Card from '../../../UI/Card';
import Loader from '../../../UI/Loader';
import StatusBadge from '../../../UI/StatusBadge';
import { getSettingsGroup, updateSettingsGroup } from '../../../Redux/Services/settingsServices';
import { fieldInputCls } from './settingsUtils';
import { useTranslation } from '../../../../i18n/languageContextValue';

const PRIORITY_FIELDS = [
  { key: 'urgent', label: 'Urgent Priority' },
  { key: 'high', label: 'High Priority' },
  { key: 'medium', label: 'Medium Priority' },
  { key: 'low', label: 'Low Priority' },
];

const ComplaintSettingsSection = () => {
  const { t } = useTranslation();
  const [complaintsCfg, setComplaintsCfg] = useState({
    reopen_window_days: 7,
    sla_hours: { urgent: 4, high: 12, medium: 24, low: 48 },
    auto_escalate_on_sla_breach: true,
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
        const res = await getSettingsGroup('complaints', controller.signal);
        if (controller.signal.aborted) return;
        const data = res?.data || {};
        setComplaintsCfg((prev) => ({
          ...prev,
          reopen_window_days: Number(data.reopen_window_days ?? prev.reopen_window_days),
          sla_hours: {
            urgent: Number(data.sla_hours?.urgent ?? prev.sla_hours.urgent),
            high: Number(data.sla_hours?.high ?? prev.sla_hours.high),
            medium: Number(data.sla_hours?.medium ?? prev.sla_hours.medium),
            low: Number(data.sla_hours?.low ?? prev.sla_hours.low),
          },
          auto_escalate_on_sla_breach:
            data.auto_escalate_on_sla_breach !== undefined
              ? Boolean(data.auto_escalate_on_sla_breach)
              : prev.auto_escalate_on_sla_breach,
        }));
        if (res?.updated_at) setUpdatedAt(res.updated_at);
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        const msg = err.response?.data?.message || err.message || t('settings.complaints.errLoad');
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
    if (Number(complaintsCfg.reopen_window_days) < 0 || Number.isNaN(Number(complaintsCfg.reopen_window_days))) {
      errors.reopen_window_days = t('settings.complaints.errReopenNegative');
    }
    PRIORITY_FIELDS.forEach(({ key }) => {
      const val = Number(complaintsCfg.sla_hours?.[key]);
      if (Number.isNaN(val) || val <= 0) {
        errors[`sla_${key}`] = t('settings.complaints.errSlaPositive');
      }
    });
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
        reopen_window_days: Number(complaintsCfg.reopen_window_days),
        sla_hours: {
          urgent: Number(complaintsCfg.sla_hours.urgent),
          high: Number(complaintsCfg.sla_hours.high),
          medium: Number(complaintsCfg.sla_hours.medium),
          low: Number(complaintsCfg.sla_hours.low),
        },
      };
      const res = await updateSettingsGroup('complaints', payload);
      if (res?.data) {
        setComplaintsCfg((prev) => ({
          ...prev,
          reopen_window_days: Number(res.data.reopen_window_days ?? payload.reopen_window_days),
          sla_hours: {
            urgent: Number(res.data.sla_hours?.urgent ?? payload.sla_hours.urgent),
            high: Number(res.data.sla_hours?.high ?? payload.sla_hours.high),
            medium: Number(res.data.sla_hours?.medium ?? payload.sla_hours.medium),
            low: Number(res.data.sla_hours?.low ?? payload.sla_hours.low),
          },
          auto_escalate_on_sla_breach:
            res.data.auto_escalate_on_sla_breach !== undefined
              ? Boolean(res.data.auto_escalate_on_sla_breach)
              : prev.auto_escalate_on_sla_breach,
        }));
      }
      if (res?.updated_at) setUpdatedAt(res.updated_at);
      const msg = res?.message || t('settings.complaints.msgUpdated');
      setSuccessMsg(msg);
      toast.success(msg);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('settings.complaints.errUpdate');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      icon={MessageSquareWarning}
      title={t('settings.complaints.title')}
      subtitle={t('settings.complaints.subtitle')}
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
          <Loader size="md" text={t('settings.complaints.loading')} />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.complaints.reopenWindowLabel')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={0}
                  value={complaintsCfg.reopen_window_days}
                  onChange={(e) => {
                    setComplaintsCfg((c) => ({
                      ...c,
                      reopen_window_days: e.target.value
                    }));
                    if (fieldErrors.reopen_window_days)
                      setFieldErrors((prev) => ({
                        ...prev,
                        reopen_window_days: ''
                      }));
                  }}
                  className={fieldInputCls(fieldErrors.reopen_window_days)}
                />
                {fieldErrors.reopen_window_days && <p className="text-xs text-red-600 mt-1">{fieldErrors.reopen_window_days}</p>}
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200/70 px-3.5 py-2.5 flex items-center justify-between gap-2 sm:mt-5">
                <div>
                  <span className="font-semibold text-slate-800 block">{t('settings.complaints.autoEscalateTitle')}</span>
                  <span className="text-[11px] text-slate-500">{t('settings.complaints.autoEscalateNote')}</span>
                </div>
                <StatusBadge
                  status={complaintsCfg.auto_escalate_on_sla_breach ? 'Active' : 'Inactive'}
                  label={complaintsCfg.auto_escalate_on_sla_breach ? t('settings.complaints.enabled') : t('settings.complaints.disabled')}
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t('settings.complaints.slaTitle')}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {PRIORITY_FIELDS.map((item) => (
                  <div key={item.key}>
                    <label className="block font-medium text-slate-700 mb-1">
                      {t(`settings.complaints.priorities.${item.key}`, item.label)} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={complaintsCfg.sla_hours[item.key]}
                      onChange={(e) => {
                        setComplaintsCfg((c) => ({
                          ...c,
                          sla_hours: {
                            ...c.sla_hours,
                            [item.key]: e.target.value
                          },
                        }));
                        if (fieldErrors[`sla_${item.key}`]) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            [`sla_${item.key}`]: ''
                          }));
                        }
                      }}
                      className={fieldInputCls(fieldErrors[`sla_${item.key}`])}
                    />
                    {fieldErrors[`sla_${item.key}`] && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors[`sla_${item.key}`]}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </form>
    </Card>
  );
};

export default ComplaintSettingsSection;