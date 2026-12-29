import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  Headphones,
  Loader2, Save,
} from 'lucide-react';
import Card from '../../../UI/Card';
import Loader from '../../../UI/Loader';
import {
  getSupportInfo,
  updateSupportInfo,
} from '../../../Redux/Services/supportServices';
import { fieldInputCls } from './settingsUtils';
import { useTranslation } from '../../../../i18n/languageContextValue';

const SupportInfoSection = () => {
  const { t } = useTranslation();
  const [supportInfo, setSupportInfo] = useState({
    support_hours: '',
    helpline: '',
    support_email: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const controller = new AbortController();

    const loadSupportInfo = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getSupportInfo(controller.signal);
        if (controller.signal.aborted) return;
        const data = res?.data || {};
        setSupportInfo({
          support_hours: data.support_hours ?? '',
          helpline: data.helpline ?? '',
          support_email: data.support_email ?? '',
        });
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        const msg = err.response?.data?.message || err.message || t('settings.support.errLoad');
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadSupportInfo();
    return () => controller.abort();
  }, [refreshKey, t]);

  const validate = () => {
    const errors = {};
    if (!supportInfo.support_hours.trim()) {
      errors.support_hours = t('settings.support.errSupportHours');
    }
    if (!supportInfo.helpline.trim()) {
      errors.helpline = t('settings.support.errHelpline');
    }
    if (!supportInfo.support_email.trim()) {
      errors.support_email = t('settings.support.errSupportEmail');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportInfo.support_email.trim())) {
      errors.support_email = t('settings.support.errValidEmail');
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
        support_hours: supportInfo.support_hours.trim(),
        helpline: supportInfo.helpline.trim(),
        support_email: supportInfo.support_email.trim(),
      };
      const res = await updateSupportInfo(payload);
      if (res?.data) {
        setSupportInfo({
          support_hours: res.data.support_hours ?? payload.support_hours,
          helpline: res.data.helpline ?? payload.helpline,
          support_email: res.data.support_email ?? payload.support_email,
        });
      }
      const msg = res?.message || t('settings.support.msgUpdated');
      setSuccessMsg(msg);
      toast.success(msg);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('settings.support.errUpdate');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (key, value) => {
    setSupportInfo((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  return (
    <Card
      icon={Headphones}
      title={t('settings.support.title')}
      subtitle={t('settings.support.subtitle')}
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
          <Loader size="md" text={t('settings.support.loading')} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block font-medium text-slate-700 mb-1">
                {t('settings.support.supportHoursLabel')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={supportInfo.support_hours}
                onChange={(e) => handleChange('support_hours', e.target.value)}
                placeholder={t('settings.support.supportHoursPlaceholder')}
                className={fieldInputCls(fieldErrors.support_hours)}
              />
              {fieldErrors.support_hours && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.support_hours}</p>
              )}
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                {t('settings.support.helplineLabel')} <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={supportInfo.helpline}
                onChange={(e) => handleChange('helpline', e.target.value)}
                placeholder={t('settings.support.helplinePlaceholder')}
                className={fieldInputCls(fieldErrors.helpline)}
              />
              {fieldErrors.helpline && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.helpline}</p>
              )}
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                {t('settings.support.supportEmailLabel')} <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={supportInfo.support_email}
                onChange={(e) => handleChange('support_email', e.target.value)}
                placeholder={t('settings.support.supportEmailPlaceholder')}
                className={fieldInputCls(fieldErrors.support_email)}
              />
              {fieldErrors.support_email && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.support_email}</p>
              )}
            </div>
          </div>
        )}
      </form>
    </Card>
  );
};

export default SupportInfoSection;