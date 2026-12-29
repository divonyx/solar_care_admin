import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  AlertTriangle,
  CalendarCheck,
  Clock,
  UserCog,
} from 'lucide-react';
import Card from '../../../UI/Card';
import ConfirmModel from '../../../UI/ConfirmModel';
import Loader from '../../../UI/Loader';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import {
  assignOrScheduleService,
  completeService,
  deleteService,
  getServiceCalendar,
} from '../../../Redux/Services/bookingServices';
import { mapApiService, TIME_SLOT_OPTIONS } from '../Booking/serviceHelpers';
import AssignServiceModal from '../Booking/AssignServiceModal';
import CompleteServiceModal from '../Booking/CompleteServiceModal';
import ViewBooking from '../Booking/ViewBooking';
import { useTranslation } from '../../../../i18n/languageContextValue';

const CHIP_STYLES = {
  not_scheduled: 'bg-amber-50 border-amber-200 text-amber-800',
  scheduled: 'bg-sky-50 border-sky-200 text-sky-800',
  assigned: 'bg-indigo-50 border-indigo-200 text-indigo-800',
  reschedule_requested: 'bg-orange-50 border-orange-200 text-orange-800',
  in_progress: 'bg-violet-50 border-violet-200 text-violet-800',
  completed: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  missed: 'bg-rose-50 border-rose-200 text-rose-800',
  cancelled: 'bg-slate-100 border-slate-200 text-slate-600',
};

const MODE_TO_API_VIEW = {
  monthly: 'month',
  weekly: 'week',
  daily: 'day',
};

const pad2 = (n) => String(n).padStart(2, '0');
const toIsoDate = (date) => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

const getMonthGridCells = (year, monthIndex) => {
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const mondayOffset = (firstDay.getDay() + 6) % 7;

  const cells = [];
  for (let i = 0; i < mondayOffset; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      day,
      date: `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`,
    });
  }
  return cells;
};

const getWeekDays = (anchorIso) => {
  const anchor = anchorIso ? new Date(`${anchorIso}T00:00:00`) : new Date();
  if (Number.isNaN(anchor.getTime())) return [];
  const mondayOffset = (anchor.getDay() + 6) % 7;
  const monday = new Date(anchor);
  monday.setDate(anchor.getDate() - mondayOffset);

  return Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    return {
      date: toIsoDate(d),
      label: d.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' }),
    };
  });
};

const mapCalendarItem = (item) => ({
  ...mapApiService(item),
  calendarDate: item.calendar_date || item.scheduled_date || item.due_window_start || '',
  timeLabel: item.time_label || '',
  calendarTitle: item.title || '',
});

const Jobs = () => {
  const { t } = useTranslation();
  const [todayIso] = useState(() => toIsoDate(new Date()));
  const [calendarMode, setCalendarMode] = useState('monthly');
  const [selectedDailyDate, setSelectedDailyDate] = useState(todayIso);

  const [events, setEvents] = useState([]);
  const [groupedByDate, setGroupedByDate] = useState({});
  const [blockedByDate, setBlockedByDate] = useState({});
  const [rangeInfo, setRangeInfo] = useState({
    working_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    daily_slot_capacity: 7,
  });
  const [summary, setSummary] = useState({
    today_schedule: 0,
    overdue_jobs: 0,
    pending_assignment: 0,
    blocked_dates_count: 0,
    visible_events: 0,
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [assignModalState, setAssignModalState] = useState({
    isOpen: false,
    service: null,
  });
  const [completeModalState, setCompleteModalState] = useState({
    isOpen: false,
    service: null,
  });
  const [deleteState, setDeleteState] = useState({
    isOpen: false,
    service: null,
  });

  const refreshData = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  const activeMonth = useMemo(() => {
    const [year, month] = todayIso.split('-').map(Number);
    return { year, month: month - 1 };
  }, [todayIso]);

  const weekDays = useMemo(() => getWeekDays(selectedDailyDate), [selectedDailyDate]);

  useEffect(() => {
    const controller = new AbortController();

    const loadCalendar = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getServiceCalendar(
          { view: MODE_TO_API_VIEW[calendarMode] || 'month' },
          controller.signal
        );

        const list = Array.isArray(res?.data) ? res.data.map(mapCalendarItem) : [];
        setEvents(list);

        const nextByDate = {};
        if (res?.grouped_by_date && typeof res.grouped_by_date === 'object') {
          Object.entries(res.grouped_by_date).forEach(([dateKey, items]) => {
            nextByDate[dateKey] = Array.isArray(items) ? items.map(mapCalendarItem) : [];
          });
        }
        setGroupedByDate(nextByDate);

        setBlockedByDate(
          res?.blocked_by_date && typeof res.blocked_by_date === 'object' ? res.blocked_by_date : {}
        );

        if (res?.range) {
          setRangeInfo({
            working_days: Array.isArray(res.range.working_days)
              ? res.range.working_days
              : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
            daily_slot_capacity: Number(res.range.daily_slot_capacity ?? 7),
          });
        }

        if (res?.summary) {
          setSummary({
            today_schedule: Number(res.summary.today_schedule ?? 0),
            overdue_jobs: Number(res.summary.overdue_jobs ?? 0),
            pending_assignment: Number(res.summary.pending_assignment ?? 0),
            blocked_dates_count: Number(res.summary.blocked_dates_count ?? 0),
            visible_events: Number(res.summary.visible_events ?? list.length),
          });
        }
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        const msg = err.response?.data?.message || err.message || t('calendar.loadFailed');
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadCalendar();
    return () => controller.abort();
  }, [calendarMode, refreshKey, t]);

  const getEventsForDate = (dateIso) => {
    const bucket = groupedByDate[dateIso];
    return Array.isArray(bucket)
      ? bucket
      : events.filter((ev) => ev.calendarDate === dateIso);
  };

  const selectedService = useMemo(
    () => events.find((s) => s.rawId === selectedServiceId) || null,
    [events, selectedServiceId]
  );

  const monthCells = useMemo(
    () => getMonthGridCells(activeMonth.year, activeMonth.month),
    [activeMonth]
  );

  const monthTitle = new Date(activeMonth.year, activeMonth.month, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const handleAssignSubmit = async ({ serviceId, payload }) => {
    setSubmitting(true);
    try {
      const res = await assignOrScheduleService(serviceId, {
        technician_id: payload.technician_id,
        scheduled_date: payload.scheduled_date,
        scheduled_slot: payload.scheduled_slot,
      });
      toast.success(res?.message || t('calendar.assignSuccess'));
      setAssignModalState({ isOpen: false, service: null });
      refreshData();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('calendar.assignFailed');
      toast.error(msg);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteSubmit = async (serviceId, formData) => {
    setSubmitting(true);
    try {
      const res = await completeService(serviceId, formData);
      toast.success(res?.message || t('calendar.completeSuccess'));
      setCompleteModalState({ isOpen: false, service: null });
      refreshData();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('calendar.completeFailed');
      toast.error(msg);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    const target = deleteState.service;
    if (!target) return;

    setSubmitting(true);
    try {
      const res = await deleteService(target.rawId);
      toast.success(res?.message || t('calendar.deleteSuccess'));
      if (selectedServiceId === target.rawId) setSelectedServiceId(null);
      refreshData();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('calendar.deleteFailed');
      toast.error(msg);
    } finally {
      setSubmitting(false);
      setDeleteState({ isOpen: false, service: null });
    }
  };

  const renderEventChip = (ev) => (
    <button
      key={ev.rawId}
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setSelectedServiceId(ev.rawId);
      }}
      title={`${ev.id} · ${ev.customerName} · ${ev.status}`}
      className={`w-full text-left px-1.5 py-0.5 rounded border text-[10.5px] font-semibold truncate cursor-pointer ${ev.isOverdue
        ? 'bg-rose-50 border-rose-300 text-rose-800'
        : CHIP_STYLES[ev.statusRaw] || 'bg-slate-50 border-slate-200 text-slate-700'
        }`}
    >
      {ev.calendarTitle || `${ev.timeLabel ? `${ev.timeLabel} · ` : ''}${ev.customerName}`}
    </button>
  );

  const dayEvents = getEventsForDate(selectedDailyDate);

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('calendar.title')}
        subtitle={t('calendar.subtitle')}
      />

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs sm:text-sm text-rose-700"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title={t('calendar.todaySchedule')}
          value={summary.today_schedule}
          icon={CalendarCheck}
        />
        <StatCard
          title={t('calendar.overdueJobs')}
          value={summary.overdue_jobs}
          icon={AlertTriangle}
        />
        <StatCard
          title={t('calendar.pendingAssignment')}
          value={summary.pending_assignment}
          icon={UserCog}
        />
        <StatCard
          title={t('calendar.blockedDates')}
          value={summary.blocked_dates_count}
          icon={Clock}
        />
      </div>

      <Card
        title={`${t('calendar.cardTitlePrefix')} ${monthTitle}`}
        subtitle={`${t('calendar.workingDays')}: ${rangeInfo.working_days.map((d) => t(`calendar.days.${d}`, d)).join(', ')} · ${t('calendar.dailyCapacity')}: ${rangeInfo.daily_slot_capacity} · ${summary.visible_events} ${t('calendar.visibleEvents')}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap p-1 rounded-lg bg-slate-100 gap-1">
              {[
                { key: 'monthly', label: t('calendar.monthView') },
                { key: 'weekly', label: t('calendar.weekView') },
                { key: 'daily', label: t('calendar.dayView') },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setCalendarMode(tab.key)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${calendarMode === tab.key
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        }
      >
        <div className="relative min-h-[240px]">
          {loading && events.length === 0 ? (
            <Loader size="md" text={t('calendar.loadingCalendar')} />
          ) : (
            <>
              {calendarMode === 'monthly' && (
                <div className="overflow-x-auto">
                  <div className="min-w-[680px]">
                    <div className="grid grid-cols-7 gap-1.5 mb-1.5 text-center text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                        <div key={d} className="py-1">
                          {t(`calendar.days.${d}`, d)}
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1.5">
                      {monthCells.map((cell, idx) => {
                        if (!cell) {
                          return (
                            <div
                              key={`empty-${idx}`}
                              className="min-h-[86px] rounded-lg bg-slate-50/50 border border-slate-100"
                            />
                          );
                        }
                        const cellEvents = getEventsForDate(cell.date);
                        const blocked = blockedByDate[cell.date];
                        const isToday = cell.date === todayIso;

                        return (
                          <div
                            key={cell.date}
                            onClick={() => {
                              setSelectedDailyDate(cell.date);
                              setCalendarMode('daily');
                            }}
                            className={`min-h-[92px] rounded-lg border p-1.5 transition-colors cursor-pointer ${blocked
                              ? 'bg-rose-50/50 border-rose-200'
                              : isToday
                                ? 'bg-blue-50/50 border-blue-400'
                                : 'bg-white border-slate-200/80 hover:border-blue-300'}`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span
                                className={`text-xs font-bold ${isToday
                                  ? 'w-5 h-5 rounded-full bg-[#00397F] text-white flex items-center justify-center'
                                  : 'text-slate-700'}`}
                              >
                                {cell.day}
                              </span>
                              {blocked ? (
                                <span className="text-[9.5px] font-semibold text-rose-700 bg-rose-100 px-1.5 py-0.5 rounded truncate max-w-[72px]">
                                  {blocked.type || blocked.label || t('calendar.blockedBadge')}
                                </span>
                              ) : (
                                cellEvents.length > 0 && (
                                  <span className="text-[10px] font-semibold text-slate-400">
                                    {cellEvents.length}
                                  </span>
                                )
                              )}
                            </div>
                            <div className="space-y-1">
                              {cellEvents.slice(0, 2).map(renderEventChip)}
                              {cellEvents.length > 2 && (
                                <div className="text-[10px] font-semibold text-[#00397F] pl-1">
                                  +{cellEvents.length - 2} {t('calendar.moreLabel')}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {calendarMode === 'weekly' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs">
                    <label className="font-semibold text-slate-600">{t('calendar.weekOf')}</label>
                    <input
                      type="date"
                      value={selectedDailyDate}
                      onChange={(e) => setSelectedDailyDate(e.target.value)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#00397F] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 xl:grid-cols-7 gap-2.5">
                    {weekDays.map((day) => {
                      const dayList = getEventsForDate(day.date);
                      const isToday = day.date === todayIso;
                      return (
                        <div
                          key={day.date}
                          className={`rounded-xl border p-2.5 space-y-2 ${isToday
                            ? 'bg-blue-50/40 border-blue-300'
                            : 'bg-slate-50/60 border-slate-200/80'}`}
                        >
                          <div className="flex items-center justify-between border-b border-slate-200/70 pb-1.5">
                            <span className="text-xs font-bold text-slate-800">{day.label}</span>
                            <span className="text-[10.5px] text-slate-500">{dayList.length}</span>
                          </div>
                          {dayList.length === 0 ? (
                            <p className="text-[11px] text-slate-400 py-5 text-center">{t('calendar.noVisits')}</p>
                          ) : (
                            dayList.map((ev) => (
                              <button
                                key={ev.rawId}
                                type="button"
                                onClick={() => setSelectedServiceId(ev.rawId)}
                                className={`w-full text-left rounded-lg border p-2 transition-shadow hover:shadow-xs cursor-pointer ${CHIP_STYLES[ev.statusRaw] || 'bg-white border-slate-200 text-slate-700'}`}
                              >
                                <div className="flex items-center justify-between gap-1 text-[10.5px] font-bold">
                                  <span className="truncate">{ev.id}</span>
                                  <span>{ev.timeLabel || ''}</span>
                                </div>
                                <div className="text-xs font-semibold truncate mt-0.5">
                                  {ev.customerName}
                                </div>
                                <div className="text-[10.5px] opacity-80 truncate">
                                  {ev.zone} · {ev.technicianName}
                                </div>
                              </button>
                            ))
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {calendarMode === 'daily' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-semibold text-slate-600">{t('calendar.selectDate')}</label>
                      <input
                        type="date"
                        value={selectedDailyDate}
                        onChange={(e) => setSelectedDailyDate(e.target.value)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#00397F] focus:outline-none"
                      />
                    </div>
                    <span className="text-xs text-slate-500">
                      {dayEvents.length} {t('calendar.visitsOn')} {selectedDailyDate}
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 overflow-hidden">
                    {[...TIME_SLOT_OPTIONS, 'Unscheduled Slot'].map((slot) => {
                      const slotEvents = dayEvents.filter((ev) =>
                        slot === 'Unscheduled Slot'
                          ? !ev.scheduledSlot || !TIME_SLOT_OPTIONS.includes(ev.scheduledSlot)
                          : ev.scheduledSlot === slot
                      );
                      return (
                        <div
                          key={slot}
                          className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-3 bg-white hover:bg-slate-50/50"
                        >
                          <div className="w-36 shrink-0 text-xs font-bold text-slate-700 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>{slot === 'Unscheduled Slot' ? t('calendar.unscheduledSlot') : slot}</span>
                          </div>
                          <div className="flex-1 flex flex-wrap gap-2">
                            {slotEvents.length === 0 ? (
                              <span className="text-xs text-slate-400">{t('calendar.openSlot')}</span>
                            ) : (
                              slotEvents.map((ev) => (
                                <button
                                  key={ev.rawId}
                                  type="button"
                                  onClick={() => setSelectedServiceId(ev.rawId)}
                                  className={`inline-flex flex-wrap items-center gap-2 rounded-lg border px-3 py-1.5 text-left cursor-pointer ${CHIP_STYLES[ev.statusRaw] || 'bg-slate-50 border-slate-200'
                                    }`}
                                >
                                  <span className="text-xs font-bold">{ev.id}</span>
                                  <span className="text-xs font-semibold">{ev.customerName}</span>
                                  <span className="text-[11px] opacity-80">
                                    ({ev.siteName} · {ev.technicianName})
                                  </span>
                                  <StatusBadge status={ev.status} />
                                </button>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {loading && events.length > 0 && (
                <Loader variant="overlay" size="md" text={t('calendar.refreshingCalendar')} />
              )}
            </>
          )}
        </div>
      </Card>

      {selectedService && (
        <ViewBooking
          key={`${selectedService.rawId}-${refreshKey}`}
          booking={selectedService}
          initialTab="details"
          onClose={() => setSelectedServiceId(null)}
          onAssign={(svc) => setAssignModalState({
            isOpen: true,
            service: svc
          })}
          onComplete={(svc) => setCompleteModalState({
            isOpen: true,
            service: svc
          })}
          onDelete={(svc) => setDeleteState({
            isOpen: true,
            service: svc
          })}
        />
      )}

      {assignModalState.isOpen && (
        <AssignServiceModal
          key={assignModalState.service?.rawId || 'assign-calendar'}
          isOpen={assignModalState.isOpen}
          service={assignModalState.service}
          submitting={submitting}
          onClose={() => setAssignModalState({
            isOpen: false,
            service: null
          })}
          onSubmit={handleAssignSubmit}
        />
      )}

      {completeModalState.isOpen && completeModalState.service && (
        <CompleteServiceModal
          key={completeModalState.service.rawId}
          isOpen={completeModalState.isOpen}
          service={completeModalState.service}
          submitting={submitting}
          onClose={() => setCompleteModalState({
            isOpen: false,
            service: null
          })}
          onSubmit={handleCompleteSubmit}
        />
      )}

      {deleteState.isOpen && (
        <ConfirmModel
          isOpen={deleteState.isOpen}
          onClose={() => setDeleteState({
            isOpen: false,
            service: null
          })}
          onConfirm={handleConfirmDelete}
          variant="danger"
          title={t('bookings.confirmDeleteTitle')}
          description={
            deleteState.service
              ? `${t('bookings.deleteDescPrefix')} ${deleteState.service.id} (${deleteState.service.customerName})?`
              : ''
          }
          confirmLabel={t('bookings.delete')}
        />
      )}
    </div>
  );
};

export default Jobs;