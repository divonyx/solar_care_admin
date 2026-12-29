import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  CheckCircle2, Clock,
  Edit3, Eye, Inbox,
  MessageSquareWarning,
  RotateCcw, Search,
  Trash2, Wrench,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import {
  deleteComplaint,
  getComplaints,
  updateComplaint,
} from '../../../Redux/Services/complaintServices';
import {
  COMPLAINT_STATUS_OPTIONS,
  mapApiComplaint,
} from './complaintHelpers';
import ManageComplaint from './ManageComplaint';
import ViewComplaint from './ViewComplaint';
import { useTranslation } from '../../../../i18n/languageContextValue';

const Complaints = () => {
  const { t } = useTranslation();
  const [complaints, setComplaints] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    open: 0,
    submitted: 0,
    acknowledged: 0,
    under_review: 0,
    technician_visit_required: 0,
    resolved: 0,
    rejected: 0,
    reopened: 0,
    high_or_urgent_open: 0,
  });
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

  const [selectedComplaintId, setSelectedComplaintId] = useState(null);
  const [manageTarget, setManageTarget] = useState(null);
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    actionType: null,
    complaint: null,
  });

  const refreshComplaints = useCallback(() => {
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

    const fetchComplaintsList = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getComplaints(
          {
            page: currentPage,
            limit: pageSize,
            search: debouncedSearch,
            status: statusFilter,
          },
          controller.signal
        );

        const rows = Array.isArray(res?.data) ? res.data.map(mapApiComplaint) : [];
        setComplaints(rows);

        if (res?.summary) {
          setSummary({
            total: Number(res.summary.total ?? rows.length),
            open: Number(res.summary.open ?? 0),
            submitted: Number(res.summary.submitted ?? 0),
            acknowledged: Number(res.summary.acknowledged ?? 0),
            under_review: Number(res.summary.under_review ?? 0),
            technician_visit_required: Number(res.summary.technician_visit_required ?? 0),
            resolved: Number(res.summary.resolved ?? 0),
            rejected: Number(res.summary.rejected ?? 0),
            reopened: Number(res.summary.reopened ?? 0),
            high_or_urgent_open: Number(res.summary.high_or_urgent_open ?? 0),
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
        const msg = err.response?.data?.message || err.message || t('complaints.toasts.errLoad');
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchComplaintsList();
    return () => controller.abort();
  }, [currentPage, pageSize, debouncedSearch, statusFilter, refreshKey, t]);

  const selectedComplaint = useMemo(
    () => complaints.find((c) => c.rawId === selectedComplaintId) || null,
    [complaints, selectedComplaintId]
  );

  const handleSaveTicketUpdate = async (rawId, payload) => {
    setSubmitting(true);
    try {
      const res = await updateComplaint(rawId, payload);
      toast.success(res?.message || t('complaints.toasts.msgUpdated'));
      setManageTarget(null);
      refreshComplaints();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('complaints.toasts.errUpdate');
      toast.error(msg);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handlePostMessage = async (rawId, msg) => {
    setSubmitting(true);
    try {
      const payload =
        msg.kind === 'internal'
          ? { internal_notes: msg.text }
          : { support_response: msg.text };
      const res = await updateComplaint(rawId, payload);
      toast.success(res?.message || t('complaints.toasts.msgSaved'));
      refreshComplaints();
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || t('complaints.toasts.errSaveMsg');
      toast.error(errMsg);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmAction = async (reason) => {
    const { actionType, complaint } = confirmState;
    if (!complaint) return;

    setSubmitting(true);
    try {
      if (actionType === 'delete') {
        const res = await deleteComplaint(complaint.rawId);
        toast.success(res?.message || t('complaints.toasts.msgDeleted'));
        if (selectedComplaintId === complaint.rawId) {
          setSelectedComplaintId(null);
        }
      } else {
        const payloadMap = {
          acknowledge: {
            status: 'acknowledged',
            ...(reason ? { internal_notes: reason } : {}),
          },
          escalate: {
            status: 'under_review',
            priority: 'high',
            ...(reason ? { internal_notes: `Escalated: ${reason}` } : {}),
          },
          resolve: {
            status: 'resolved',
            resolution_reason: t('complaints.toasts.defaultResolutionReason'),
            resolution_notes: reason || t('complaints.toasts.defaultResolutionNotes'),
            support_response: reason || t('complaints.toasts.defaultSupportResponse'),
          },
          reopen: {
            status: 'reopened',
            ...(reason ? { internal_notes: `Reopened: ${reason}` } : {}),
          },
        };
        const res = await updateComplaint(complaint.rawId, payloadMap[actionType]);
        toast.success(res?.message || t('complaints.toasts.msgUpdated'));
      }
      refreshComplaints();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('complaints.toasts.errAction');
      toast.error(msg);
    } finally {
      setSubmitting(false);
      setConfirmState({
        isOpen: false,
        actionType: null,
        complaint: null
      });
    }
  };

  const formatAgeLabel = (row) => {
    if (row.ageDays > 0) return t('complaints.daysAgo').replace('{count}', row.ageDays);
    if (row.ageHours > 0) return t('complaints.hoursAgo').replace('{count}', row.ageHours);
    return t('complaints.justNow');
  };

  const columns = [
    {
      key: 'id',
      header: t('complaints.columns.ticketId'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="font-bold text-slate-800">{row.id}</div>
          <div className="text-[11px] text-slate-400">{formatAgeLabel(row)}</div>
        </div>
      ),
    },
    {
      key: 'customerName',
      header: t('complaints.columns.customer'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="font-medium text-slate-800">{row.customerName}</div>
          <div className="text-[11px] text-slate-400">{row.customerMobile}</div>
        </div>
      ),
    },
    {
      key: 'subject',
      header: t('complaints.columns.subjectCategory'),
      render: (row) => (
        <div className="min-w-[190px] max-w-[260px]">
          <div className="text-xs font-semibold text-slate-800 truncate">{row.subject}</div>
          <div className="text-[11px] text-slate-400 truncate">
            {t(`complaints.categoryOptions.${row.categoryRaw}`, row.category)}
          </div>
        </div>
      ),
    },
    {
      key: 'propertyName',
      header: t('complaints.columns.property'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="text-xs font-medium text-slate-700">{row.propertyName}</div>
          <div className="text-[11px] text-slate-400">{row.subscriptionId}</div>
        </div>
      ),
    },
    {
      key: 'submittedAt',
      header: t('complaints.columns.submittedDate'),
      render: (row) => (
        <div className="text-xs whitespace-nowrap">
          <div className="text-slate-700">{row.submittedAt}</div>
          {row.isSlaBreached && (
            <span className="text-[10px] font-semibold text-rose-600">
              {t('complaints.slaBreached')}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'priority',
      header: t('complaints.columns.priority'),
      render: (row) => <StatusBadge status={row.priority} />,
    },
    {
      key: 'assignedStaff',
      header: t('complaints.columns.assignedTo'),
      className: 'text-xs font-medium text-slate-700 whitespace-nowrap',
      render: (row) => (row.assignedTo ? row.assignedStaff : t('complaints.unassigned')),
    },
    {
      key: 'status',
      header: t('complaints.columns.status'),
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: t('complaints.columns.actions'),
      align: 'center',
      render: (row) => (
        <ActionMenu
          label={`${t('complaints.actions.actionsFor')} ${row.id}`}
          menuWidthClass="min-w-[205px]"
          items={[
            {
              label: t('complaints.actions.view'),
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedComplaintId(row.rawId),
            },
            {
              label: t('complaints.actions.resolve'),
              icon: CheckCircle2,
              tone: 'success',
              divider: true,
              hidden: row.statusRaw === 'resolved' || row.statusRaw === 'rejected',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'resolve',
                  complaint: row,
                }),
            },
            {
              label: t('complaints.actions.reopen'),
              icon: RotateCcw,
              tone: 'warning',
              divider: true,
              hidden: row.statusRaw !== 'resolved',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'reopen',
                  complaint: row,
                }),
            },
            {
              label: t('complaints.actions.delete'),
              icon: Trash2,
              tone: 'danger',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'delete',
                  complaint: row,
                }),
            },
          ]}
        />
      ),
    },
  ];

  const confirmTitleMap = {
    acknowledge: t('complaints.confirm.acknowledge'),
    resolve: t('complaints.confirm.resolve'),
    reopen: t('complaints.confirm.reopen'),
    escalate: t('complaints.confirm.escalate'),
    delete: t('complaints.confirm.delete'),
  };

  const isDelete = confirmState.actionType === 'delete';

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('complaints.title')}
        subtitle={t('complaints.subtitle')}
      />

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs sm:text-sm text-rose-700"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        <StatCard
          title={t('complaints.stats.total')}
          value={summary.total}
          icon={Inbox}
          color="emerald"
        />
        <StatCard
          title={t('complaints.stats.submitted')}
          value={summary.submitted}
          icon={MessageSquareWarning}
          color="sky"
        />
        <StatCard
          title={t('complaints.stats.underReview')}
          value={summary.under_review}
          icon={Clock}
          color="amber"
        />
        <StatCard
          title={t('complaints.stats.visitRequired')}
          value={summary.technician_visit_required}
          icon={Wrench}
          color="amber"
        />
        <StatCard
          title={t('complaints.stats.resolved')}
          value={summary.resolved}
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title={t('complaints.stats.reopened')}
          value={summary.reopened}
          icon={RotateCcw}
          color="violet"
        />
      </div>

      <DataTable
        columns={columns}
        data={complaints}
        loading={loading}
        loadingText={t('complaints.loading')}
        minTableWidth="min-w-[1100px]"
        emptyMessage={t('complaints.empty')}
        onRowClick={(row) => setSelectedComplaintId(row.rawId)}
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
                placeholder={t('complaints.searchPlaceholder')}
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-wrap items-center gap-2"> <select
              aria-label={t('complaints.filterStatusAria')}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
            >
              <option value="All">{t('complaints.allStatus')}</option>
              {COMPLAINT_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {t(`complaints.statusOptions.${opt.value}`, opt.label)}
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
          itemLabel: t('complaints.itemLabel'),
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedComplaint && (
        <ViewComplaint
          key={`${selectedComplaint.rawId}-${refreshKey}`}
          complaint={selectedComplaint}
          submitting={submitting}
          onClose={() => setSelectedComplaintId(null)}
          onEdit={(c) => setManageTarget(c)}
          onQuickAction={(actionType, c) =>
            setConfirmState({
              isOpen: true,
              actionType,
              complaint: c,
            })
          }
          onPostMessage={handlePostMessage}
        />
      )}

      {manageTarget && (
        <ManageComplaint
          key={manageTarget.rawId}
          isOpen={Boolean(manageTarget)}
          complaint={manageTarget}
          submitting={submitting}
          onClose={() => setManageTarget(null)}
          onSave={handleSaveTicketUpdate}
        />
      )}

      {confirmState.isOpen && (
        <ConfirmModel
          isOpen={confirmState.isOpen}
          onClose={() =>
            setConfirmState({
              isOpen: false,
              actionType: null,
              complaint: null,
            })
          }
          onConfirm={handleConfirmAction}
          variant={
            isDelete
              ? 'danger'
              : confirmState.actionType === 'resolve'
                ? 'success'
                : confirmState.actionType === 'reopen'
                  ? 'warning'
                  : 'primary'
          }
          title={confirmTitleMap[confirmState.actionType] || t('complaints.confirm.updateFallback')}
          description={
            confirmState.complaint
              ? isDelete
                ? t('complaints.confirm.deleteDesc')
                  .replace('{id}', confirmState.complaint.id)
                  .replace('{name}', confirmState.complaint.customerName)
                : `${confirmTitleMap[confirmState.actionType]} ${confirmState.complaint.id} (${confirmState.complaint.customerName}).`
              : ''
          }
          confirmLabel={confirmTitleMap[confirmState.actionType] || t('complaints.confirm.confirmFallback')}
          showReasonInput={!isDelete}
          reasonRequired={
            confirmState.actionType === 'resolve' || confirmState.actionType === 'reopen'
          }
          reasonLabel={
            confirmState.actionType === 'resolve'
              ? t('complaints.confirm.reasonLabelResolve')
              : t('complaints.confirm.reasonLabelNote')
          }
          reasonPlaceholder={t('complaints.confirm.reasonPlaceholder')}
        />
      )}
    </div>
  );
};

export default Complaints;