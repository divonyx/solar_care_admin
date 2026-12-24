import { useState } from 'react';
import { AlertTriangle, CalendarPlus, Wrench } from 'lucide-react';
import Model from '../../../UI/Model';

const TIME_SLOTS = ['08:30 AM', '09:30 AM', '10:30 AM', '11:30 AM', '02:00 PM', '03:30 PM', '05:00 PM'];

const JOB_STATUSES = [
  'Not Scheduled',
  'Scheduled',
  'Reschedule Requested',
  'Confirmed',
  'Assigned',
  'In Progress',
  'Completed',
  'Missed',
  'Cancelled',
  'On Hold',
];

const TECHNICIANS = [
  { name: 'Unassigned', zone: 'Any Zone', skill: 'Assign later', capacity: 99 },
  { name: 'Karan Patel', zone: 'Adajan', skill: 'Residential & Elevated', capacity: 6 },
  { name: 'Rohan Desai', zone: 'GIDC Sachin', skill: 'Industrial & High Roof', capacity: 5 },
  { name: 'Mahesh Joshi', zone: 'Vesu', skill: 'Residential & Inverter', capacity: 6 },
  { name: 'Suresh Parmar', zone: 'Katargam', skill: 'Industrial & Safety', capacity: 5 },
];

const EMPTY_FORM = {
  customerName: '',
  customerMobile: '+91 98765 43210',
  customerId: '',
  siteName: '',
  location: '',
  zone: 'Adajan',
  category: 'Residential',
  panels: 15,
  capacityKw: '8.0 kW',
  subscriptionId: 'SUB-1001',
  planName: 'Annual Residential Care',
  monthIndex: 1,
  date: '2026-12-17',
  slot: '10:30 AM',
  technician: 'Karan Patel',
  status: 'Assigned',
  notes: '',
};


const AddJob = ({
  isOpen,
  onClose,
  job = null,
  existingJobs = [],
  blockedDates = [],
  dailyCapacityDefault = 6,
  onSave,
}) => {
  const isEdit = Boolean(job);

  const [formState, setFormState] = useState(() =>
    job
      ? {
        customerName: job.customerName || '',
        customerMobile: job.customerMobile || '+91 98765 43210',
        customerId: job.customerId || '',
        siteName: job.siteName || '',
        location: job.location || '',
        zone: job.zone || 'Adajan',
        category: job.category || 'Residential',
        panels: job.panels ?? 15,
        capacityKw: job.capacityKw || '8.0 kW',
        subscriptionId: job.subscriptionId || 'SUB-1001',
        planName: job.planName || 'Annual Residential Care',
        monthIndex: job.monthIndex || 1,
        date: job.date || '2026-12-17',
        slot: job.slot || '10:30 AM',
        technician: job.technician || 'Unassigned',
        status: job.status || 'Scheduled',
        notes: job.notes || '',
      }
      : EMPTY_FORM
  );
  const [overrideCapacity, setOverrideCapacity] = useState(false);
  const [overrideReason, setOverrideReason] = useState('');
  const [formError, setFormError] = useState('');

  const conflictingJob =
    formState.technician !== 'Unassigned'
      ? existingJobs.find(
        (other) =>
          other.id !== job?.id &&
          other.technician === formState.technician &&
          other.date === formState.date &&
          other.slot === formState.slot &&
          other.status !== 'Cancelled'
      )
      : null;

  const techMeta = TECHNICIANS.find((t) => t.name === formState.technician) || TECHNICIANS[0];
  const effectiveCapacity = techMeta.name === 'Unassigned' ? 99 : dailyCapacityDefault || techMeta.capacity;
  const assignedCountOnDate =
    formState.technician === 'Unassigned'
      ? 0
      : existingJobs.filter(
        (other) =>
          other.id !== job?.id &&
          other.technician === formState.technician &&
          other.date === formState.date &&
          other.status !== 'Cancelled'
      ).length;
  const overCapacity =
    formState.technician !== 'Unassigned' && assignedCountOnDate >= effectiveCapacity;
  const blockedEntry = blockedDates.find((b) => b.date === formState.date);
  const zoneMismatch =
    formState.technician !== 'Unassigned' &&
    techMeta.zone !== 'Any Zone' &&
    techMeta.zone !== formState.zone;

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    if (!formState.customerName.trim() || !formState.siteName.trim()) {
      setFormError('Customer name and property site are required.');
      return;
    }
    if (blockedEntry) {
      setFormError(
        `Cannot schedule on ${formState.date}: ${blockedEntry.label} (${blockedEntry.type}).`
      );
      return;
    }
    if (conflictingJob) {
      setFormError(
        `Double booking blocked: ${formState.technician} already has ${conflictingJob.id} at ${formState.slot} on ${formState.date}.`
      );
      return;
    }
    if (overCapacity) {
      if (!overrideCapacity || !overrideReason.trim()) {
        setFormError(
          `Daily capacity reached (${assignedCountOnDate}/${effectiveCapacity} jobs). Enable Admin Capacity Override and enter a recorded reason (PRD Section 6).`
        );
        return;
      }
    }

    const finalNotes = overCapacity && overrideCapacity && overrideReason.trim()
      ? `${formState.notes.trim() ? `${formState.notes.trim()} · ` : ''}[Capacity Override: ${overrideReason.trim()}]`
      : formState.notes.trim();

    onSave?.(
      {
        ...formState,
        customerName: formState.customerName.trim(),
        siteName: formState.siteName.trim(),
        location: formState.location.trim() || `${formState.siteName.trim()} · ${formState.zone}`,
        panels: Math.max(1, Number(formState.panels) || 1),
        notes: finalNotes,
      },
      job?.id || null
    );
    onClose?.();
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={isEdit ? Wrench : CalendarPlus}
      title={isEdit ? `Manage Booking (${job.id})` : 'Create New Booking'}
      subtitle="Schedule visit date, time slot & assign technician without double-booking"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {formError && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
            {formError}
          </div>
        )}

        {conflictingJob && (
          <div className="rounded-lg bg-rose-50 border border-rose-300 px-3 py-2.5 flex items-start gap-2 text-xs text-rose-800">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>
              Conflict detected with <strong>{conflictingJob.id}</strong> (
              {conflictingJob.customerName}) at {formState.slot}. Pick another slot or technician.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Customer Name *
            </label>
            <input
              type="text"
              value={formState.customerName}
              onChange={(e) => setFormState((s) => ({ ...s, customerName: e.target.value }))}
              placeholder="e.g. Priya Sharma"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Property / Site Name *
            </label>
            <input
              type="text"
              value={formState.siteName}
              onChange={(e) => setFormState((s) => ({ ...s, siteName: e.target.value }))}
              placeholder="e.g. Green Villa Bungalow #12"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Service Zone</label>
            <select
              value={formState.zone}
              onChange={(e) => setFormState((s) => ({ ...s, zone: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="Adajan">Adajan</option>
              <option value="Vesu">Vesu</option>
              <option value="Piplod">Piplod</option>
              <option value="Katargam">Katargam</option>
              <option value="Varachha">Varachha</option>
              <option value="GIDC Sachin">GIDC Sachin</option>
              <option value="Makarpura">Makarpura</option>
              <option value="Satellite">Satellite</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
            <select
              value={formState.category}
              onChange={(e) => setFormState((s) => ({ ...s, category: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="Residential">Residential</option>
              <option value="Industrial">Industrial</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Panels</label>
            <input
              type="number"
              min={1}
              value={formState.panels}
              onChange={(e) => setFormState((s) => ({ ...s, panels: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Service Date</label>
            <input
              type="date"
              value={formState.date}
              onChange={(e) => setFormState((s) => ({ ...s, date: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Time Slot</label>
            <select
              value={formState.slot}
              onChange={(e) => setFormState((s) => ({ ...s, slot: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Booking Status
            </label>
            <select
              value={formState.status}
              onChange={(e) => setFormState((s) => ({ ...s, status: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              {JOB_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Assigned Technician
          </label>
          <select
            value={formState.technician}
            onChange={(e) => {
              const tech = e.target.value;
              setFormState((s) => ({
                ...s,
                technician: tech,
                status:
                  tech !== 'Unassigned' && (s.status === 'Scheduled' || s.status === 'Not Scheduled')
                    ? 'Assigned'
                    : tech === 'Unassigned' && s.status === 'Assigned'
                      ? 'Scheduled'
                      : s.status,
              }));
            }}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
          >
            {TECHNICIANS.map((t) => (
              <option key={t.name} value={t.name}>
                {t.name === 'Unassigned'
                  ? 'Unassigned (Pending Assignment)'
                  : `${t.name} — ${t.zone} (${t.skill})`}
              </option>
            ))}
          </select>
          {formState.technician !== 'Unassigned' && (
            <p
              className={`text-[11px] mt-1 ${overCapacity || zoneMismatch ? 'text-amber-700 font-semibold' : 'text-slate-500'}`}
            >
              Load on {formState.date}: {assignedCountOnDate} / {effectiveCapacity} jobs
              {zoneMismatch ? ` · Cross-zone (${techMeta.zone} vs ${formState.zone})` : ' · Zone matched'}
            </p>
          )}
          {overCapacity && (
            <div className="mt-2 rounded-lg bg-amber-50 border border-amber-200 p-2.5 space-y-2 text-xs">
              <label className="inline-flex items-center gap-2 font-semibold text-amber-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={overrideCapacity}
                  onChange={(e) => setOverrideCapacity(e.target.checked)}
                  className="rounded border-amber-400 text-amber-600"
                />
                Admin override daily capacity (PRD Section 6)
              </label>
              {overrideCapacity && (
                <input
                  type="text"
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="Required reason for capacity override *"
                  className="w-full rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-xs focus:outline-none"
                />
              )}
            </div>
          )}
          {blockedEntry && (
            <p className="text-[11px] mt-1 text-rose-600 font-semibold">
              Blocked date: {blockedEntry.label} ({blockedEntry.type})
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Service / Reschedule Note
          </label>
          <input
            type="text"
            value={formState.notes}
            onChange={(e) => setFormState((s) => ({ ...s, notes: e.target.value }))}
            placeholder="Instructions, reschedule reason or access note"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#00397F] hover:bg-[#002B61] px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
          >
            {isEdit ? 'Save Booking' : 'Create Booking'}
          </button>
        </div>
      </form>
    </Model>
  );
};

export default AddJob;