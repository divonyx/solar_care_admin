import { useEffect, useState } from 'react';
import axios from 'axios';
import { CalendarCheck, Loader2 } from 'lucide-react';
import Loader from '../../../UI/Loader';
import Model from '../../../UI/Model';
import { getServices } from '../../../Redux/Services/bookingServices';
import { mapApiService, TIME_SLOT_OPTIONS } from '../Booking/serviceHelpers';

const inputCls = () => `w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 border-slate-200 focus:border-[#00397F] focus:ring-[#00397F]/15}`;

const AssignJobsModal = ({
  isOpen,
  technician,
  submitting = false,
  onClose,
  onSubmit
}) => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledSlot, setScheduledSlot] = useState(TIME_SLOT_OPTIONS[0]);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();

    const loadServices = async () => {
      setLoading(true);
      try {
        const res = await getServices({ page: 1, limit: 100 }, controller.signal);
        const rows = Array.isArray(res?.data)
          ? res.data
            .map(mapApiService)
            .filter((s) => !['completed', 'cancelled'].includes(s.statusRaw))
          : [];
        setServices(rows);
        if (rows[0]?.dueWindowStart) {
          setScheduledDate((prev) => prev || rows[0].dueWindowStart);
        }
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadServices();
    return () => controller.abort();
  }, [isOpen]);

  if (!technician) return null;

  const toggleService = (rawId) => {
    setSelectedIds((prev) =>
      prev.includes(rawId) ? prev.filter((id) => id !== rawId) : [...prev, rawId]
    );
    if (errors.service_ids) setErrors((prev) => ({ ...prev, service_ids: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (selectedIds.length === 0) {
      nextErrors.service_ids = 'Select at least one service visit to assign.';
    }
    if (!scheduledDate) {
      nextErrors.scheduled_date = 'Please select a scheduled date.';
    }
    if (!scheduledSlot) {
      nextErrors.scheduled_slot = 'Please select a time slot.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});

    try {
      await onSubmit?.({
        technician_id: technician.rawId,
        service_ids: selectedIds,
        scheduled_date: scheduledDate,
        scheduled_slot: scheduledSlot,
        travel_attendance_notes: notes.trim(),
      });
    } catch {
      // Toast handled by parent
    }
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={CalendarCheck}
      title={`Assign Jobs to ${technician.name}`}
      subtitle={`${technician.id} · Zones: ${technician.serviceZones?.join(', ') || 'All'} · Capacity: ${technician.dailyCapacity}/day`}
      size="lg"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Select Service Visits ({selectedIds.length} selected) *
          </label>
          <div
            className={`max-h-56 overflow-y-auto rounded-xl border divide-y divide-slate-100 bg-white ${errors.service_ids ? 'border-red-500' : 'border-slate-200'}`}
          >
            {loading ? (
              <div className="p-4">
                <Loader variant="inline" size="sm" text="Loading assignable service visits..." />
              </div>
            ) : services.length === 0 ? (
              <p className="p-4 text-xs text-slate-400 text-center">
                No assignable service visits found.
              </p>
            ) : (
              services.map((svc) => {
                const checked = selectedIds.includes(svc.rawId);
                return (
                  <label
                    key={svc.rawId}
                    className={`flex items-start gap-2.5 px-3 py-2.5 text-xs cursor-pointer hover:bg-slate-50 ${checked ? 'bg-blue-50/60' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleService(svc.rawId)}
                      className="mt-0.5 rounded border-slate-300 text-[#00397F]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-slate-800">
                          {svc.id} · Month {svc.monthIndex}/12
                        </span>
                        <span className="text-[10.5px] font-semibold text-slate-500">
                          {svc.status}
                        </span>
                      </div>
                      <p className="text-slate-600 truncate">
                        {svc.customerName} · {svc.siteName} ({svc.zone})
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Due: {svc.dueWindowStart || '—'} → {svc.dueWindowEnd || '—'}
                        {svc.technicianName !== 'Unassigned'
                          ? ` · Currently: ${svc.technicianName}`
                          : ''}
                      </p>
                    </div>
                  </label>
                );
              })
            )}
          </div>
          {errors.service_ids && (
            <p className="mt-1 text-xs text-red-600">{errors.service_ids}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Scheduled Date *
            </label>
            <input
              type="date"
              value={scheduledDate}
              onChange={(e) => {
                setScheduledDate(e.target.value);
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
            <label className="block text-xs font-medium text-slate-700 mb-1">Time Slot *</label>
            <select
              value={scheduledSlot}
              onChange={(e) => {
                setScheduledSlot(e.target.value);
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

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Travel / Attendance Notes
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Morning route batch"
            className={inputCls(false)}
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] disabled:opacity-60 px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{submitting ? 'Assigning...' : `Assign Jobs (${selectedIds.length})`}</span>
          </button>
        </div>
      </form>
    </Model>
  );
};

export default AssignJobsModal;