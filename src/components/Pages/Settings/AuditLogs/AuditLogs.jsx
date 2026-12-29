import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  Clock, Eye,
  History, Search,
  ShieldCheck, Trash2,
  UsersRound,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import { deleteAuditLog, getAuditLogs } from '../../../Redux/Services/auditlogServices';
import { formatAuditLabel, mapApiAuditLog } from './auditLogHelpers';
import ViewAuditLog from './ViewAuditLog';
import { useTranslation } from '../../../../i18n/languageContextValue';

const AuditLogs = () => {
  const { t } = useTranslation();
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    today: 0,
    by_entity_type: {},
    by_actor_role: {},
  });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [roleTab, setRoleTab] = useState('All');
  const [entityFilter, setEntityFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
    total_pages: 1,
  });
  const [selectedLogId, setSelectedLogId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const controller = new AbortController();

    const loadAuditLogs = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getAuditLogs(
          {
            page: currentPage,
            limit: pageSize,
            search: debouncedSearch,
            entity_type: entityFilter,
            actor_role: roleTab,
          },
          controller.signal
        );

        const rows = Array.isArray(res?.data) ? res.data.map(mapApiAuditLog) : [];
        setLogs(rows);

        if (res?.summary) {
          setSummary({
            total: Number(res.summary.total ?? rows.length),
            today: Number(res.summary.today ?? 0),
            by_entity_type: res.summary.by_entity_type || {},
            by_actor_role: res.summary.by_actor_role || {},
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
        const msg = err.response?.data?.message || err.message || t('auditLogs.toasts.errLoad');
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadAuditLogs();
    return () => controller.abort();
  }, [currentPage, pageSize, debouncedSearch, entityFilter, roleTab, refreshKey, t]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteAuditLog(deleteTarget.rawId);
      toast.success(res?.message || t('auditLogs.toasts.msgDeleted'));
      if (selectedLogId === deleteTarget.rawId) {
        setSelectedLogId(null);
      }
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('auditLogs.toasts.errDelete');
      toast.error(msg);
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const entityTypes = useMemo(() => {
    const set = new Set([
      'complaint',
      'plan',
      'service',
      'subscription',
      'technician',
      'customer',
      'address',
      'installation',
      ...Object.keys(summary.by_entity_type || {}),
    ]);
    return Array.from(set).sort();
  }, [summary.by_entity_type]);

  const selectedLog = useMemo(
    () => logs.find((l) => l.rawId === selectedLogId) || null,
    [logs, selectedLogId]
  );

  const columns = [
    {
      key: 'id',
      header: t('auditLogs.columns.logId'),
      className: 'font-bold text-slate-800 whitespace-nowrap',
    },
    {
      key: 'entityType',
      header: t('auditLogs.columns.entity'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="text-xs font-semibold text-slate-700">
            {t(`auditLogs.entities.${row.entityTypeRaw}`, row.entityType)}
          </div>
        </div>
      ),
    },
    {
      key: 'action',
      header: t('auditLogs.columns.actionDesc'),
      render: (row) => (
        <div className="min-w-[230px] max-w-[380px]">
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge status={row.severity} label={row.actionRaw || row.action} />
          </div>
          <div className="text-[11.5px] text-slate-600 truncate mt-1">{row.description}</div>
        </div>
      ),
    },
    {
      key: 'actorName',
      header: t('auditLogs.columns.actor'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="text-xs font-medium text-slate-800">{row.actorName}</div>
          <div className="text-[11px] text-slate-400">{row.actorRole}</div>
        </div>
      ),
    },
    {
      key: 'ipAddress',
      header: t('auditLogs.columns.ipAddress'),
      className: 'text-xs font-mono text-slate-600 whitespace-nowrap',
    },
    {
      key: 'timestamp',
      header: t('auditLogs.columns.timestamp'),
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'actions',
      header: t('auditLogs.columns.actions'),
      align: 'center',
      render: (row) => (
        <ActionMenu
          label={`${t('auditLogs.actions.actionsFor')} ${row.id}`}
          menuWidthClass="min-w-[190px]"
          items={[
            {
              label: t('auditLogs.actions.inspect'),
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedLogId(row.rawId),
            },
            {
              label: t('auditLogs.actions.delete'),
              icon: Trash2,
              tone: 'danger',
              divider: true,
              onClick: () => setDeleteTarget(row),
            },
          ]}
        />
      ),
    },
  ];

  const byRole = summary.by_actor_role || {};

  return (
    <div className="space-y-5">
      <PageHeader
        icon={History}
        title={t('auditLogs.title')}
        subtitle={t('auditLogs.subtitle')}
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
          title={t('auditLogs.stats.total')}
          value={summary.total}
          icon={History}
        />
        <StatCard
          title={t('auditLogs.stats.today')}
          value={summary.today}
          icon={Clock}
        />
        <StatCard
          title={t('auditLogs.stats.adminActions')}
          value={Number(byRole.admin ?? 0)}
          icon={ShieldCheck}
        />
        <StatCard
          title={t('auditLogs.stats.customerActions')}
          value={Number(byRole.customer ?? 0)}
          icon={UsersRound}
        />
      </div>

      <DataTable
        columns={columns}
        data={logs}
        loading={loading}
        loadingText={t('auditLogs.loading')}
        minTableWidth="min-w-[1040px]"
        emptyMessage={t('auditLogs.empty')}
        onRowClick={(row) => setSelectedLogId(row.rawId)}
        toolbar={
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative flex items-center flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder={t('auditLogs.searchPlaceholder')}
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <select
              aria-label={t('auditLogs.filterEntityAria')}
              value={entityFilter}
              onChange={(e) => {
                setEntityFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
            >
              <option value="All">{t('auditLogs.allEntities')}</option>
              {entityTypes.map((et) => (
                <option key={et} value={et}>
                  {t(`auditLogs.entities.${et}`, formatAuditLabel(et))} ({Number(summary.by_entity_type?.[et] ?? 0)})
                </option>
              ))}
            </select>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: pagination.total,
          itemLabel: t('auditLogs.itemLabel'),
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedLog && (
        <ViewAuditLog
          key={selectedLog.rawId}
          log={selectedLog}
          onClose={() => setSelectedLogId(null)}
          onDelete={(item) => setDeleteTarget(item)}
        />
      )}

      {deleteTarget && (
        <ConfirmModel
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
          loading={deleting}
          variant="danger"
          title={t('auditLogs.confirm.deleteTitle')}
          description={t('auditLogs.confirm.deleteDesc')
            .replace('{id}', deleteTarget.id)
            .replace('{action}', deleteTarget.actionRaw || deleteTarget.action)}
          confirmLabel={t('auditLogs.confirm.deleteBtn')}
        />
      )}
    </div>
  );
};

export default AuditLogs;