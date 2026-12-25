import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Building2, CalendarCheck,
  CheckCircle2, Clock,
  ExternalLink, FileText,
  Image, MapPin,
  Phone, ShieldAlert,
  ShieldCheck, Sun,
  Trash2, User, UserCog,
} from 'lucide-react';
import Loader from '../../../UI/Loader';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';
import { getServiceById } from '../../../Redux/Services/bookingServices';
import { mapApiService } from './serviceHelpers';

const ViewBooking = ({
  booking,
  initialTab = 'details',
  onClose,
  onAssign,
  onComplete,
  onDelete,
}) => {
  const [drawerTab, setDrawerTab] = useState(initialTab);
  const [freshService, setFreshService] = useState(booking);
  const [loading, setLoading] = useState(false);

  const serviceRawId = booking?.rawId;

  useEffect(() => {
    if (!serviceRawId) return;
    const controller = new AbortController();

    const loadDetail = async () => {
      setLoading(true);
      try {
        const res = await getServiceById(serviceRawId, controller.signal);
        if (res?.data) {
          setFreshService(mapApiService(res.data));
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

    loadDetail();
    return () => controller.abort();
  }, [serviceRawId]);

  if (!booking) return null;

  const active = freshService || booking;
  const report = active.report || {};
  const canModify = !['completed', 'cancelled'].includes(active.statusRaw);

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
                {active.id} · {active.customerName}
              </h2>
              <StatusBadge status={active.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              Month {active.monthIndex} / 12 · Due {active.dueWindowStart} to {active.dueWindowEnd} ·{' '}
              {active.subscriptionId}
            </p>
          </div>
        </div>
      }
    >
      <div className="flex flex-col h-full">
        <div className="px-5 pt-2 border-b border-slate-200 flex items-center gap-5 overflow-x-auto bg-white shrink-0">
          {[
            { key: 'details', label: 'Visit Details' },
            { key: 'report', label: 'Service Report & Photos' },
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
          {loading && (
            <div className="bg-white rounded-xl border border-slate-200/80 px-3.5 py-2.5">
              <Loader variant="inline" size="sm" text="Refreshing service visit details..." />
            </div>
          )}

          {drawerTab === 'details' && (
            <>
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#00397F]" />
                  Visit Schedule &amp; Technician
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-slate-400 block">Service Month</span>
                    <span className="font-bold text-slate-900">Month {active.monthIndex} of 12</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Due Window</span>
                    <span className="font-semibold text-slate-800">
                      {active.dueWindowStart || '—'} → {active.dueWindowEnd || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Reschedules</span>
                    <span className="font-semibold text-slate-800">
                      {active.rescheduleCount} / {active.maxReschedules} used
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Scheduled Date</span>
                    <span className="font-semibold text-[#00397F]">
                      {active.scheduledDate || 'Not scheduled'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Time Slot</span>
                    <span className="font-semibold text-slate-800">
                      {active.scheduledSlot || active.preferredSlot || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Assigned Technician</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1">
                      <UserCog className="w-3.5 h-3.5 text-sky-600" />
                      {active.technicianName}
                    </span>
                  </div>
                </div>
                {active.rescheduleReason && (
                  <p className="pt-2 border-t border-slate-100 text-slate-600">
                    <strong>Reschedule Reason:</strong> {active.rescheduleReason}
                  </p>
                )}
                {active.missedOrCancelReason && (
                  <p className="pt-2 border-t border-rose-100 text-rose-700">
                    <strong>Reason:</strong> {active.missedOrCancelReason}
                  </p>
                )}
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#00397F]" />
                  Customer Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 block">Customer</span>
                    <span className="font-semibold text-slate-800">
                      {active.customerName} ({active.customerId})
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Mobile</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-[#00397F]" />
                      {active.customerMobile}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#00397F]" />
                  Property Address
                </h3>
                <p className="font-semibold text-slate-800">{active.siteName}</p>
                <p className="text-slate-600 inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#00397F] shrink-0" />
                  <span>
                    {active.propertyAddress} · Zone: {active.zone}
                  </span>
                </p>
                {active.accessInstructions && (
                  <p className="text-slate-500 pt-1 border-t border-slate-100">
                    <strong className="text-slate-600">Access:</strong> {active.accessInstructions}
                  </p>
                )}
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  Solar Installation Details
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-slate-400 block">Installation</span>
                    <span className="font-semibold text-slate-800">
                      {active.installationName || active.installationId}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Panels / Capacity</span>
                    <span className="font-semibold text-slate-800">
                      {active.panels} panels · {active.capacityKw}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Panel Make</span>
                    <span className="font-semibold text-slate-800">
                      {active.panelMakeModel || '—'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00397F]" />
                  Subscription
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 block">Subscription Number</span>
                    <span className="font-semibold text-slate-800">{active.subscriptionId}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Plan Name</span>
                    <span className="font-semibold text-slate-800">{active.planName}</span>
                  </div>
                </div>
              </div>

              {((canModify && (onAssign || onComplete)) || onDelete) && (
                <div className="bg-white rounded-xl border border-slate-200/80 p-4 flex flex-wrap items-center gap-2">
                  {canModify && onAssign && (
                    <button
                      type="button"
                      onClick={() => onAssign(active)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      <UserCog className="w-3.5 h-3.5" />
                      <span>{active.technicianRawId ? 'Reschedule / Reassign' : 'Assign / Schedule'}</span>
                    </button>
                  )}
                  {canModify && onComplete && (
                    <button
                      type="button"
                      onClick={() => onComplete(active)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 text-xs font-semibold text-[#00397F] cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Complete Visit</span>
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(active)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Visit</span>
                    </button>
                  )}
                </div>
              )}
            </>
          )}

          {drawerTab === 'report' && (
            <div className="space-y-4 text-xs">
              {report.safetyFlag && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-center gap-2 text-rose-700 font-medium">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>Safety issue flagged on this service report.</span>
                </div>
              )}

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#00397F]" />
                  Inspection Summary
                </h3>
                {!report.completedAt && !report.inspectionNotes ? (
                  <p className="text-slate-500">
                    Service report has not been submitted yet.
                  </p>
                ) : (
                  <div className="space-y-2 text-slate-700">
                    <div>
                      <span className="text-slate-400 block">Completed At</span>
                      <span className="font-semibold text-slate-800">{report.completedAt || '—'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Inspection Notes</span>
                      <p>{report.inspectionNotes || '—'}</p>
                    </div>
                    {report.recommendations && (
                      <div>
                        <span className="text-slate-400 block">Recommendations</span>
                        <p>{report.recommendations}</p>
                      </div>
                    )}
                    {report.partsRequired && (
                      <div>
                        <span className="text-slate-400 block">Parts Required</span>
                        <p>{report.partsRequired}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {(report.checklist || []).length > 0 && (
                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Checklist ({report.checklist.length})
                  </h3>
                  <div className="divide-y divide-slate-100">
                    {report.checklist.map((item, idx) => (
                      <div key={idx} className="py-2 flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-700">{item.item}</span>
                        <StatusBadge status={item.status} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    title: 'Before Photos',
                    items: report.beforePhotos || []
                  },
                  {
                    title: 'After Photos',
                    items: report.afterPhotos || []
                  },
                ].map(({ title, items }) => (
                  <div
                    key={title}
                    className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5"
                  >
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Image className="w-3.5 h-3.5 text-[#00397F]" />
                      {title} ({items.length})
                    </h3>
                    {items.length === 0 ? (
                      <p className="text-slate-400">No photos uploaded.</p>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {items.map((photo, idx) => (
                          <a
                            key={`${photo.label}-${idx}`}
                            href={photo.url || '#'}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg border border-slate-200 overflow-hidden bg-slate-50 hover:border-[#00397F] transition-colors"
                          >
                            {photo.url && (
                              <img
                                src={photo.url}
                                alt={photo.label}
                                className="w-full h-24 object-cover"
                              />
                            )}
                            <div className="p-1.5 flex items-center justify-between gap-1 text-[10.5px]">
                              <span className="truncate text-slate-700">{photo.label}</span>
                              <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                            </div>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </SideModel>
  );
};

export default ViewBooking;