import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { IndianRupee, Loader2, Save } from 'lucide-react';
import Card from '../../../UI/Card';
import ConfirmModel from '../../../UI/ConfirmModel';
import Loader from '../../../UI/Loader';
import { getSettingsGroup, updateSettingsGroup } from '../../../Redux/Services/settingsServices';
import { fieldInputCls, formatEnumLabel } from './settingsUtils';
import { useTranslation } from '../../../../i18n/languageContextValue';

const PricingSettingsSection = () => {
  const { t } = useTranslation();
  const [pricing, setPricing] = useState({
    residential_rate_per_panel: 50,
    industrial_rate_per_panel: 30,
    billing_basis: 'per_panel_per_month',
    billing_frequency: 'annual',
    default_tax_percent: 18,
    default_min_charge: 0,
    service_frequency_per_year: 12,
  });
  const [updatedAt, setUpdatedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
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
        const res = await getSettingsGroup('pricing', controller.signal);
        if (controller.signal.aborted) return;
        const data = res?.data || {};
        setPricing((prev) => ({
          ...prev,
          residential_rate_per_panel: Number(data.residential_rate_per_panel ?? prev.residential_rate_per_panel),
          industrial_rate_per_panel: Number(data.industrial_rate_per_panel ?? prev.industrial_rate_per_panel),
          billing_basis: data.billing_basis ?? prev.billing_basis,
          billing_frequency: data.billing_frequency ?? prev.billing_frequency,
          default_tax_percent: Number(data.default_tax_percent ?? prev.default_tax_percent),
          default_min_charge: Number(data.default_min_charge ?? prev.default_min_charge),
          service_frequency_per_year: Number(data.service_frequency_per_year ?? prev.service_frequency_per_year),
        }));
        if (res?.updated_at) setUpdatedAt(res.updated_at);
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        const msg = err.response?.data?.message || err.message || t('settings.pricing.errLoad');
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
    if (Number(pricing.residential_rate_per_panel) <= 0 || Number.isNaN(Number(pricing.residential_rate_per_panel))) {
      errors.residential_rate_per_panel = t('settings.pricing.errValidRate');
    }
    if (Number(pricing.industrial_rate_per_panel) <= 0 || Number.isNaN(Number(pricing.industrial_rate_per_panel))) {
      errors.industrial_rate_per_panel = t('settings.pricing.errValidRate');
    }
    if (Number(pricing.default_tax_percent) < 0 || Number.isNaN(Number(pricing.default_tax_percent))) {
      errors.default_tax_percent = t('settings.pricing.errTaxNegative');
    }
    if (Number(pricing.default_min_charge) < 0 || Number.isNaN(Number(pricing.default_min_charge))) {
      errors.default_min_charge = t('settings.pricing.errMinNegative');
    }
    if (Number(pricing.service_frequency_per_year) <= 0 || Number.isNaN(Number(pricing.service_frequency_per_year))) {
      errors.service_frequency_per_year = t('settings.pricing.errVisitsPositive');
    }
    return errors;
  };

  const handleRequestSave = (e) => {
    e?.preventDefault();
    setSuccessMsg('');
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setConfirmOpen(true);
  };

  const handleConfirmSave = async () => {
    setErrorMsg('');
    setSaving(true);
    try {
      const payload = {
        residential_rate_per_panel: Number(pricing.residential_rate_per_panel),
        industrial_rate_per_panel: Number(pricing.industrial_rate_per_panel),
        default_tax_percent: Number(pricing.default_tax_percent),
        default_min_charge: Number(pricing.default_min_charge),
        service_frequency_per_year: Number(pricing.service_frequency_per_year),
      };
      const res = await updateSettingsGroup('pricing', payload);
      if (res?.data) {
        setPricing((prev) => ({
          ...prev,
          residential_rate_per_panel: Number(res.data.residential_rate_per_panel ?? payload.residential_rate_per_panel),
          industrial_rate_per_panel: Number(res.data.industrial_rate_per_panel ?? payload.industrial_rate_per_panel),
          billing_basis: res.data.billing_basis ?? prev.billing_basis,
          billing_frequency: res.data.billing_frequency ?? prev.billing_frequency,
          default_tax_percent: Number(res.data.default_tax_percent ?? payload.default_tax_percent),
          default_min_charge: Number(res.data.default_min_charge ?? payload.default_min_charge),
          service_frequency_per_year: Number(res.data.service_frequency_per_year ?? payload.service_frequency_per_year),
        }));
      }
      if (res?.updated_at) setUpdatedAt(res.updated_at);
      const msg = res?.message || t('settings.pricing.msgUpdated');
      setSuccessMsg(msg);
      toast.success(msg);
      setConfirmOpen(false);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('settings.pricing.errUpdate');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (key, value) => {
    setPricing((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: '' }));
  };

  return (
    <>
      <Card
        icon={IndianRupee}
        title={t('settings.pricing.title')}
        subtitle={t('settings.pricing.subtitle')}
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={loading || saving}
              onClick={handleRequestSave}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] disabled:opacity-60 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>{saving ? t('settings.saving') : t('settings.saveBtn')}</span>
            </button>
          </div>
        }
      >
        <form
          onSubmit={handleRequestSave}
          noValidate
          className="space-y-4 text-xs"
        >
          {loading ? (
            <Loader size="md" text={t('settings.pricing.loading')} />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    {t('settings.pricing.residentialRate')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={pricing.residential_rate_per_panel}
                    onChange={(e) => handleChange('residential_rate_per_panel', e.target.value)}
                    className={fieldInputCls(fieldErrors.residential_rate_per_panel)}
                  />
                  {fieldErrors.residential_rate_per_panel && <p className="text-xs text-red-600 mt-1">{fieldErrors.residential_rate_per_panel}</p>}
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    {t('settings.pricing.industrialRate')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={pricing.industrial_rate_per_panel}
                    onChange={(e) => handleChange('industrial_rate_per_panel', e.target.value)}
                    className={fieldInputCls(fieldErrors.industrial_rate_per_panel)}
                  />
                  {fieldErrors.industrial_rate_per_panel && <p className="text-xs text-red-600 mt-1">{fieldErrors.industrial_rate_per_panel}</p>}
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    {t('settings.pricing.defaultTax')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={pricing.default_tax_percent}
                    onChange={(e) => handleChange('default_tax_percent', e.target.value)}
                    className={fieldInputCls(fieldErrors.default_tax_percent)}
                  />
                  {fieldErrors.default_tax_percent && <p className="text-xs text-red-600 mt-1">{fieldErrors.default_tax_percent}</p>}
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    {t('settings.pricing.defaultMinCharge')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={pricing.default_min_charge}
                    onChange={(e) => handleChange('default_min_charge', e.target.value)}
                    className={fieldInputCls(fieldErrors.default_min_charge)}
                  />
                  {fieldErrors.default_min_charge && <p className="text-xs text-red-600 mt-1">{fieldErrors.default_min_charge}</p>}
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    {t('settings.pricing.serviceFrequency')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={pricing.service_frequency_per_year}
                    onChange={(e) => handleChange('service_frequency_per_year', e.target.value)}
                    className={fieldInputCls(fieldErrors.service_frequency_per_year)}
                  />
                  {fieldErrors.service_frequency_per_year && <p className="text-xs text-red-600 mt-1">{fieldErrors.service_frequency_per_year}</p>}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-lg bg-slate-50 border border-slate-200/70 px-3 py-2">
                  <span className="text-[10.5px] text-slate-400 block">{t('settings.pricing.billingBasis')}</span>
                  <span className="font-semibold text-slate-800">{formatEnumLabel(pricing.billing_basis)}</span>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200/70 px-3 py-2">
                  <span className="text-[10.5px] text-slate-400 block">{t('settings.pricing.billingFrequency')}</span>
                  <span className="font-semibold text-slate-800">{formatEnumLabel(pricing.billing_frequency)}</span>
                </div>
              </div>
            </>
          )}
        </form>
      </Card>

      {confirmOpen && (
        <ConfirmModel
          isOpen={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          onConfirm={handleConfirmSave}
          loading={saving}
          variant="warning"
          title={t('settings.pricing.confirmTitle')}
          description={t('settings.pricing.confirmDesc')
            .replace('{res}', pricing.residential_rate_per_panel)
            .replace('{ind}', pricing.industrial_rate_per_panel)
            .replace('{tax}', pricing.default_tax_percent)
            .replace('{min}', pricing.default_min_charge)
            .replace('{freq}', pricing.service_frequency_per_year)}
          confirmLabel={t('settings.pricing.confirmBtn')}
        />
      )}
    </>
  );
};

export default PricingSettingsSection;