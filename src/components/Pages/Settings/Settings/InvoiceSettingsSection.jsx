import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Loader2, Receipt, Save } from 'lucide-react';
import Card from '../../../UI/Card';
import Loader from '../../../UI/Loader';
import { getSettingsGroup, updateSettingsGroup } from '../../../Redux/Services/settingsServices';
import { fieldInputCls } from './settingsUtils';
import { useTranslation } from '../../../../i18n/languageContextValue';

const InvoiceSettingsSection = () => {
  const { t } = useTranslation();
  const [invoicesCfg, setInvoicesCfg] = useState({
    company_name: 'Solar Care',
    company_address: '',
    gst_number: '',
    invoice_prefix: 'INV',
    subscription_prefix: 'SC',
    terms_note: '',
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
        const res = await getSettingsGroup('invoices', controller.signal);
        if (controller.signal.aborted) return;
        const data = res?.data || {};
        setInvoicesCfg((prev) => ({
          ...prev,
          company_name: data.company_name ?? prev.company_name,
          company_address: data.company_address ?? '',
          gst_number: data.gst_number ?? '',
          invoice_prefix: data.invoice_prefix ?? prev.invoice_prefix,
          subscription_prefix: data.subscription_prefix ?? prev.subscription_prefix,
          terms_note: data.terms_note ?? '',
        }));
        if (res?.updated_at) setUpdatedAt(res.updated_at);
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        const msg = err.response?.data?.message || err.message || t('settings.invoices.errLoad');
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
    if (!invoicesCfg.company_name.trim()) errors.company_name = t('settings.invoices.errCompanyName');
    if (!invoicesCfg.company_address.trim()) errors.company_address = t('settings.invoices.errCompanyAddress');
    if (!invoicesCfg.invoice_prefix.trim()) errors.invoice_prefix = t('settings.invoices.errInvoicePrefix');
    if (!invoicesCfg.subscription_prefix.trim()) errors.subscription_prefix = t('settings.invoices.errSubscriptionPrefix');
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
        company_name: invoicesCfg.company_name.trim(),
        company_address: invoicesCfg.company_address.trim(),
        gst_number: invoicesCfg.gst_number.trim(),
        invoice_prefix: invoicesCfg.invoice_prefix.trim(),
        subscription_prefix: invoicesCfg.subscription_prefix.trim(),
      };
      const res = await updateSettingsGroup('invoices', payload);
      if (res?.data) {
        setInvoicesCfg((prev) => ({
          ...prev,
          company_name: res.data.company_name ?? payload.company_name,
          company_address: res.data.company_address ?? payload.company_address,
          gst_number: res.data.gst_number ?? payload.gst_number,
          invoice_prefix: res.data.invoice_prefix ?? payload.invoice_prefix,
          subscription_prefix: res.data.subscription_prefix ?? payload.subscription_prefix,
          terms_note: res.data.terms_note ?? prev.terms_note,
        }));
      }
      if (res?.updated_at) setUpdatedAt(res.updated_at);
      const msg = res?.message || t('settings.invoices.msgUpdated');
      setSuccessMsg(msg);
      toast.success(msg);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('settings.invoices.errUpdate');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (key, value) => {
    setInvoicesCfg((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: '' }));
  };

  return (
    <Card
      icon={Receipt}
      title={t('settings.invoices.title')}
      subtitle={t('settings.invoices.subtitle')}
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
          <Loader size="md" text={t('settings.invoices.loading')} />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.invoices.companyName')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={invoicesCfg.company_name}
                  onChange={(e) => handleChange('company_name', e.target.value)}
                  className={fieldInputCls(fieldErrors.company_name)}
                />
                {fieldErrors.company_name && <p className="text-xs text-red-600 mt-1">{fieldErrors.company_name}</p>}
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.invoices.gstNumber')}
                </label>
                <input
                  type="text"
                  value={invoicesCfg.gst_number}
                  onChange={(e) => handleChange('gst_number', e.target.value)}
                  placeholder={t('settings.invoices.gstPlaceholder')}
                  className={fieldInputCls(false, 'font-mono')}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.invoices.companyAddress')} <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={invoicesCfg.company_address}
                  onChange={(e) => handleChange('company_address', e.target.value)}
                  className={fieldInputCls(fieldErrors.company_address)}
                />
                {fieldErrors.company_address && <p className="text-xs text-red-600 mt-1">{fieldErrors.company_address}</p>}
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.invoices.invoicePrefix')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={invoicesCfg.invoice_prefix}
                  onChange={(e) => handleChange('invoice_prefix', e.target.value)}
                  placeholder="INV"
                  className={fieldInputCls(fieldErrors.invoice_prefix, 'font-mono uppercase')}
                />
                {fieldErrors.invoice_prefix && <p className="text-xs text-red-600 mt-1">{fieldErrors.invoice_prefix}</p>}
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.invoices.subscriptionPrefix')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={invoicesCfg.subscription_prefix}
                  onChange={(e) => handleChange('subscription_prefix', e.target.value)}
                  placeholder="SC"
                  className={fieldInputCls(fieldErrors.subscription_prefix, 'font-mono uppercase')}
                />
                {fieldErrors.subscription_prefix && <p className="text-xs text-red-600 mt-1">{fieldErrors.subscription_prefix}</p>}
              </div>
            </div>

            {invoicesCfg.terms_note && (
              <div className="pt-3 border-t border-slate-100">
                <div className="rounded-lg bg-slate-50 border border-slate-200/70 px-3.5 py-2.5">
                  <span className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 block mb-0.5">
                    {t('settings.invoices.termsNoteTitle')}
                  </span>
                  <span className="text-xs text-slate-700">{invoicesCfg.terms_note}</span>
                </div>
              </div>
            )}
          </>
        )}
      </form>
    </Card>
  );
};

export default InvoiceSettingsSection;