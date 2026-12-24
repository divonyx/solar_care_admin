import { useState } from 'react';
import {
  Ban,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Edit3,
  History,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sun,
  User,
  UserCog,
} from 'lucide-react';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';


const ViewBooking = ({
  booking,
  initialTab = 'details',
  onClose,
  onEdit,
  onConfirmBooking,
  onCancelBooking,
}) => {
  const [drawerTab, setDrawerTab] = useState(initialTab);

  if (!booking) return null;

  return (
    <SideModel
      isOpen={Boolean(booking)}
      onClose={onClose}
      size="xl"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200/80 text-[#00397F] flex items-center justify-center shrink-0">
            <CalendarCheck className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {booking.id} · {booking.customerName}
              </h2>
              <StatusBadge status={booking.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              Month {booking.monthIndex} / 12 · {booking.bookingDate} · {booking.slot} ·{' '}
              {booking.subscriptionId}
            </p>
          </div>
        </div>
      }
      headerActions={
        <button
          type="button"
          onClick={() => onEdit?.(booking)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Reschedule / Assign</span>
        </button>
      }
    >
      <div className="flex flex-col h-full">
        {/* Tabs */}
        <div className="px-5 pt-2 border-b border-slate-200 flex items-center gap-5 overflow-x-auto bg-white shrink-0">
          {[
            { key: 'details', label: 'Booking Details' },
            { key: 'history', label: `Booking History (${(booking.auditLog || []).length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setDrawerTab(tab.key)}
              className={`py-2.5 text-xs sm:text-[13px] font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${drawerTab === tab.key
                ? 'border-[#00397F] text-[#00397F]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F8FAFC]">
          {drawerTab === 'details' && (
            <>
              {/* Service Month, Requested Date, Confirmed Date, Time Slot & Technician */}
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#00397F]" />
                  Visit Schedule & Technician
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-slate-400 block">Service Month</span>
                    <span className="font-bold text-slate-900">
                      Month {booking.monthIndex} of 12
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Requested Date</span>
                    <span className="font-semibold text-slate-800">
                      {booking.requestedDate || booking.bookingDate}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Confirmed Date</span>
                    <span className="font-semibold text-[#00397F]">
                      {booking.confirmedDate || 'Pending Confirmation'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Time Slot</span>
                    <span className="font-semibold text-slate-800">{booking.slot}</span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-400 block">Assigned Technician</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                      <UserCog className="w-3.5 h-3.5 text-sky-600" />
                      {booking.technician} ({booking.zone})
                    </span>
                  </div>
                </div>
              </div>

              {/* Customer Details */}
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#00397F]" />
                  Customer Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 block">Customer</span>
                    <span className="font-semibold text-slate-800">
                      {booking.customerName} ({booking.customerId})
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Mobile</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-[#00397F]" />
                      {booking.customerMobile}
                    </span>
                  </div>
                </div>
              </div>

              {/* Property Address */}
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#00397F]" />
                  Property Address
                </h3>
                <p className="font-semibold text-slate-800">{booking.siteName}</p>
                <p className="text-slate-600 inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#00397F] shrink-0" />
                  <span>
                    {booking.propertyAddress} · Service Zone: {booking.zone}
                  </span>
                </p>
              </div>

              {/* Solar Installation Details */}
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  Solar Installation Details
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <span className="text-slate-400 block">Installation ID</span>
                    <span className="font-semibold text-slate-800">{booking.installationId}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Panels</span>
                    <span className="font-semibold text-slate-800">{booking.panels} panels</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Capacity</span>
                    <span className="font-semibold text-slate-800">{booking.capacityKw}</span>
                  </div>
                </div>
              </div>

              {/* Subscription Details */}
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00397F]" />
                  Subscription Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 block">Linked Subscription</span>
                    <span className="font-semibold text-slate-800">{booking.subscriptionId}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Plan Name</span>
                    <span className="font-semibold text-slate-800">{booking.planName}</span>
                  </div>
                </div>
                {booking.notes && (
                  <p className="pt-2 border-t border-slate-100 text-slate-600">
                    <strong className="text-slate-700">Visit Note:</strong> {booking.notes}
                  </p>
                )}
              </div>

              {/* Quick Actions */}
              {booking.status !== 'Cancelled' && booking.status !== 'Completed' && (
                <div className="bg-white rounded-xl border border-slate-200/80 p-4 flex flex-wrap items-center gap-2">
                  {booking.status !== 'Confirmed' && (
                    <button
                      type="button"
                      onClick={() => onConfirmBooking?.(booking)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Confirm Booking</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onEdit?.(booking)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reschedule / Reassign</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onCancelBooking?.(booking)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>Cancel Booking</span>
                  </button>
                </div>
              )}
            </>
          )}

          {drawerTab === 'history' && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-[#00397F]" />
                Booking History
              </h3>
              {(booking.auditLog || []).length === 0 ? (
                <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                  No booking changes logged yet.
                </p>
              ) : (
                booking.auditLog.map((log, idx) => (
                  <div
                    key={`${log.at}-${idx}`}
                    className="bg-white rounded-xl border border-slate-200/80 p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-600">{log.actor}</span>
                      <span>{log.at}</span>
                    </div>
                    <p className="text-slate-700 mt-1">{log.note}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </SideModel>
  );
};

export default ViewBooking;