import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { CalendarClock, Loader2, Save } from 'lucide-react';
import Card from '../../../UI/Card';
import Loader from '../../../UI/Loader';
import { getSettingsGroup, updateSettingsGroup } from '../../../Redux/Services/settingsServices';
import { fieldInputCls } from './settingsUtils';
import { useTranslation } from '../../../../i18n/languageContextValue';

const BookingSettingsSection = () => {
  const { t } = useTranslation();
  const [scheduling, setScheduling] = useState({
    working_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    working_hours_start: '09:00',
    working_hours_end: '18:00',
    daily_slot_capacity: 7,
    reschedule_cutoff_hours: 24,
    max_reschedules_per_month: 2,
    time_slots: [],
    service_zones: [],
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
        const res = await getSettingsGroup('scheduling', controller.signal);
        if (controller.signal.aborted) return;
        const data = res?.data || {};
        setScheduling((prev) => ({
          ...prev,
          working_days: Array.isArray(data.working_days) ? data.working_days : prev.working_days,
          working_hours_start: data.working_hours_start ?? prev.working_hours_start,
          working_hours_end: data.working_hours_end ?? prev.working_hours_end,
          daily_slot_capacity: Number(data.daily_slot_capacity ?? prev.daily_slot_capacity),
          reschedule_cutoff_hours: Number(data.reschedule_cutoff_hours ?? prev.reschedule_cutoff_hours),
          max_reschedules_per_month: Number(data.max_reschedules_per_month ?? prev.max_reschedules_per_month),
          time_slots: Array.isArray(data.time_slots) ? data.time_slots : prev.time_slots,
          service_zones: Array.isArray(data.service_zones) ? data.service_zones : prev.service_zones,
        }));
        if (res?.updated_at) setUpdatedAt(res.updated_at);
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        const msg = err.response?.data?.message || err.message || t('settings.booking.errLoad');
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
    if (!Array.isArray(scheduling.working_days) || scheduling.working_days.length === 0) {
      errors.working_days = t('settings.booking.errWorkingDays');
    }
    if (!scheduling.working_hours_start) errors.working_hours_start = t('settings.booking.errStartTime');
    if (!scheduling.working_hours_end) {
      errors.working_hours_end = t('settings.booking.errEndTime');
    } else if (scheduling.working_hours_start && scheduling.working_hours_end <= scheduling.working_hours_start) {
      errors.working_hours_end = t('settings.booking.errEndAfterStart');
    }
    if (Number(scheduling.daily_slot_capacity) <= 0 || Number.isNaN(Number(scheduling.daily_slot_capacity))) {
      errors.daily_slot_capacity = t('settings.booking.errCapacity');
    }
    if (Number(scheduling.reschedule_cutoff_hours) < 0 || Number.isNaN(Number(scheduling.reschedule_cutoff_hours))) {
      errors.reschedule_cutoff_hours = t('settings.booking.errCutoff');
    }
    if (Number(scheduling.max_reschedules_per_month) < 0 || Number.isNaN(Number(scheduling.max_reschedules_per_month))) {
      errors.max_reschedules_per_month = t('settings.booking.errMaxReschedules');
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
        working_days: scheduling.working_days,
        working_hours_start: scheduling.working_hours_start,
        working_hours_end: scheduling.working_hours_end,
        daily_slot_capacity: Number(scheduling.daily_slot_capacity),
        reschedule_cutoff_hours: Number(scheduling.reschedule_cutoff_hours),
        max_reschedules_per_month: Number(scheduling.max_reschedules_per_month),
      };
      const res = await updateSettingsGroup('scheduling', payload);
      if (res?.data) {
        setScheduling((prev) => ({
          ...prev,
          working_days: Array.isArray(res.data.working_days) ? res.data.working_days : payload.working_days,
          working_hours_start: res.data.working_hours_start ?? payload.working_hours_start,
          working_hours_end: res.data.working_hours_end ?? payload.working_hours_end,
          daily_slot_capacity: Number(res.data.daily_slot_capacity ?? payload.daily_slot_capacity),
          reschedule_cutoff_hours: Number(res.data.reschedule_cutoff_hours ?? payload.reschedule_cutoff_hours),
          max_reschedules_per_month: Number(res.data.max_reschedules_per_month ?? payload.max_reschedules_per_month),
          time_slots: Array.isArray(res.data.time_slots) ? res.data.time_slots : prev.time_slots,
          service_zones: Array.isArray(res.data.service_zones) ? res.data.service_zones : prev.service_zones,
        }));
      }
      if (res?.updated_at) setUpdatedAt(res.updated_at);
      const msg = res?.message || t('settings.booking.msgUpdated');
      setSuccessMsg(msg);
      toast.success(msg);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('settings.booking.errUpdate');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (key, value) => {
    setScheduling((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: '' }));
  };

  return (
    <Card
      icon={CalendarClock}
      title={t('settings.booking.title')}
      subtitle={t('settings.booking.subtitle')}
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
          <Loader size="md" text={t('settings.booking.loading')} />
        ) : (
          <>
            <div>
              <label className="block font-medium text-slate-700 mb-1.5">
                {t('settings.booking.workingDaysLabel')} <span className="text-red-500">*</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                  const active = scheduling.working_days.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() =>
                        handleChange(
                          'working_days',
                          active
                            ? scheduling.working_days.filter((d) => d !== day)
                            : [...scheduling.working_days, day]
                        )
                      }
                      className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${active ? 'bg-[#00397F] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    >
                      {t(`settings.booking.days.${day}`, day)}
                    </button>
                  );
                })}
              </div>
              {fieldErrors.working_days && <p className="text-xs text-red-600 mt-1">{fieldErrors.working_days}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.booking.workingHoursStart')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  value={scheduling.working_hours_start}
                  onChange={(e) => handleChange('working_hours_start', e.target.value)}
                  className={fieldInputCls(fieldErrors.working_hours_start)}
                />
                {fieldErrors.working_hours_start && <p className="text-xs text-red-600 mt-1">{fieldErrors.working_hours_start}</p>}
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.booking.workingHoursEnd')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  value={scheduling.working_hours_end}
                  onChange={(e) => handleChange('working_hours_end', e.target.value)}
                  className={fieldInputCls(fieldErrors.working_hours_end)}
                />
                {fieldErrors.working_hours_end && <p className="text-xs text-red-600 mt-1">{fieldErrors.working_hours_end}</p>}
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.booking.dailySlotCapacity')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  value={scheduling.daily_slot_capacity}
                  onChange={(e) => handleChange('daily_slot_capacity', e.target.value)}
                  className={fieldInputCls(fieldErrors.daily_slot_capacity)}
                />
                {fieldErrors.daily_slot_capacity && <p className="text-xs text-red-600 mt-1">{fieldErrors.daily_slot_capacity}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.booking.rescheduleCutoff')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={0}
                  value={scheduling.reschedule_cutoff_hours}
                  onChange={(e) => handleChange('reschedule_cutoff_hours', e.target.value)}
                  className={fieldInputCls(fieldErrors.reschedule_cutoff_hours)}
                />
                {fieldErrors.reschedule_cutoff_hours && <p className="text-xs text-red-600 mt-1">{fieldErrors.reschedule_cutoff_hours}</p>}
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.booking.maxReschedules')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={0}
                  value={scheduling.max_reschedules_per_month}
                  onChange={(e) => handleChange('max_reschedules_per_month', e.target.value)}
                  className={fieldInputCls(fieldErrors.max_reschedules_per_month)}
                />
                {fieldErrors.max_reschedules_per_month && <p className="text-xs text-red-600 mt-1">{fieldErrors.max_reschedules_per_month}</p>}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="rounded-lg bg-slate-50 border border-slate-200/70 p-3 space-y-1.5">
                <span className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 block">
                  {t('settings.booking.timeSlotsTitle')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {scheduling.time_slots.length === 0 ? (
                    <span className="text-slate-400">—</span>
                  ) : (
                    scheduling.time_slots.map((slot) => (
                      <span key={slot} className="inline-flex items-center rounded-md bg-white border border-slate-200 px-2.5 py-1 font-medium text-slate-700">
                        {slot}
                      </span>
                    ))
                  )}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200/70 p-3 space-y-1.5">
                <span className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 block">
                  {t('settings.booking.serviceZonesTitle')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {scheduling.service_zones.length === 0 ? (
                    <span className="text-slate-400">—</span>
                  ) : (
                    scheduling.service_zones.map((zone) => (
                      <span key={zone} className="inline-flex items-center rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1 font-semibold text-[#00397F]">
                        {zone}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </form>
    </Card>
  );
};

export default BookingSettingsSection;