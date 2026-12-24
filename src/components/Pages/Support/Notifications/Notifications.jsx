import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  Eye,
  RefreshCw,
  Search,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import ViewNotification from './ViewNotification';


const INITIAL_NOTIFICATIONS = [
  {
    id: 'NTF-501',
    title: 'Service Completed & Report Ready',
    type: 'Service Completed',
    customerName: 'Priya Sharma',
    recipientTarget: '+91 98765 43210',
    channel: 'Push',
    createdDate: '2026-12-17',
    sentDate: '17 Dec · 10:20 AM',
    relatedRef: 'SRV-301 · BK-2041',
    status: 'Sent',
    message:
      'Your Month 10 solar panel cleaning at Green Villa Bungalow #12 has been completed by Karan Patel. View your before/after photos and checklist report in the app.',
    failureReason: '',
  },
  {
    id: 'NTF-502',
    title: 'Technician En-route to Site',
    type: 'Technician En-route',
    customerName: 'Sanjay Kumar',
    recipientTarget: '+91 90909 90909',
    channel: 'SMS',
    createdDate: '2026-12-17',
    sentDate: '17 Dec · 01:48 PM',
    relatedRef: 'SRV-306 · BK-2045',
    status: 'Sent',
    message:
      'Technician Karan Patel has started travel for your solar cleaning visit at Shantiniketan Apt Terrace.',
    failureReason: '',
  },
  {
    id: 'NTF-503',
    title: 'Payment Attempt Failed',
    type: 'Payment Failure',
    customerName: 'Rahul Patel',
    recipientTarget: 'rahul.patel@email.com',
    channel: 'Email',
    createdDate: '2026-12-16',
    sentDate: '16 Dec · 06:15 PM',
    relatedRef: 'SUB-1068 · ERR-77210',
    status: 'Failed',
    message:
      'Your payment for Annual Residential Care (SUB-1068) could not be completed due to gateway timeout. Please retry payment from the app.',
    failureReason: 'SMTP bounce: recipient mailbox temporarily full (452 4.2.2).',
  },
  {
    id: 'NTF-504',
    title: 'Complaint Status Updated',
    type: 'Complaint Status Update',
    customerName: 'Neha Mehta',
    recipientTarget: '+91 90123 45678',
    channel: 'WhatsApp',
    createdDate: '2026-12-17',
    sentDate: '17 Dec · 10:02 AM',
    relatedRef: 'CMP-891',
    status: 'Sent',
    message:
      'Ticket CMP-891 updated to Technician Visit Required. Karan Patel is scheduled for your priority revisit today.',
    failureReason: '',
  },
  {
    id: 'NTF-505',
    title: 'Subscription Renewal Due in 7 Days',
    type: 'Subscription Renewal Reminder',
    customerName: 'Dhaval Patel',
    recipientTarget: '+91 99099 88777',
    channel: 'WhatsApp',
    createdDate: '2026-12-17',
    sentDate: '18 Dec · 09:00 AM',
    relatedRef: 'SUB-1042',
    status: 'Scheduled',
    message:
      'Reminder: Your Annual Industrial Care contract SUB-1042 at Patel Precision Plant 1 expires on 24 Dec 2026.',
    failureReason: '',
  },
  {
    id: 'NTF-506',
    title: 'Invoice INV-2026-0944 Generated',
    type: 'Invoice Notification',
    customerName: 'Rohan Kulkarni',
    recipientTarget: 'rohan.k@email.com',
    channel: 'Email',
    createdDate: '2026-12-17',
    sentDate: '17 Dec · 11:05 AM',
    relatedRef: 'TXN-90450 · SUB-1069',
    status: 'Sent',
    message:
      'Thank you for subscribing to Solar Care! Your GST invoice INV-2026-0944 for ₹9,912 (incl. GST) is attached.',
    failureReason: '',
  },
  {
    id: 'NTF-507',
    title: 'Upcoming Service Visit Tomorrow',
    type: 'Upcoming Service Reminder',
    customerName: 'Dhaval Patel',
    recipientTarget: 'Device Token (iOS)',
    channel: 'Push',
    createdDate: '2026-12-17',
    sentDate: 'Failed at 08:00 AM',
    relatedRef: 'BK-2043',
    status: 'Failed',
    message:
      'Reminder: Mahesh Joshi is scheduled to clean your 120 panels at Patel Precision Plant 1 tomorrow at 11:30 AM.',
    failureReason: 'FCM token expired (NotRegistered); fallback SMS pending.',
  },
];


const Notifications = () => {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [channelFilter, setChannelFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedId, setSelectedId] = useState(null);

  const selectedNotification = useMemo(
    () => notifications.find((n) => n.id === selectedId) || null,
    [notifications, selectedId]
  );

  const notificationTypes = useMemo(
    () => ['All', ...Array.from(new Set(notifications.map((n) => n.type)))],
    [notifications]
  );

  const filteredNotifications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notifications.filter((n) => {
      if (q) {
        const matches =
          n.id.toLowerCase().includes(q) ||
          n.title.toLowerCase().includes(q) ||
          n.customerName.toLowerCase().includes(q) ||
          n.relatedRef.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (statusFilter !== 'All' && n.status !== statusFilter) return false;
      if (channelFilter !== 'All' && n.channel !== channelFilter) return false;
      if (typeFilter !== 'All' && n.type !== typeFilter) return false;
      return true;
    });
  }, [notifications, searchQuery, statusFilter, channelFilter, typeFilter]);

  const paginatedNotifications = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredNotifications.slice(start, start + pageSize);
  }, [filteredNotifications, currentPage, pageSize]);

  const stats = useMemo(() => {
    const total = notifications.length;
    const sent = notifications.filter((n) => n.status === 'Sent').length;
    const failed = notifications.filter((n) => n.status === 'Failed').length;
    const scheduled = notifications.filter((n) => n.status === 'Scheduled').length;
    return { total, sent, failed, scheduled };
  }, [notifications]);

  const handleRetryNotification = (id) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
            ...n,
            status: 'Sent',
            sentDate: '17 Dec · Retried Now',
            failureReason: '',
          }
          : n
      )
    );
  };

  const columns = [
    {
      key: 'id',
      header: 'Notification ID',
      className: 'font-bold text-slate-800 whitespace-nowrap',
    },
    {
      key: 'title',
      header: 'Title',
      render: (row) => (
        <div className="min-w-[180px] max-w-[240px]">
          <div className="font-semibold text-slate-800 truncate">{row.title}</div>
          <div className="text-[11px] text-slate-400 truncate">{row.relatedRef}</div>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      className: 'text-xs font-medium text-slate-700 whitespace-nowrap',
    },
    {
      key: 'customerName',
      header: 'Customer',
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="text-xs font-medium text-slate-800">{row.customerName}</div>
          <div className="text-[11px] text-slate-400">{row.recipientTarget}</div>
        </div>
      ),
    },
    {
      key: 'channel',
      header: 'Channel',
      render: (row) => (
        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 whitespace-nowrap">
          {row.channel}
        </span>
      ),
    },
    {
      key: 'createdDate',
      header: 'Created Date',
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'sentDate',
      header: 'Sent Date',
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'center',
      render: (row) => (
        <ActionMenu
          label={`Actions for ${row.id}`}
          menuWidthClass="min-w-[195px]"
          items={[
            {
              label: 'View Notification',
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedId(row.id),
            },
            {
              label: 'Retry Delivery',
              icon: RefreshCw,
              tone: 'danger',
              divider: true,
              hidden: row.status !== 'Failed',
              onClick: () => handleRetryNotification(row.id),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Notifications"
        subtitle="Monitor customer notification logs, channel delivery status, failed alerts & templates"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Notifications"
          value={stats.total}
          icon={Bell}
        />
        <StatCard
          title="Delivered / Sent"
          value={stats.sent}
          icon={CheckCircle2}
        />
        <StatCard
          title="Failed Deliveries"
          value={stats.failed}
          icon={AlertTriangle}
        />
        <StatCard
          title="Scheduled Alerts"
          value={stats.scheduled}
          icon={Clock}
        />
      </div>

      <DataTable
        columns={columns}
        data={paginatedNotifications}
        minTableWidth="min-w-[1160px]"
        emptyMessage="No notification records match your filters."
        onRowClick={(row) => setSelectedId(row.id)}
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
                placeholder="Search by notification ID, title, customer, or reference..."
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex items-center gap-2">
              <select
                aria-label="Filter by channel"
                value={channelFilter}
                onChange={(e) => {
                  setChannelFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Channels</option>
                <option value="Push">Push</option>
                <option value="SMS">SMS</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Email">Email</option>
              </select>

              <select
                aria-label="Filter by type"
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                {notificationTypes.map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? 'All Types' : t}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by delivery status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="col-span-2 sm:col-span-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Delivery Status</option>
                <option value="Sent">Sent</option>
                <option value="Failed">Failed</option>
                <option value="Scheduled">Scheduled</option>
              </select>
            </div>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: filteredNotifications.length,
          itemLabel: 'notifications',
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedNotification && (
        <ViewNotification
          key={selectedNotification.id}
          notification={selectedNotification}
          onClose={() => setSelectedId(null)}
          onRetry={handleRetryNotification}
        />
      )}

    </div>
  );
};

export default Notifications;