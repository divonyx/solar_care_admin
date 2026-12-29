import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Building2, Loader2, Save } from 'lucide-react';
import Card from '../../../UI/Card';
import Loader from '../../../UI/Loader';
import { getSettingsGroup, updateSettingsGroup } from '../../../Redux/Services/settingsServices';
import { LANGUAGE_LABELS } from '../../../../utils/auth';
import { fieldInputCls } from './settingsUtils';
import { useTranslation } from '../../../../i18n/languageContextValue';

const GeneralSettingsSection = () => {
  const { t } = useTranslation();
  const [general, setGeneral] = useState({
    app_name: 'Solar Care',
    support_email: '',
    support_phone: '',
    default_city: 'Surat',
    default_state: 'Gujarat',
    currency: 'INR',
    default_language: 'en',
    supported_languages: ['en', 'gu', 'hi'],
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
        const res = await getSettingsGroup('general', controller.signal);
        if (controller.signal.aborted) return;
        const data = res?.data || {};
        setGeneral((prev) => ({
          ...prev,
          app_name: data.app_name ?? prev.app_name,
          support_email: data.support_email ?? '',
          support_phone: data.support_phone ?? '',
          default_city: data.default_city ?? '',
          default_state: data.default_state ?? prev.default_state,
          currency: data.currency ?? prev.currency,
          default_language: data.default_language ?? prev.default_language,
          supported_languages: Array.isArray(data.supported_languages)
            ? data.supported_languages
            : prev.supported_languages,
        }));
        if (res?.updated_at) setUpdatedAt(res.updated_at);
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        const msg = err.response?.data?.message || err.message || t('settings.general.errLoad');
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
    if (!general.app_name.trim()) {
      errors.app_name = t('settings.general.errAppName');
    }
    if (!general.support_email.trim()) {
      errors.support_email = t('settings.general.errSupportEmail');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(general.support_email.trim())) {
      errors.support_email = t('settings.general.errValidEmail');
    }
    if (!general.support_phone.trim()) {
      errors.support_phone = t('settings.general.errSupportPhone');
    }
    if (!general.default_city.trim()) {
      errors.default_city = t('settings.general.errDefaultCity');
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
        app_name: general.app_name.trim(),
        support_email: general.support_email.trim(),
        support_phone: general.support_phone.trim(),
        default_city: general.default_city.trim(),
      };
      const res = await updateSettingsGroup('general', payload);
      if (res?.data) {
        setGeneral((prev) => ({
          ...prev,
          ...res.data,
          supported_languages: Array.isArray(res.data.supported_languages)
            ? res.data.supported_languages
            : prev.supported_languages,
        }));
      }
      if (res?.updated_at) setUpdatedAt(res.updated_at);
      const msg = res?.message || t('settings.general.msgUpdated');
      setSuccessMsg(msg);
      toast.success(msg);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('settings.general.errUpdate');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (key, value) => {
    setGeneral((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: '' }));
  };

  return (
    <Card
      icon={Building2}
      title={t('settings.general.title')}
      subtitle={t('settings.general.subtitle')}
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
          <Loader size="md" text={t('settings.general.loading')} />
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <svg className="w-12 h-12 shrink-0" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <rect width="48" height="48" rx="12" fill="#00397F" />
                <path d="M14 22a10 10 0 0 1 20 0H14Z" fill="#FBBF24" />
                <path d="M8 23h14l-2 10H6l2-10Z" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="1.2" />
                <path d="M25.5 23H40l2 10H27.5l-2-10Z" fill="#0284C7" stroke="#E0F2FE" strokeWidth="1.2" />
              </svg>
              <div>
                <p className="text-sm font-bold text-slate-900">{general.app_name || 'Solar Care'}</p>
                <p className="text-slate-500">{t('settings.general.logoActive')}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.general.appNameLabel')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={general.app_name}
                  onChange={(e) => handleChange('app_name', e.target.value)}
                  className={fieldInputCls(fieldErrors.app_name)}
                />
                {fieldErrors.app_name && <p className="text-xs text-red-600 mt-1">{fieldErrors.app_name}</p>}
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.general.supportEmailLabel')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={general.support_email}
                  onChange={(e) => handleChange('support_email', e.target.value)}
                  className={fieldInputCls(fieldErrors.support_email)}
                />
                {fieldErrors.support_email && <p className="text-xs text-red-600 mt-1">{fieldErrors.support_email}</p>}
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.general.supportPhoneLabel')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  value={general.support_phone}
                  onChange={(e) => handleChange('support_phone', e.target.value)}
                  className={fieldInputCls(fieldErrors.support_phone)}
                />
                {fieldErrors.support_phone && <p className="text-xs text-red-600 mt-1">{fieldErrors.support_phone}</p>}
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.general.defaultCityLabel')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={general.default_city}
                  onChange={(e) => handleChange('default_city', e.target.value)}
                  className={fieldInputCls(fieldErrors.default_city)}
                />
                {fieldErrors.default_city && <p className="text-xs text-red-600 mt-1">{fieldErrors.default_city}</p>}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-lg bg-slate-50 border border-slate-200/70 px-3 py-2">
                <span className="text-[10.5px] text-slate-400 block">{t('settings.general.defaultState')}</span>
                <span className="font-semibold text-slate-800">{general.default_state || '—'}</span>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200/70 px-3 py-2">
                <span className="text-[10.5px] text-slate-400 block">{t('settings.general.currency')}</span>
                <span className="font-semibold text-slate-800">{general.currency || 'INR'}</span>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200/70 px-3 py-2">
                <span className="text-[10.5px] text-slate-400 block">{t('settings.general.defaultLanguage')}</span>
                <span className="font-semibold text-slate-800">
                  {LANGUAGE_LABELS[general.default_language] || general.default_language || 'en'}
                </span>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200/70 px-3 py-2">
                <span className="text-[10.5px] text-slate-400 block">{t('settings.general.supportedLanguages')}</span>
                <span className="font-semibold text-slate-800">
                  {(general.supported_languages || []).map((code) => LANGUAGE_LABELS[code] || code).join(', ') || '—'}
                </span>
              </div>
            </div>
          </>
        )}
      </form>
    </Card>
  );
};

export default GeneralSettingsSection;