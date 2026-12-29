import { useEffect, useState } from 'react';
import axios from 'axios';
import { Loader2, UserCog } from 'lucide-react';
import Model from '../../../UI/Model';
import { getTechnicians } from '../../../Redux/Services/technicianServices';
import { TIME_SLOT_OPTIONS } from './serviceHelpers';
import { useTranslation } from '../../../../i18n/languageContextValue';

const inputCls = (hasError) =>
  `w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${hasError
    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15'
    : 'border-slate-200 focus:border-[#00397F] focus:ring-[#00397F]/15'
  }`;

const AssignServiceModal = ({
  isOpen,
  service = null,
  selectedServices = [],
  submitting = false,
  onClose,
  onSubmit,
}) => {
  const { t } = useTranslation();
  const isBulk = !service && selectedServices.length > 0;
  const targets = service ? [service] : selectedServices;

  const [technicians, setTechnicians] = useState([]);
  const [techLoading, setTechLoading] = useState(false);

  const [formState, setFormState] = useState(() => ({
    technician_id: service?.technicianRawId ? String(service.technicianRawId) : '',
    scheduled_date:
      service?.scheduledDate || service?.preferredDate || service?.dueWindowStart || '',
    scheduled_slot: service?.scheduledSlot || service?.preferredSlot || TIME_SLOT_OPTIONS[0],
    travel_attendance_notes: '',
  }));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();

    const loadTechnicians = async () => {
      setTechLoading(true);
      try {
        const res = await getTechnicians({ page: 1, limit: 100, status: 'active' }, controller.signal);
        setTechnicians(Array.isArray(res?.data) ? res.data : []);
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
      } finally {
        if (!controller.signal.aborted) {
          setTechLoading(false);
        }
      }
    };

    loadTechnicians();
    return () => controller.abort();
  }, [isOpen]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!formState.technician_id) {
      nextErrors.technician_id = t('bookings.assignModal.errTechRequired');
    }
    if (!formState.scheduled_date) {
      nextErrors.scheduled_date = t('bookings.assignModal.errDateRequired');
    }
    if (!formState.scheduled_slot) {
      nextErrors.scheduled_slot = t('bookings.assignModal.errSlotRequired');
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});

    try {
      await onSubmit?.({
        isBulk,
        serviceId: service?.rawId || null,
        serviceIds: targets.map((s) => s.rawId),
        payload: {
          technician_id: Number(formState.technician_id),
          scheduled_date: formState.scheduled_date,
          scheduled_slot: formState.scheduled_slot,
          travel_attendance_notes: formState.travel_attendance_notes.trim(),
        },
      });
    } catch {
      // Toast handled by parent
    }
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={UserCog}
      title={
        isBulk
          ? `${t('bookings.assignModal.bulkTitlePrefix')} ${targets.length} ${targets.length === 1 ? t('bookings.assignModal.bulkTitleSingular') : t('bookings.assignModal.bulkTitlePlural')}`
          : `${t('bookings.assignModal.singleTitle')} (${service?.id || ''})`
      }
      subtitle={
        isBulk
          ? t('bookings.assignModal.bulkSubtitle')
          : `${service?.customerName || ''} · ${service?.siteName || ''} · ${t('bookings.monthLabel')} ${service?.monthIndex || 1}/12`
      }
      size="md"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        {isBulk && (
          <div className="rounded-xl bg-blue-50/70 border border-blue-200/80 p-3 text-xs text-slate-700">
            <span className="font-semibold text-[#00397F] block mb-1">
              {t('bookings.assignModal.selectedVisits')} ({targets.length})
            </span>
            <div className="flex flex-wrap gap-1.5">
              {targets.map((s) => (
                <span
                  key={s.rawId}
                  className="bg-white border border-blue-200 px-2 py-0.5 rounded font-medium text-[11px]"
                >
                  {s.id} (M{s.monthIndex})
                </span>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            {t('bookings.assignModal.assignTechnician')}
          </label>
          <select
            value={formState.technician_id}
            disabled={techLoading}
            onChange={(e) => {
              setFormState((s) => ({
                ...s,
                technician_id: e.target.value
              }));
              if (errors.technician_id)
                setErrors((prev) => ({
                  ...prev,
                  technician_id: ''
                }));
            }}
            className={`${inputCls(errors.technician_id)} bg-white disabled:bg-slate-50`}
          >
            <option value="">
              {techLoading ? t('bookings.assignModal.loadingTechnicians') : t('bookings.assignModal.selectTechnician')}
            </option>
            {technicians.map((tech) => (
              <option key={tech.id} value={tech.id}>
                {tech.name} ({tech.technician_code || `TECH-${tech.id}`}) —{' '}
                {Array.isArray(tech.service_zones) ? tech.service_zones.join(', ') : t('bookings.assignModal.allZones')}
              </option>
            ))}
          </select>
          {errors.technician_id && (
            <p className="mt-1 text-xs text-red-600">{errors.technician_id}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('bookings.assignModal.scheduledDate')}
            </label>
            <input
              type="date"
              value={formState.scheduled_date}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  scheduled_date: e.target.value
                }));
                if (errors.scheduled_date)
                  setErrors((prev) => ({
                    ...prev,
                    scheduled_date: ''
                  }));
              }}
              className={inputCls(errors.scheduled_date)}
            />
            {errors.scheduled_date && (
              <p className="mt-1 text-xs text-red-600">{errors.scheduled_date}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('bookings.assignModal.timeSlot')}</label>
            <select
              value={formState.scheduled_slot}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  scheduled_slot: e.target.value
                }));
                if (errors.scheduled_slot)
                  setErrors((prev) => ({
                    ...prev,
                    scheduled_slot: ''
                  }));
              }}
              className={`${inputCls(errors.scheduled_slot)} bg-white`}
            >
              {TIME_SLOT_OPTIONS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
            {errors.scheduled_slot && (
              <p className="mt-1 text-xs text-red-600">{errors.scheduled_slot}</p>
            )}
          </div>
        </div>

        {isBulk && (
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('bookings.assignModal.travelNotes')}
            </label>
            <input
              type="text"
              value={formState.travel_attendance_notes}
              onChange={(e) =>
                setFormState((s) => ({
                  ...s,
                  travel_attendance_notes: e.target.value
                }))
              }
              placeholder={t('bookings.assignModal.travelNotesPlaceholder')}
              className={inputCls(false)}
            />
          </div>
        )}

        <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
          >
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] disabled:opacity-60 px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {submitting ? t('bookings.assignModal.saving') : isBulk ? `${t('bookings.assignModal.assignBtnPrefix')} (${targets.length})` : t('bookings.assignModal.saveAssignment')}
            </span>
          </button>
        </div>
      </form>
    </Model>
  );
};

export default AssignServiceModal;