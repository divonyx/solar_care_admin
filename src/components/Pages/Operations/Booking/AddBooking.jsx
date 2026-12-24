import { useState } from 'react';
import { CalendarPlus, Edit3 } from 'lucide-react';
import Model from '../../../UI/Model';

const BOOKING_STATUSES = [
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

const TIME_SLOTS = ['08:30 AM', '09:30 AM', '10:30 AM', '11:30 AM', '02:00 PM', '03:30 PM', '05:00 PM'];

const TECHNICIANS = ['Unassigned', 'Karan Patel', 'Rohan Desai', 'Mahesh Joshi', 'Suresh Parmar'];

const EMPTY_FORM = {
  customerName: '',
  customerId: '',
  customerMobile: '+91 ',
  siteName: '',
  propertyAddress: '',
  zone: 'Adajan',
  installationId: '',
  category: 'Residential',
  panels: 15,
  capacityKw: '8.0 kW',
  subscriptionId: '',
  planName: 'Annual Residential Care',
  monthIndex: 1,
  requestedDate: '2026-12-18',
  confirmedDate: '2026-12-18',
  slot: '09:30 AM',
  technician: 'Unassigned',
  status: 'Scheduled',
  notes: '',
};

/**
 * Create Booking / Reschedule Booking / Assign Technician modal built on UI/Model.
 */
const AddBooking = ({ isOpen, onClose, booking = null, onSave }) => {
  const isEdit = Boolean(booking);

  const [formState, setFormState] = useState(() =>
    booking
      ? {
        customerName: booking.customerName || '',
        customerId: booking.customerId || '',
        customerMobile: booking.customerMobile || '+91 ',
        siteName: booking.siteName || '',
        propertyAddress: booking.propertyAddress || '',
        zone: booking.zone || 'Adajan',
        installationId: booking.installationId || '',
        category: booking.category || 'Residential',
        panels: booking.panels ?? 15,
        capacityKw: booking.capacityKw || '8.0 kW',
        subscriptionId: booking.subscriptionId || '',
        planName: booking.planName || 'Annual Residential Care',
        monthIndex: booking.monthIndex ?? 1,
        requestedDate: booking.requestedDate || booking.bookingDate || '2026-12-18',
        confirmedDate: booking.confirmedDate || booking.bookingDate || '',
        slot: booking.slot || '09:30 AM',
        technician: booking.technician || 'Unassigned',
        status: booking.status || 'Scheduled',
        notes: booking.notes || '',
      }
      : EMPTY_FORM
  );
  const [formError, setFormError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    if (!formState.customerName.trim()) {
      setFormError('Customer name is required.');
      return;
    }
    if (!formState.siteName.trim()) {
      setFormError('Linked property is required.');
      return;
    }
    if (!formState.subscriptionId.trim()) {
      setFormError('Subscription ID is required for monthly visit booking.');
      return;
    }

    onSave?.(
      {
        ...formState,
        customerName: formState.customerName.trim(),
        customerId: formState.customerId.trim() || 'CUST-NEW',
        customerMobile: formState.customerMobile.trim(),
        siteName: formState.siteName.trim(),
        propertyAddress: formState.propertyAddress.trim() || `${formState.siteName.trim()}, ${formState.zone}`,
        installationId: formState.installationId.trim() || 'INST-NEW',
        subscriptionId: formState.subscriptionId.trim(),
        panels: Math.max(1, Number(formState.panels) || 1),
        monthIndex: Math.min(12, Math.max(1, Number(formState.monthIndex) || 1)),
        bookingDate: formState.confirmedDate || formState.requestedDate,
        notes: formState.notes.trim(),
      },
      booking?.id || null
    );
    onClose?.();
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={isEdit ? Edit3 : CalendarPlus}
      title={
        isEdit
          ? `Manage Booking (${booking.id})`
          : 'Create Monthly Service Booking'
      }
      subtitle="Schedule visit under active subscription, confirm date/slot & assign technician"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
            {formError}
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
              Property Name *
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
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Subscription ID *
            </label>
            <input
              type="text"
              value={formState.subscriptionId}
              onChange={(e) => setFormState((s) => ({ ...s, subscriptionId: e.target.value }))}
              placeholder="SUB-1001"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Service Month (1–12)
            </label>
            <input
              type="number"
              min={1}
              max={12}
              value={formState.monthIndex}
              onChange={(e) => setFormState((s) => ({ ...s, monthIndex: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Installation ID
            </label>
            <input
              type="text"
              value={formState.installationId}
              onChange={(e) => setFormState((s) => ({ ...s, installationId: e.target.value }))}
              placeholder="INST-104"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Requested Date
            </label>
            <input
              type="date"
              value={formState.requestedDate}
              onChange={(e) => setFormState((s) => ({ ...s, requestedDate: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Confirmed Date
            </label>
            <input
              type="date"
              value={formState.confirmedDate}
              onChange={(e) => setFormState((s) => ({ ...s, confirmedDate: e.target.value }))}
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
              {TIME_SLOTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Assign / Reassign Technician
            </label>
            <select
              value={formState.technician}
              onChange={(e) => setFormState((s) => ({ ...s, technician: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              {TECHNICIANS.map((t) => (
                <option key={t} value={t}>
                  {t}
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
              {BOOKING_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Reschedule / Dispatch Note
          </label>
          <input
            type="text"
            value={formState.notes}
            onChange={(e) => setFormState((s) => ({ ...s, notes: e.target.value }))}
            placeholder="Optional slot or customer preference note"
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

export default AddBooking;