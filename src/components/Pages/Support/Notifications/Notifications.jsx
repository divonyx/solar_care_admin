import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  Eye,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import {
  deleteNotification,
  getNotifications,
  sendNotification,
} from '../../../Redux/Services/notificationServices';
import {
  mapApiNotification,
  NOTIFICATION_CHANNEL_OPTIONS,
  NOTIFICATION_STATUS_OPTIONS,
  NOTIFICATION_TYPE_OPTIONS,
} from './notificationHelpers';
import SendNotificationModal from './SendNotificationModal';
import ViewNotification from './ViewNotification';
import { useTranslation } from '../../../../i18n/languageContextValue';

const Notifications = () => {
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState([]);
  const [summary, setSummary] = useState({
    total_notifications: 0,
    delivered_sent: 0,
    failed_deliveries: 0,
    scheduled_alerts: 0,
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    total_pages: 1,
  });
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedRawId, setSelectedRawId] = useState(null);
  const [sendModalOpen, setSendModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const refreshData = useCallback(() => {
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

    const loadNotifications = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getNotifications(
          {
            page: currentPage,
            limit: pageSize,
            channel: channelFilter,
            type: typeFilter,
            status: statusFilter,
            search: debouncedSearch,
          },
          controller.signal
        );

        const rows = Array.isArray(res?.data) ? res.data.map(mapApiNotification) : [];
        setNotifications(rows);

        if (res?.summary) {
          setSummary({
            total_notifications: Number(res.summary.total_notifications ?? rows.length),
            delivered_sent: Number(res.summary.delivered_sent ?? 0),
            failed_deliveries: Number(res.summary.failed_deliveries ?? 0),
            scheduled_alerts: Number(res.summary.scheduled_alerts ?? 0),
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
        const msg = err.response?.data?.message || err.message || t('notifications.toasts.errLoad');
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadNotifications();
    return () => controller.abort();
  }, [currentPage, pageSize, channelFilter, typeFilter, statusFilter, debouncedSearch, refreshKey, t]);

  const selectedNotification = useMemo(
    () => notifications.find((n) => n.rawId === selectedRawId) || null,
    [notifications, selectedRawId]
  );

  const handleSendSubmit = async (payload) => {
    setSubmitting(true);
    try {
      const res = await sendNotification(payload);
      toast.success(res?.message || t('notifications.toasts.msgSent'));
      setSendModalOpen(false);
      setCurrentPage(1);
      window.dispatchEvent(new Event('solarcare:notifications-updated'));
      refreshData();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('notifications.toasts.errSend');
      toast.error(msg);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      const res = await deleteNotification(deleteTarget.rawId);
      toast.success(res?.message || t('notifications.toasts.msgDeleted'));
      if (selectedRawId === deleteTarget.rawId) {
        setSelectedRawId(null);
      }
      window.dispatchEvent(new Event('solarcare:notifications-updated'));
      refreshData();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('notifications.toasts.errDelete');
      toast.error(msg);
    } finally {
      setSubmitting(false);
      setDeleteTarget(null);
    }
  };

  const columns = [
    {
      key: 'id',
      header: t('notifications.columns.id'),
      className: 'font-bold text-slate-800 whitespace-nowrap',
    },
    {
      key: 'title',
      header: t('notifications.columns.title'),
      render: (row) => (
        <div className="min-w-[180px] max-w-[260px]">
          <div className="font-semibold text-slate-800 truncate">{row.title}</div>
          <div className="text-[11px] text-slate-400 truncate">{row.relatedRef || '—'}</div>
        </div>
      ),
    },
    {
      key: 'type',
      header: t('notifications.columns.type'),
      className: 'text-xs font-medium text-slate-700 whitespace-nowrap',
      render: (row) => t(`notifications.typeOptions.${row.typeRaw}`, row.type),
    },
    {
      key: 'customerName',
      header: t('notifications.columns.customer'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="text-xs font-medium text-slate-800">{row.customerName}</div>
          <div className="text-[11px] text-slate-400">{row.recipientTarget}</div>
        </div>
      ),
    },
    {
      key: 'channel',
      header: t('notifications.columns.channel'),
      render: (row) => (
        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 whitespace-nowrap">
          {t(`notifications.channelOptions.${row.channelRaw}`, row.channel)}
        </span>
      ),
    },
    {
      key: 'createdDate',
      header: t('notifications.columns.createdDate'),
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'sentDate',
      header: t('notifications.columns.sentDate'),
      className: 'text-xs text-slate-600 whitespace-nowrap',
      render: (row) =>
        row.sentDate?.startsWith('Scheduled: ') && row.scheduledAt
          ? `${t('notifications.scheduledPrefix')} ${row.scheduledAt}`
          : row.sentDate,
    },
    {
      key: 'status',
      header: t('notifications.columns.status'),
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: t('notifications.columns.actions'),
      align: 'center',
      render: (row) => (
        <ActionMenu
          label={`${t('notifications.actions.actionsFor')} ${row.id}`}
          menuWidthClass="min-w-[195px]"
          items={[
            {
              label: t('notifications.actions.view'),
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedRawId(row.rawId),
            },
            {
              label: t('notifications.actions.delete'),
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

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('notifications.title')}
        subtitle={t('notifications.subtitle')}
        actions={
          <button
            type="button"
            onClick={() => setSendModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('notifications.sendBtn')}</span>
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
          title={t('notifications.stats.total')}
          value={summary.total_notifications}
          icon={Bell}
        />
        <StatCard
          title={t('notifications.stats.deliveredSent')}
          value={summary.delivered_sent}
          icon={CheckCircle2}
        />
        <StatCard
          title={t('notifications.stats.failed')}
          value={summary.failed_deliveries}
          icon={AlertTriangle}
        />
        <StatCard
          title={t('notifications.stats.scheduled')}
          value={summary.scheduled_alerts}
          icon={Clock}
        />
      </div>

      <DataTable
        columns={columns}
        data={notifications}
        loading={loading}
        loadingText={t('notifications.loading')}
        minTableWidth="min-w-[1160px]"
        emptyMessage={t('notifications.empty')}
        onRowClick={(row) => setSelectedRawId(row.rawId)}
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
                placeholder={t('notifications.searchPlaceholder')}
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex items-center gap-2">
              <select
                aria-label={t('notifications.filterChannelAria')}
                value={channelFilter}
                onChange={(e) => {
                  setChannelFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="all">{t('notifications.allChannels')}</option>
                {NOTIFICATION_CHANNEL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {t(`notifications.channelOptions.${opt.value}`, opt.label)}
                  </option>
                ))}
              </select>

              <select
                aria-label={t('notifications.filterTypeAria')}
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="all">{t('notifications.allTypes')}</option>
                {NOTIFICATION_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {t(`notifications.typeOptions.${opt.value}`, opt.label)}
                  </option>
                ))}
              </select>

              <select
                aria-label={t('notifications.filterStatusAria')}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="col-span-2 sm:col-span-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="all">{t('notifications.allStatus')}</option>
                {NOTIFICATION_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {t(`notifications.statusOptions.${opt.value}`, opt.label)}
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
          itemLabel: t('notifications.itemLabel'),
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedNotification && (
        <ViewNotification
          key={`${selectedNotification.rawId}-${refreshKey}`}
          notification={selectedNotification}
          onClose={() => setSelectedRawId(null)}
          onDelete={(item) => setDeleteTarget(item)}
        />
      )}

      {sendModalOpen && (
        <SendNotificationModal
          isOpen={sendModalOpen}
          submitting={submitting}
          onClose={() => setSendModalOpen(false)}
          onSubmit={handleSendSubmit}
        />
      )}

      {deleteTarget && (
        <ConfirmModel
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
          loading={submitting}
          variant="danger"
          title={t('notifications.confirm.deleteTitle')}
          description={t('notifications.confirm.deleteDesc')
            .replace('{id}', deleteTarget.id)
            .replace('{title}', deleteTarget.title)}
          confirmLabel={t('notifications.confirm.deleteBtn')}
        />
      )}
    </div>
  );
};

export default Notifications;