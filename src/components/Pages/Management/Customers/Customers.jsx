import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  Ban, Download, Eye, Search,
  ShieldCheck, UserX,
  UserCheck, Users,
} from 'lucide-react';
import ConfirmModel from '../../../UI/ConfirmModel';
import ActionMenu from '../../../UI/ActionMenu';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import {
  getCustomers,
  updateCustomerStatus,
} from '../../../Redux/Services/customerServices';
import ViewCustomer from './ViewCustomer';
import { LANGUAGE_LABELS, resolveProfileImageUrl } from '../../../../utils/auth';

const capitalize = (val, fallback = 'Active') => {
  if (!val) return fallback;
  const str = String(val);
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

const formatDate = (iso) => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const isRecentDate = (iso, days = 30) => {
  if (!iso) return false;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  const diffMs = Date.now() - date.getTime();
  return diffMs >= 0 && diffMs <= days * 24 * 60 * 60 * 1000;
};

const mapApiCustomer = (item) => {
  const summary = item.summary || {};
  return {
    rawId: item.id,
    id: `CUST-${String(item.id).padStart(3, '0')}`,
    name: item.name || '—',
    mobile: item.phone || '—',
    phone: item.phone || '',
    email: item.email || '',
    avatarUrl: resolveProfileImageUrl(item),
    preferredLanguage: LANGUAGE_LABELS[item.preferred_language] || item.preferred_language || 'English',
    preferredLanguageCode: item.preferred_language || 'en',
    isPhoneVerified: Boolean(item.is_phone_verified),
    city: item.city || 'Surat',
    state: item.state || 'Gujarat',
    zone: item.zone || '',
    type: item.category ? capitalize(item.category) : 'Residential',
    totalSites: Number(summary.total_addresses ?? 0),
    activeSites: Number(summary.active_addresses ?? 0),
    totalInstallations: Number(summary.total_installations ?? 0),
    activeInstallations: Number(summary.active_installations ?? 0),
    panels: Number(summary.total_active_panels ?? 0),
    summary,
    activeSubscription: item.active_subscription || '—',
    subscriptionStatus: item.subscription_status ? capitalize(item.subscription_status) : 'None',
    registrationDate: formatDate(item.created_at),
    createdAt: item.created_at,
    updatedAt: item.updated_at,
    registrationSource: 'Customer App',
    isNew: isRecentDate(item.created_at, 30),
    status: capitalize(item.status),
    avatarTone: 'bg-blue-100 text-[#00397F]',
    role: item.role || null,
    addresses: [],
    installations: [],
    contracts: [],
    payments: [],
    visits: [],
    complaints: [],
    auditLog: [],
  };
};

function CustomerAvatar({ name = 'C', avatarUrl, tone = 'bg-blue-100 text-[#00397F]' }) {
  const [imgFailed, setImgFailed] = useState(false);

  const initials =
    String(name || 'C')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'C';

  if (avatarUrl && !imgFailed) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        onError={() => setImgFailed(true)}
        className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-200 shrink-0"
      />
    );
  }

  return (
    <span
      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${tone}`}
    >
      {initials}
    </span>
  );
}

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [segmentFilter, setSegmentFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    total_pages: 1,
  });

  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    customer: null,
    targetStatus: null,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchCustomersList = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const statusParam =
          segmentFilter === 'Active' ? 'active'
            : segmentFilter === 'Inactive' ? 'inactive'
              : segmentFilter === 'Blocked' ? 'blocked' : undefined;

        const res = await getCustomers(
          {
            page: currentPage,
            limit: pageSize,
            search: debouncedSearch,
            status: statusParam,
          },
          controller.signal
        );

        const rows = Array.isArray(res?.data) ? res.data.map(mapApiCustomer) : [];
        setCustomers(rows);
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
        const msg = err.response?.data?.message || err.message || 'Failed to load customers.';
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchCustomersList();
    return () => controller.abort();
  }, [currentPage, pageSize, debouncedSearch, segmentFilter, refreshKey]);

  const displayedCustomers = useMemo(() => {
    if (segmentFilter === 'New Customers') {
      return customers.filter((c) => c.isNew);
    }
    return customers;
  }, [customers, segmentFilter]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) || null,
    [customers, selectedCustomerId]
  );

  const stats = useMemo(() => {
    const total = pagination.total || customers.length;
    const active = customers.filter((c) => c.status === 'Active').length;
    const inactive = customers.filter((c) => c.status === 'Inactive').length;
    const blocked = customers.filter((c) => c.status === 'Blocked').length;
    const newlyRegistered = customers.filter((c) => c.isNew).length;
    return { total, active, inactive, blocked, newlyRegistered };
  }, [customers, pagination.total]);

  const handleConfirmAction = async (reason) => {
    const { customer, targetStatus } = confirmState;
    if (!customer || !targetStatus) return;

    const apiStatus = String(targetStatus).toLowerCase();
    setStatusUpdating(true);
    try {
      const res = await updateCustomerStatus(customer.rawId, apiStatus);
      const updatedStatus = capitalize(res?.data?.status || apiStatus);
      const note =
        reason ||
        (apiStatus === 'blocked'
          ? 'Customer account blocked.'
          : apiStatus === 'inactive'
            ? 'Deactivated account; financial & service history retained.'
            : 'Activated customer account.');

      setCustomers((prev) =>
        prev.map((c) =>
          c.id === customer.id
            ? {
              ...c,
              status: updatedStatus,
              auditLog: [
                { at: formatDate(new Date().toISOString()), actor: 'Admin', note },
                ...(c.auditLog || []),
              ],
            }
            : c
        )
      );
      toast.success(res?.message || `Customer status updated to ${updatedStatus}.`);
      setConfirmState({ isOpen: false, customer: null, targetStatus: null });
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to update customer status.';
      toast.error(msg);
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Customer ID',
      'Customer Name',
      'Mobile Number',
      'Email',
      'Language',
      'Phone Verified',
      'Registration Date',
      'Total Addresses',
      'Total Installations',
      'Active Panels',
      'Account Status',
    ];
    const rows = displayedCustomers.map((c) => [
      c.id,
      `"${c.name}"`,
      `"${c.mobile}"`,
      c.email || '',
      c.preferredLanguage || '',
      c.isPhoneVerified ? 'Yes' : 'No',
      c.registrationDate,
      c.totalSites,
      c.totalInstallations,
      c.panels,
      c.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solar-care-customers.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'id',
      header: 'Customer ID',
      className: 'font-semibold text-slate-700 whitespace-nowrap',
    },
    {
      key: 'name',
      header: 'Customer Name',
      render: (row) => (
        <div className="flex items-center gap-2.5 min-w-[185px]">
          <CustomerAvatar
            key={row.avatarUrl || row.id}
            name={row.name}
            avatarUrl={row.avatarUrl}
            tone={row.avatarTone}
          />
          <div className="min-w-0">
            <div className="font-medium text-slate-800 truncate">{row.name}</div>
            <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
              <span className="text-[10px] font-medium text-slate-400">
                {row.preferredLanguage}
              </span>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'mobile',
      header: 'Mobile Number',
      className: 'text-slate-600 whitespace-nowrap',
    },
    {
      key: 'email',
      header: 'Email',
      render: (row) => (
        <span className="text-slate-600 whitespace-nowrap">{row.email || '—'}</span>
      ),
    },
    {
      key: 'registrationDate',
      header: 'Registration Date',
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'totalSites',
      header: 'Properties',
      align: 'center',
      render: (row) => (
        <div className="text-center">
          <span className="font-semibold text-slate-800">{row.totalSites}</span>
          <span className="block text-[10.5px] text-slate-400">
            {row.activeSites} active
          </span>
        </div>
      ),
    },
    {
      key: 'totalInstallations',
      header: 'Installations & Panels',
      align: 'center',
      render: (row) => (
        <div className="text-center whitespace-nowrap">
          <span className="font-semibold text-slate-800">
            {row.totalInstallations} {row.totalInstallations === 1 ? 'site' : 'sites'}
          </span>
          <span className="block text-[10.5px] text-[#00397F] font-medium">
            {row.panels} active panels
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Account Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'center',
      render: (row) => (
        <ActionMenu
          label={`Actions for ${row.name}`}
          items={[
            {
              label: 'View Customer',
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedCustomerId(row.id),
            },
            ...(row.status !== 'Active'
              ? [{
                label: 'Activate Customer',
                icon: UserCheck,
                tone: 'success',
                divider: true,
                onClick: () =>
                  setConfirmState({
                    isOpen: true,
                    customer: row,
                    targetStatus: 'active',
                  }),
              }]
              : []),
            ...(row.status !== 'Inactive'
              ? [{
                label: 'Deactivate Customer',
                icon: UserX,
                tone: 'warning',
                divider: row.status === 'Active',
                onClick: () =>
                  setConfirmState({
                    isOpen: true,
                    customer: row,
                    targetStatus: 'inactive',
                  }),
              }]
              : []),
            ...(row.status !== 'Blocked'
              ? [{
                label: 'Block Customer',
                icon: Ban,
                tone: 'danger',
                divider: false,
                onClick: () =>
                  setConfirmState({
                    isOpen: true,
                    customer: row,
                    targetStatus: 'blocked',
                  }),
              }]
              : []),
          ]}
        />
      ),
    },
  ];

  const confirmTarget = confirmState.customer;
  const targetStatus = confirmState.targetStatus;
  const confirmMeta =
    targetStatus === 'active'
      ? {
        variant: 'success',
        title: 'Activate Customer',
        label: 'Activate',
        description: confirmTarget
          ? `Activate ${confirmTarget.name} (${confirmTarget.id}) account.`
          : '',
      }
      : targetStatus === 'blocked'
        ? {
          variant: 'danger',
          title: 'Block Customer',
          label: 'Block',
          description: confirmTarget
            ? `Block ${confirmTarget.name} (${confirmTarget.id}). The customer will be restricted from accessing their account while records remain preserved.`
            : '',
        }
        : {
          variant: 'warning',
          title: 'Deactivate Customer',
          label: 'Deactivate',
          description: confirmTarget
            ? `Deactivate ${confirmTarget.name} (${confirmTarget.id}). All financial, booking, and complaint records will be preserved.`
            : '',
        };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer Management"
        subtitle={`Total ${stats.total} customers registered via Customer App · manage personal profiles & account status`}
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
          title="Total Customers"
          value={stats.total}
          icon={Users}
        />
        <StatCard
          title="Active Customers"
          value={stats.active}
          icon={ShieldCheck}
        />
        <StatCard
          title="Inactive Customers"
          value={stats.inactive}
          icon={UserX}
        />
        <StatCard
          title="Blocked Customers"
          value={stats.blocked}
          icon={Ban}
        />
      </div>

      <DataTable
        columns={columns}
        data={displayedCustomers}
        loading={loading}
        loadingText="Loading customers..."
        minTableWidth="min-w-[1040px]"
        emptyMessage="No customers match your search or filter."
        onRowClick={(row) => setSelectedCustomerId(row.id)}
        toolbar={
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex items-center flex-1 min-w-0 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by customer name, mobile number, or email..."
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex flex-wrap p-1 rounded-lg bg-slate-100 gap-1">
                {['All', 'Active', 'Inactive', 'Blocked'].map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => {
                      setSegmentFilter(filter);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${segmentFilter === filter
                      ? 'bg-[#00397F] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#00397F]" />
                <span>Export</span>
              </button>
            </div>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: segmentFilter === 'New Customers' ? displayedCustomers.length : pagination.total,
          itemLabel: 'customers',
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedCustomer && (
        <ViewCustomer
          key={selectedCustomer.id}
          customer={selectedCustomer}
          onClose={() => setSelectedCustomerId(null)}
        />
      )}

      {confirmState.isOpen && (
        <ConfirmModel
          isOpen={confirmState.isOpen}
          onClose={() =>
            setConfirmState({
              isOpen: false,
              customer: null,
              targetStatus: null,
            })
          }
          onConfirm={handleConfirmAction}
          loading={statusUpdating}
          variant={confirmMeta.variant}
          title={confirmMeta.title}
          description={confirmMeta.description}
          confirmLabel={confirmMeta.label}
          showReasonInput
          reasonLabel="Audit Reason"
          reasonPlaceholder="e.g. Customer requested account deactivation"
        />
      )}
    </div>
  );
};

export default Customers;