import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  CalendarCheck,
  CheckCircle2,
  Clock, Eye,
  Search, Trash2,
  UserCog,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import {
  assignOrScheduleService,
  completeService,
  deleteService,
  getServices,
} from '../../../Redux/Services/bookingServices';
import {
  assignJobsToTechnician,
  getTechnicians,
} from '../../../Redux/Services/technicianServices';
import { mapApiService, SERVICE_STATUS_OPTIONS } from './serviceHelpers';
import AssignServiceModal from './AssignServiceModal';
import CompleteServiceModal from './CompleteServiceModal';
import ViewBooking from './ViewBooking';

const Bookings = () => {
  const [services, setServices] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    today_jobs: 0,
    not_scheduled: 0,
    scheduled_or_assigned: 0,
    reschedule_requested: 0,
    completed: 0,
    missed: 0,
    cancelled: 0,
  });
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
    total_pages: 1,
  });
  const [selectedRowIds, setSelectedRowIds] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [viewState, setViewState] = useState({
    serviceId: null,
    initialTab: 'details',
  });
  const [assignModalState, setAssignModalState] = useState({
    isOpen: false,
    service: null,
    bulkServices: [],
  });
  const [completeModalState, setCompleteModalState] = useState({
    isOpen: false,
    service: null,
  });
  const [deleteState, setDeleteState] = useState({
    isOpen: false,
    service: null,
  });

  const refreshServices = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const controller = new AbortController();
    getTechnicians({ page: 1, limit: 100 }, controller.signal)
      .then((res) => {
        if (Array.isArray(res?.data)) {
          setTechnicians(res.data);
        }
      })
      .catch(() => { });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const fetchServicesList = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getServices(
          {
            page: currentPage,
            limit: pageSize,
            search: debouncedSearch,
            status: statusFilter,
          },
          controller.signal
        );

        const rows = Array.isArray(res?.data) ? res.data.map(mapApiService) : [];
        setServices(rows);
        setSelectedRowIds([]);

        if (res?.summary) {
          setSummary({
            total: Number(res.summary.total ?? rows.length),
            today_jobs: Number(res.summary.today_jobs ?? 0),
            not_scheduled: Number(res.summary.not_scheduled ?? 0),
            scheduled_or_assigned: Number(res.summary.scheduled_or_assigned ?? 0),
            reschedule_requested: Number(res.summary.reschedule_requested ?? 0),
            completed: Number(res.summary.completed ?? 0),
            missed: Number(res.summary.missed ?? 0),
            cancelled: Number(res.summary.cancelled ?? 0),
          });
        }

        if (res?.pagination) {
          setPagination({
            total: Number(res.pagination.total ?? rows.length),
            page: Number(res.pagination.page ?? currentPage),
            limit: Number(res.pagination.limit ?? pageSize),
            total_pages: Number(res.pagination.total_pages ?? 1),
          });
        } else {
          setPagination({
            total: rows.length,
            page: currentPage,
            limit: pageSize,
            total_pages: 1,
          });
        }
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        const msg = err.response?.data?.message || err.message || 'Failed to load service visits.';
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchServicesList();
    return () => controller.abort();
  }, [currentPage, pageSize, debouncedSearch, statusFilter, refreshKey]);

  const selectedService = useMemo(
    () => services.find((s) => s.rawId === viewState.serviceId) || null,
    [services, viewState.serviceId]
  );

  const assignableRows = useMemo(
    () => services.filter((s) => !['completed', 'cancelled'].includes(s.statusRaw)),
    [services]
  );

  const allAssignableSelected =
    assignableRows.length > 0 &&
    assignableRows.every((row) => selectedRowIds.includes(row.rawId));

  const toggleSelectAll = () => {
    if (allAssignableSelected) {
      setSelectedRowIds([]);
    } else {
      setSelectedRowIds(assignableRows.map((row) => row.rawId));
    }
  };

  const toggleRowSelection = (rawId) => {
    setSelectedRowIds((prev) =>
      prev.includes(rawId) ? prev.filter((id) => id !== rawId) : [...prev, rawId]
    );
  };

  const handleAssignSubmit = async ({ isBulk, serviceId, serviceIds, payload }) => {
    setSubmitting(true);
    try {
      if (isBulk) {
        const res = await assignJobsToTechnician({
          technician_id: payload.technician_id,
          service_ids: serviceIds,
          scheduled_date: payload.scheduled_date,
          scheduled_slot: payload.scheduled_slot,
          travel_attendance_notes: payload.travel_attendance_notes,
        });
        toast.success(res?.message || `${serviceIds.length} service job(s) assigned successfully.`);
      } else {
        const res = await assignOrScheduleService(serviceId, {
          technician_id: payload.technician_id,
          scheduled_date: payload.scheduled_date,
          scheduled_slot: payload.scheduled_slot,
        });
        toast.success(res?.message || 'Service visit scheduled & assigned successfully.');
      }
      setAssignModalState({ isOpen: false, service: null, bulkServices: [] });
      setSelectedRowIds([]);
      refreshServices();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to assign service visit.';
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
      toast.success(res?.message || 'Service visit marked as completed.');
      setCompleteModalState({ isOpen: false, service: null });
      refreshServices();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to complete service visit.';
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
      toast.success(res?.message || 'Service visit deleted successfully.');
      if (viewState.serviceId === target.rawId) {
        setViewState({ serviceId: null, initialTab: 'details' });
      }
      refreshServices();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to delete service visit.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
      setDeleteState({ isOpen: false, service: null });
    }
  };

  const columns = [
    {
      key: 'select',
      header: (
        <input
          type="checkbox"
          aria-label="Select all assignable services"
          checked={allAssignableSelected}
          onChange={toggleSelectAll}
          onClick={(e) => e.stopPropagation()}
          className="rounded border-slate-300 text-[#00397F] cursor-pointer"
        />
      ),
      align: 'center',
      render: (row) => {
        const disabled = ['completed', 'cancelled'].includes(row.statusRaw);
        return (
          <input
            type="checkbox"
            disabled={disabled}
            checked={selectedRowIds.includes(row.rawId)}
            onChange={() => toggleRowSelection(row.rawId)}
            onClick={(e) => e.stopPropagation()}
            className="rounded border-slate-300 text-[#00397F] disabled:opacity-30 cursor-pointer"
          />
        );
      },
    },
    {
      key: 'id',
      header: 'Service ID',
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="font-bold text-slate-800">{row.id}</div>
          <div className="text-[11px] text-slate-400">
            Month {row.monthIndex}/12 · {row.subscriptionId}
          </div>
        </div>
      ),
    },
    {
      key: 'customerName',
      header: 'Customer',
      render: (row) => (
        <div className="min-w-[140px]">
          <div className="font-medium text-slate-800">{row.customerName}</div>
          <div className="text-[11px] text-slate-400">{row.customerMobile}</div>
        </div>
      ),
    },
    {
      key: 'siteName',
      header: 'Property / Solar',
      render: (row) => (
        <div className="min-w-[170px] max-w-[230px]">
          <div className="text-xs font-medium text-slate-800 truncate">{row.siteName}</div>
          <div className="text-[11px] text-slate-400 truncate">
            {row.zone} · {row.panels} panels ({row.capacityKw})
          </div>
        </div>
      ),
    },
    {
      key: 'dueWindow',
      header: 'Due Window',
      render: (row) => (
        <div className="text-xs whitespace-nowrap">
          <div className="text-slate-700">{row.dueWindowStart || '—'}</div>
          <div className="text-[11px] text-slate-400">to {row.dueWindowEnd || '—'}</div>
        </div>
      ),
    },
    {
      key: 'schedule',
      header: 'Scheduled / Slot',
      render: (row) => (
        <div className="text-xs whitespace-nowrap">
          <div className="font-medium text-slate-800">{row.scheduledDate || 'Not scheduled'}</div>
          <div className="text-[11px] text-slate-400">{row.scheduledSlot || '—'}</div>
        </div>
      ),
    },
    {
      key: 'technicianName',
      header: 'Technician',
      render: (row) => (
        <div className="whitespace-nowrap">
          <span
            className={`text-xs font-medium ${row.technicianRawId ? 'text-slate-800' : 'text-amber-700'
              }`}
          >
            {row.technicianName}
          </span>
          {row.technicianCode && (
            <div className="text-[10.5px] text-slate-400">{row.technicianCode}</div>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <div className="whitespace-nowrap">
          <StatusBadge status={row.status} />
          {row.isOverdue && (
            <span className="block mt-0.5 text-[10px] font-semibold text-rose-600">Overdue</span>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'center',
      render: (row) => (
        <ActionMenu
          label={`Actions for ${row.id}`}
          menuWidthClass="min-w-[205px]"
          items={[
            {
              label: 'View Visit',
              icon: Eye,
              tone: 'success',
              onClick: () =>
                setViewState({
                  serviceId: row.rawId,
                  initialTab: 'details',
                }),
            },
            ...(row.statusRaw !== 'completed' && row.statusRaw !== 'cancelled'
              ? [
                {
                  label: row.technicianRawId ? 'Reschedule / Reassign' : 'Assign / Schedule',
                  icon: UserCog,
                  tone: 'info',
                  onClick: () =>
                    setAssignModalState({
                      isOpen: true,
                      service: row,
                      bulkServices: [],
                    }),
                },
                {
                  label: 'Complete Visit',
                  icon: CheckCircle2,
                  tone: 'success',
                  onClick: () =>
                    setCompleteModalState({
                      isOpen: true,
                      service: row,
                    }),
                },
              ]
              : []),
            {
              label: 'Delete Visit',
              icon: Trash2,
              tone: 'danger',
              divider: true,
              onClick: () =>
                setDeleteState({
                  isOpen: true,
                  service: row,
                }),
            },
          ]}
        />
      ),
    },
  ];

  const deleteTarget = deleteState.service;
  const selectedBulkServices = services.filter((s) => selectedRowIds.includes(s.rawId));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Service & Bookings"
        subtitle="Manage subscription visit schedules, technician assignments, completions & reports"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {selectedRowIds.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  setAssignModalState({
                    isOpen: true,
                    service: null,
                    bulkServices: selectedBulkServices,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
              >
                <UserCog className="w-4 h-4" />
                <span>Bulk Assign ({selectedRowIds.length})</span>
              </button>
            )}
          </div>
        }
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
          title="Total Visits"
          value={summary.total}
          icon={CalendarCheck}
        />
        <StatCard
          title="Not Scheduled"
          value={summary.not_scheduled}
          icon={Clock}
        />
        <StatCard
          title="Scheduled / Assigned"
          value={summary.scheduled_or_assigned}
          icon={UserCog}
        />
        <StatCard
          title="Completed Visits"
          value={summary.completed}
          icon={CheckCircle2}
        />
      </div>

      <DataTable
        columns={columns}
        data={services}
        loading={loading}
        loadingText="Loading service visits..."
        minTableWidth="min-w-[1160px]"
        emptyMessage="No service visits match your search or filters."
        onRowClick={(row) =>
          setViewState({
            serviceId: row.rawId,
            initialTab: 'details',
          })
        }
        toolbar={
          <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
            <div className="relative flex items-center flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by service ID, customer, property, subscription or technician..."
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 lg:flex items-center gap-2">
              <select
                aria-label="Filter by service status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Statuses</option>
                {SERVICE_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: pagination.total,
          itemLabel: 'visits',
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedService && (
        <ViewBooking
          key={`${selectedService.rawId}-${viewState.initialTab}-${refreshKey}`}
          booking={selectedService}
          initialTab={viewState.initialTab}
          onClose={() => setViewState({
            serviceId: null,
            initialTab: 'details'
          })}
          onAssign={(svc) =>
            setAssignModalState({
              isOpen: true,
              service: svc,
              bulkServices: [],
            })
          }
          onComplete={(svc) =>
            setCompleteModalState({
              isOpen: true,
              service: svc,
            })
          }
          onDelete={(svc) =>
            setDeleteState({
              isOpen: true,
              service: svc,
            })
          }
        />
      )}

      {assignModalState.isOpen && (
        <AssignServiceModal
          key={
            assignModalState.service?.rawId ||
            `bulk-${assignModalState.bulkServices.map((s) => s.rawId).join('-')}`
          }
          isOpen={assignModalState.isOpen}
          service={assignModalState.service}
          selectedServices={assignModalState.bulkServices}
          submitting={submitting}
          onClose={() =>
            setAssignModalState({
              isOpen: false,
              service: null,
              bulkServices: [],
            })
          }
          onSubmit={handleAssignSubmit}
        />
      )}

      {completeModalState.isOpen && completeModalState.service && (
        <CompleteServiceModal
          key={completeModalState.service.rawId}
          isOpen={completeModalState.isOpen}
          service={completeModalState.service}
          submitting={submitting}
          onClose={() =>
            setCompleteModalState({
              isOpen: false,
              service: null,
            })
          }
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
          title="Delete Service Visit"
          description={
            deleteTarget
              ? `Are you sure you want to delete service visit ${deleteTarget.id} (${deleteTarget.customerName})?`
              : ''
          }
          confirmLabel="Delete"
        />
      )}
    </div>
  );
};

export default Bookings;