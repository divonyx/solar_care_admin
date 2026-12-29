import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  CalendarCheck,
  CheckCircle2, Edit3,
  Eye, Plus, Wrench,
  Search, Star,
  Trash2, UserCheck,
  Users, UserX,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import {
  assignJobsToTechnician,
  createTechnician,
  deleteTechnician,
  getTechnicians,
  updateTechnician,
  updateTechnicianStatus,
} from '../../../Redux/Services/technicianServices';
import {
  formatSkillLabel,
  mapApiTechnician,
  TECHNICIAN_STATUS_OPTIONS,
} from './technicianHelpers';
import AddTechnician from './AddTechnician';
import AssignJobsModal from './AssignJobsModal';
import ViewTechnician from './ViewTechnician';
import { useTranslation } from '../../../../i18n/languageContextValue';

function TechAvatar({
  name = 'T',
  avatarUrl,
  tone = 'bg-blue-100 text-[#00397F]',
  statusRaw }) {
  const [imgFailed, setImgFailed] = useState(false);

  const initials =
    String(name || 'T')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'T';

  return (
    <div className="relative shrink-0">
      {avatarUrl && !imgFailed ? (
        <img
          src={avatarUrl}
          alt={name}
          onError={() => setImgFailed(true)}
          className="w-9 h-9 rounded-full object-cover ring-1 ring-slate-200"
        />
      ) : (
        <span
          className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${tone}`}
        >
          {initials}
        </span>
      )}
      <span
        className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-white ${statusRaw === 'active'
          ? 'bg-emerald-500'
          : statusRaw === 'on_leave'
            ? 'bg-amber-500'
            : 'bg-slate-400'}`}
      />
    </div>
  );
}

const Technicians = () => {
  const { t } = useTranslation();
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    total_pages: 1,
  });
  const [refreshKey, setRefreshKey] = useState(0);

  const [drawerState, setDrawerState] = useState({
    techId: null,
    initialTab: 'profile',
  });
  const [formModalState, setFormModalState] = useState({
    isOpen: false,
    technician: null,
  });
  const [assignModalState, setAssignModalState] = useState({
    isOpen: false,
    technician: null,
  });
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    actionType: null,
    technician: null,
  });

  const refreshTechnicians = useCallback(() => {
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

    const fetchTechniciansList = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getTechnicians(
          {
            page: currentPage,
            limit: pageSize,
            search: debouncedSearch,
            status: statusFilter,
          },
          controller.signal
        );

        const rows = Array.isArray(res?.data) ? res.data.map(mapApiTechnician) : [];
        setTechnicians(rows);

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
        const msg = err.response?.data?.message || err.message || t('technicians.loadFailed');
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchTechniciansList();
    return () => controller.abort();
  }, [currentPage, pageSize, debouncedSearch, statusFilter, refreshKey, t]);

  const selectedTechnician = useMemo(
    () => technicians.find((t) => t.rawId === drawerState.techId) || null,
    [technicians, drawerState.techId]
  );

  const stats = useMemo(() => {
    const total = pagination.total || technicians.length;
    const activeCount = technicians.filter((t) => t.statusRaw === 'active').length;
    const activeJobs = technicians.reduce((sum, t) => sum + (t.workload?.activeJobs || 0), 0);
    const totalAssignments = technicians.reduce(
      (sum, t) => sum + (t.workload?.totalAssignments || 0),
      0
    );
    const completedJobs = technicians.reduce(
      (sum, t) => sum + (t.workload?.completedJobs || 0),
      0
    );
    const completionRate =
      totalAssignments > 0 ? Math.round((completedJobs / totalAssignments) * 100) : 0;
    return { total, activeCount, activeJobs, completionRate };
  }, [technicians, pagination.total]);

  const handleSaveTechnician = async (formData, editingRawId) => {
    setSubmitting(true);
    try {
      if (editingRawId) {
        const res = await updateTechnician(editingRawId, formData);
        toast.success(res?.message || t('technicians.updatedSuccess'));
      } else {
        const res = await createTechnician(formData);
        toast.success(res?.message || t('technicians.createdSuccess'));
        setCurrentPage(1);
      }
      setFormModalState({
        isOpen: false,
        technician: null
      });
      refreshTechnicians();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('technicians.saveFailed');
      toast.error(msg);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignJobs = async (payload) => {
    setSubmitting(true);
    try {
      const res = await assignJobsToTechnician(payload);
      toast.success(
        res?.message || `${payload.service_ids.length} ${t('technicians.assignBulkSuffix')}`
      );
      setAssignModalState({ isOpen: false, technician: null });
      refreshTechnicians();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('technicians.assignFailed');
      toast.error(msg);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmAction = async () => {
    const { actionType, technician } = confirmState;
    if (!technician) return;

    setSubmitting(true);
    try {
      if (actionType === 'status') {
        const nextStatus = technician.statusRaw === 'inactive' ? 'active' : 'inactive';
        const res = await updateTechnicianStatus(technician.rawId, nextStatus);
        toast.success(
          res?.message ||
          (nextStatus === 'active' ? t('technicians.activatedSuccess') : t('technicians.deactivatedSuccess'))
        );
      } else if (actionType === 'delete') {
        const res = await deleteTechnician(technician.rawId);
        toast.success(res?.message || t('technicians.deletedSuccess'));
        if (drawerState.techId === technician.rawId) {
          setDrawerState({ techId: null, initialTab: 'profile' });
        }
      }
      refreshTechnicians();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('technicians.actionFailed');
      toast.error(msg);
    } finally {
      setSubmitting(false);
      setConfirmState({
        isOpen: false,
        actionType: null,
        technician: null
      });
    }
  };

  const columns = [
    {
      key: 'id',
      header: t('technicians.colCode'),
      className: 'font-semibold text-slate-700 whitespace-nowrap',
    },
    {
      key: 'name',
      header: t('technicians.colTechnician'),
      render: (row) => (
        <div className="flex items-center gap-2.5 min-w-[185px]">
          <TechAvatar
            key={row.avatarUrl || row.rawId}
            name={row.name}
            avatarUrl={row.avatarUrl}
            tone={row.avatarTone}
            statusRaw={row.statusRaw}
          />
          <div className="min-w-0">
            <div className="font-semibold text-slate-800 truncate">{row.name}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'mobile',
      header: t('technicians.colPhoneEmail'),
      render: (row) => (
        <div className="text-xs whitespace-nowrap">
          <div className="text-slate-700 font-medium">{row.mobile}</div>
          <div className="text-[11px] text-slate-400">{row.email || '—'}</div>
        </div>
      ),
    },
    {
      key: 'serviceZones',
      header: t('technicians.colServiceZones'),
      render: (row) => (
        <div className="flex flex-wrap gap-1 max-w-[200px]">
          {row.serviceZones.length === 0 ? (
            <span className="text-xs text-slate-400">—</span>
          ) : (
            row.serviceZones.slice(0, 2).map((zone) => (
              <span
                key={zone}
                className="inline-flex items-center gap-0.5 rounded-full bg-slate-100 text-slate-700 px-2 py-0.5 text-[10.5px] font-medium whitespace-nowrap"
              >
                {zone}
              </span>
            ))
          )}
          {row.serviceZones.length > 2 && (
            <span className="rounded-full bg-blue-50 text-[#00397F] px-1.5 py-0.5 text-[10.5px] font-semibold">
              +{row.serviceZones.length - 2}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'skills',
      header: t('technicians.colSkills'),
      render: (row) => (
        <div className="flex flex-wrap gap-1 max-w-[210px]">
          {row.skills.length === 0 ? (
            <span className="text-xs text-slate-400">—</span>
          ) : (
            row.skills.slice(0, 2).map((sk) => (
              <span
                key={sk}
                className="rounded-full bg-blue-50 text-[#00397F] px-2 py-0.5 text-[10.5px] font-medium whitespace-nowrap"
              >
                {t(`technicians.skillLabels.${sk}`, formatSkillLabel(sk))}
              </span>
            ))
          )}
          {row.skills.length > 2 && (
            <span className="rounded-full bg-slate-100 text-slate-600 px-1.5 py-0.5 text-[10.5px] font-semibold">
              +{row.skills.length - 2}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'workload',
      header: t('technicians.colWorkload'),
      align: 'center',
      render: (row) => (
        <div className="text-xs whitespace-nowrap">
          <span className="font-semibold text-slate-800">{row.workload.activeJobs}</span>
          <span className="text-slate-400"> / </span>
          <span className="font-semibold text-[#00397F]">{row.workload.completedJobs}</span>
          <span className="block text-[10.5px] text-slate-400">
            {row.workload.completionRate}% {t('technicians.rateSuffix')}
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      header: t('technicians.colStatus'),
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: t('common.actions'),
      align: 'center',
      render: (row) => (
        <ActionMenu
          label={`${t('common.actions')} - ${row.name}`}
          menuWidthClass="min-w-[205px]"
          items={[
            {
              label: t('technicians.viewTechnician'),
              icon: Eye,
              tone: 'success',
              onClick: () =>
                setDrawerState({
                  techId: row.rawId,
                  initialTab: 'profile',
                }),
            },
            {
              label: t('technicians.editTechnician'),
              icon: Edit3,
              tone: 'info',
              onClick: () =>
                setFormModalState({
                  isOpen: true,
                  technician: row,
                }),
            },
            ...(row.statusRaw === 'active'
              ? [
                {
                  label: t('technicians.assignJobs'),
                  icon: CalendarCheck,
                  tone: 'info',
                  onClick: () =>
                    setAssignModalState({
                      isOpen: true,
                      technician: row,
                    }),
                },
              ]
              : []),
            {
              label:
                row.statusRaw === 'inactive' ? t('technicians.activateTechnician') : t('technicians.deactivateTechnician'),
              icon: row.statusRaw === 'inactive' ? UserCheck : UserX,
              tone: row.statusRaw === 'inactive' ? 'success' : 'warning',
              divider: true,
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'status',
                  technician: row,
                }),
            },
            {
              label: t('technicians.deleteTechnician'),
              icon: Trash2,
              tone: 'danger',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'delete',
                  technician: row,
                }),
            },
          ]}
        />
      ),
    },
  ];

  const confirmTarget = confirmState.technician;
  const isDelete = confirmState.actionType === 'delete';
  const isReactivate = confirmTarget?.statusRaw === 'inactive';

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('technicians.title')}
        subtitle={t('technicians.subtitle')}
        actions={
          <button
            type="button"
            onClick={() =>
              setFormModalState({
                isOpen: true,
                technician: null,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('technicians.addTechnician')}</span>
          </button>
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
          title={t('technicians.totalTechnicians')}
          value={stats.total}
          icon={Users}
        />
        <StatCard
          title={t('technicians.activeTechnicians')}
          value={stats.activeCount}
          icon={CheckCircle2}
        />
        <StatCard
          title={t('technicians.activeJobs')}
          value={stats.activeJobs}
          icon={Wrench}
        />
        <StatCard
          title={t('technicians.completionRate')}
          value={`${stats.completionRate}%`}
          icon={Star}
        />
      </div>

      <DataTable
        columns={columns}
        data={technicians}
        loading={loading}
        loadingText={t('technicians.loadingList')}
        minTableWidth="min-w-[1060px]"
        emptyMessage={t('technicians.emptyMessage')}
        onRowClick={(row) =>
          setDrawerState({
            techId: row.rawId,
            initialTab: 'profile',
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
                placeholder={t('technicians.searchPlaceholder')}
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label={t('technicians.filterByStatus')}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">{t('technicians.allStatus')}</option
                >
                {TECHNICIAN_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {t(`technicians.statusOptions.${opt.value}`, opt.label)}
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
          itemLabel: 'technicians',
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedTechnician && (
        <ViewTechnician
          key={`${selectedTechnician.rawId}-${drawerState.initialTab}-${refreshKey}`}
          technician={selectedTechnician}
          initialTab={drawerState.initialTab}
          onClose={() => setDrawerState({
            techId: null,
            initialTab: 'profile'
          })}
          onEdit={(t) => setFormModalState({
            isOpen: true,
            technician: t
          })}
        />
      )}

      {formModalState.isOpen && (
        <AddTechnician
          key={formModalState.technician?.rawId || 'new-technician'}
          isOpen={formModalState.isOpen}
          technician={formModalState.technician}
          submitting={submitting}
          onClose={() => setFormModalState({
            isOpen: false,
            technician: null
          })}
          onSave={handleSaveTechnician}
        />
      )}

      {assignModalState.isOpen && assignModalState.technician && (
        <AssignJobsModal
          key={assignModalState.technician.rawId}
          isOpen={assignModalState.isOpen}
          technician={assignModalState.technician}
          submitting={submitting}
          onClose={() => setAssignModalState({
            isOpen: false,
            technician: null
          })}
          onSubmit={handleAssignJobs}
        />
      )}

      {confirmState.isOpen && (
        <ConfirmModel
          isOpen={confirmState.isOpen}
          onClose={() => setConfirmState({
            isOpen: false,
            actionType: null,
            technician: null
          })}
          onConfirm={handleConfirmAction}
          variant={isDelete ? 'danger' : isReactivate ? 'success' : 'warning'}
          title={
            isDelete
              ? t('technicians.confirmDeleteTitle')
              : isReactivate
                ? t('technicians.activateTechnician')
                : t('technicians.deactivateTechnician')
          }
          description={
            confirmTarget
              ? isDelete
                ? `${t('technicians.deleteDescPrefix')} ${confirmTarget.name} (${confirmTarget.id})?`
                : isReactivate
                  ? `${t('technicians.activate')} ${confirmTarget.name} (${confirmTarget.id}) ${t('technicians.activateDescSuffix')}`
                  : `${t('technicians.deactivate')} ${confirmTarget.name} (${confirmTarget.id}). ${t('technicians.deactivateDescSuffix')}`
              : ''
          }
          confirmLabel={isDelete ? t('technicians.delete') : isReactivate ? t('technicians.activate') : t('technicians.deactivate')}
        />
      )}
    </div>
  );
};

export default Technicians;