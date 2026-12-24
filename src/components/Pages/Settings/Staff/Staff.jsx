import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  UsersRound,
  UserX,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import Card from '../../../UI/Card';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import AddStaff from './AddStaff';
import ViewStaff from './ViewStaff';

const INITIAL_STAFF = [
  {
    id: 'STF-001',
    name: 'Devansh Mehta',
    email: 'admin@solarcare.in',
    mobile: '+91 98765 00001',
    role: 'Administrator',
    department: 'Executive & System',
    assignedZone: 'All Zones',
    twoFactorEnabled: true,
    lastActive: 'Today · 10:02 AM',
    status: 'Active',
  },
  {
    id: 'STF-002',
    name: 'Krunal Joshi',
    email: 'ops@solarcare.in',
    mobile: '+91 98765 00002',
    role: 'Operations Manager',
    department: 'Operations & Dispatch',
    assignedZone: 'All Zones',
    twoFactorEnabled: true,
    lastActive: 'Today · 09:48 AM',
    status: 'Active',
  },
  {
    id: 'STF-003',
    name: 'Ankit Verma',
    email: 'support@solarcare.in',
    mobile: '+91 98765 00003',
    role: 'Finance / Support',
    department: 'Billing & Customer Care',
    assignedZone: 'All Zones',
    twoFactorEnabled: true,
    lastActive: 'Today · 09:15 AM',
    status: 'Active',
  },
  {
    id: 'STF-004',
    name: 'Bhavesh Chauhan',
    email: 'bhavesh.c@solarcare.in',
    mobile: '+91 98765 00004',
    role: 'Supervisor',
    department: 'Field Quality',
    assignedZone: 'Surat South',
    twoFactorEnabled: false,
    lastActive: 'Yesterday · 06:10 PM',
    status: 'Active',
  },
  {
    id: 'STF-005',
    name: 'Nidhi Shah',
    email: 'nidhi.s@solarcare.in',
    mobile: '+91 98765 00005',
    role: 'Finance / Support',
    department: 'Accounts',
    assignedZone: 'All Zones',
    twoFactorEnabled: false,
    lastActive: '02 Nov 2026',
    status: 'Inactive',
  },
];

const INITIAL_ROLES = [
  {
    role: 'Administrator',
    description: 'Full access to all 16 admin modules, pricing rates, staff roles, settings & audit logs.',
    modules: [
      'Dashboard',
      'Customer Management',
      'Site & Installation',
      'Plans & Pricing',
      'Subscription Management',
      'Payment & Invoices',
      'Service & Bookings',
      'Service Calendar',
      'Technician Management',
      'Service Reports',
      'Complaints & Support',
      'Notification Management',
      'Reports & Analytics',
      'Staff & Roles',
      'Settings',
      'Audit Logs',
    ],
  },
  {
    role: 'Operations Manager',
    description: 'Manages customers, sites, bookings, service calendar, technicians, checklists & complaints.',
    modules: [
      'Dashboard',
      'Customer Management',
      'Site & Installation',
      'Subscription Management',
      'Service & Bookings',
      'Service Calendar',
      'Technician Management',
      'Service Reports',
      'Complaints & Support',
      'Notification Management',
      'Reports & Analytics',
    ],
  },
  {
    role: 'Finance / Support',
    description: 'Handles offline manual subscriptions, payments, refunds, GST invoices & customer support.',
    modules: [
      'Dashboard',
      'Customer Management',
      'Subscription Management',
      'Payment & Invoices',
      'Complaints & Support',
      'Notification Management',
      'Reports & Analytics',
    ],
  },
  {
    role: 'Supervisor',
    description: 'Reviews field service reports, safety flags, before/after photos & technician dispatch.',
    modules: [
      'Dashboard',
      'Service & Bookings',
      'Service Calendar',
      'Technician Management',
      'Service Reports',
      'Complaints & Support',
    ],
  },
];

/**
 * 14. Staff & Role Management Module (/staff).
 * Covers All Staff, Add Staff, Roles & Permissions, and Admin Users.
 */
const Staff = () => {
  const [staffList, setStaffList] = useState(INITIAL_STAFF);
  const [roles, setRoles] = useState(INITIAL_ROLES);
  const [activeTab, setActiveTab] = useState('staff'); // 'staff' | 'admins' | 'roles'

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedStaffId, setSelectedStaffId] = useState(null);
  const [formModalState, setFormModalState] = useState({ isOpen: false, staff: null });
  const [confirmState, setConfirmState] = useState({ isOpen: false, staff: null });

  const selectedStaff = useMemo(
    () => staffList.find((s) => s.id === selectedStaffId) || null,
    [staffList, selectedStaffId]
  );

  const filteredStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return staffList.filter((s) => {
      if (activeTab === 'admins' && s.role !== 'Administrator') return false;
      if (q) {
        const matches =
          s.id.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.role.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (roleFilter !== 'All' && s.role !== roleFilter) return false;
      return true;
    });
  }, [staffList, activeTab, searchQuery, roleFilter]);

  const paginatedStaff = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredStaff.slice(start, start + pageSize);
  }, [filteredStaff, currentPage, pageSize]);

  const stats = useMemo(() => {
    const total = staffList.length;
    const active = staffList.filter((s) => s.status === 'Active').length;
    const admins = staffList.filter((s) => s.role === 'Administrator').length;
    return { total, active, admins, rolesCount: roles.length };
  }, [staffList, roles]);

  const handleSaveStaff = (payload, editingId) => {
    if (editingId) {
      setStaffList((prev) =>
        prev.map((s) => (s.id === editingId ? { ...s, ...payload } : s))
      );
    } else {
      const nextNum = String(staffList.length + 1).padStart(3, '0');
      const newStaff = {
        id: `STF-${nextNum}`,
        ...payload,
        lastActive: 'Just added',
      };
      setStaffList((prev) => [newStaff, ...prev]);
      setCurrentPage(1);
    }
  };

  const handleConfirmToggle = () => {
    const target = confirmState.staff;
    if (!target) return;
    const nextStatus = target.status === 'Inactive' ? 'Active' : 'Inactive';
    setStaffList((prev) =>
      prev.map((s) => (s.id === target.id ? { ...s, status: nextStatus } : s))
    );
    setConfirmState({ isOpen: false, staff: null });
  };

  const toggleRolePermission = (roleName, moduleName) => {
    if (roleName === 'Administrator') return;
    setRoles((prev) =>
      prev.map((r) => {
        if (r.role !== roleName) return r;
        const has = r.modules.includes(moduleName);
        return {
          ...r,
          modules: has ? r.modules.filter((m) => m !== moduleName) : [...r.modules, moduleName],
        };
      })
    );
  };

  const handleExportCsv = () => {
    const headers = ['Staff ID', 'Name', 'Email', 'Mobile', 'Role', 'Zone', '2FA', 'Status'];
    const rows = filteredStaff.map((s) => [
      s.id,
      `"${s.name}"`,
      s.email,
      `"${s.mobile}"`,
      `"${s.role}"`,
      `"${s.assignedZone}"`,
      s.twoFactorEnabled ? 'Enabled' : 'Disabled',
      s.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solar-care-staff.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'id',
      header: 'Staff ID',
      className: 'font-bold text-slate-800 whitespace-nowrap',
    },
    {
      key: 'name',
      header: 'Staff Name',
      render: (row) => (
        <div className="min-w-[160px]">
          <div className="font-semibold text-slate-800">{row.name}</div>
          <div className="text-[11px] text-slate-400">{row.email}</div>
        </div>
      ),
    },
    {
      key: 'mobile',
      header: 'Mobile',
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
            row.role === 'Administrator'
              ? 'bg-blue-50 text-[#00397F]'
              : row.role === 'Operations Manager'
              ? 'bg-sky-50 text-sky-700'
              : 'bg-violet-50 text-violet-700'
          }`}
        >
          {row.role}
        </span>
      ),
    },
    {
      key: 'assignedZone',
      header: 'Zone Scope',
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'twoFactorEnabled',
      header: '2FA',
      align: 'center',
      render: (row) => (
        <span
          className={`text-xs font-semibold ${
            row.twoFactorEnabled ? 'text-[#00397F]' : 'text-amber-600'
          }`}
        >
          {row.twoFactorEnabled ? 'On' : 'Off'}
        </span>
      ),
    },
    {
      key: 'lastActive',
      header: 'Last Active',
      className: 'text-xs text-slate-500 whitespace-nowrap',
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
          label={`Actions for ${row.name}`}
          items={[
            {
              label: 'View Staff',
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedStaffId(row.id),
            },
            {
              label: 'Edit Staff',
              icon: Edit3,
              tone: 'info',
              onClick: () => setFormModalState({ isOpen: true, staff: row }),
            },
            {
              label: row.status === 'Inactive' ? 'Activate Staff' : 'Deactivate Staff',
              icon: row.status === 'Inactive' ? UserCheck : UserX,
              tone: row.status === 'Inactive' ? 'success' : 'danger',
              divider: true,
              onClick: () => setConfirmState({ isOpen: true, staff: row }),
            },
          ]}
        />
      ),
    },
  ];

  const isReactivate = confirmState.staff?.status === 'Inactive';

  return (
    <div className="space-y-5">
      <PageHeader
        icon={UsersRound}
        title="Staff & Role Management"
        subtitle="Manage admin users, operations staff accounts, roles & module permissions"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#00397F]" />
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={() => setFormModalState({ isOpen: true, staff: null })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Staff</span>
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="All Staff"
          value={stats.total}
          subtitle="Registered portal users"
          icon={UsersRound}
          color="emerald"
          sparkline={[3, 4, 4, 5, 5, 5]}
        />
        <StatCard
          title="Active Staff"
          value={stats.active}
          subtitle="Enabled portal access"
          icon={CheckCircle2}
          color="sky"
          sparkline={[3, 3, 4, 4, 4, 4]}
        />
        <StatCard
          title="Admin Users"
          value={stats.admins}
          subtitle="Full Administrator privilege"
          icon={Lock}
          color="violet"
          sparkline={[1, 1, 1, 1, 1, 1]}
        />
        <StatCard
          title="Configured Roles"
          value={stats.rolesCount}
          subtitle="RBAC permission profiles"
          icon={ShieldCheck}
          color="amber"
          sparkline={[4, 4, 4, 4, 4, 4]}
        />
      </div>

      {/* Tabs: All Staff | Admin Users | Roles & Permissions */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-2 flex flex-wrap items-center gap-1.5">
        {[
          { key: 'staff', label: `All Staff (${staffList.length})` },
          { key: 'admins', label: `Admin Users (${stats.admins})` },
          { key: 'roles', label: `Roles & Permissions (${roles.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setActiveTab(tab.key);
              setCurrentPage(1);
            }}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-[13px] font-semibold cursor-pointer ${
              activeTab === tab.key
                ? 'bg-[#00397F] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab !== 'roles' ? (
        <DataTable
          columns={columns}
          data={paginatedStaff}
          minTableWidth="min-w-[1040px]"
          emptyMessage="No staff members match your filters."
          onRowClick={(row) => setSelectedStaffId(row.id)}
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
                  placeholder="Search by staff ID, name, email or role..."
                  className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
                />
              </div>

              {activeTab === 'staff' && (
                <select
                  aria-label="Filter by role"
                  value={roleFilter}
                  onChange={(e) => {
                    setRoleFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
                >
                  <option value="All">All Roles</option>
                  {roles.map((r) => (
                    <option key={r.role} value={r.role}>
                      {r.role}
                    </option>
                  ))}
                </select>
              )}
            </div>
          }
          pagination={{
            currentPage,
            pageSize,
            totalItems: filteredStaff.length,
            itemLabel: 'staff members',
            onPageChange: setCurrentPage,
            onPageSizeChange: (nextSize) => {
              setPageSize(nextSize);
              setCurrentPage(1);
            },
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {roles.map((r) => (
            <Card
              key={r.role}
              icon={ShieldCheck}
              title={r.role}
              subtitle={r.description}
            >
              <div className="flex flex-wrap gap-1.5 pt-1 text-xs">
                {INITIAL_ROLES[0].modules.map((mod) => {
                  const enabled = r.modules.includes(mod);
                  return (
                    <button
                      key={mod}
                      type="button"
                      disabled={r.role === 'Administrator'}
                      onClick={() => toggleRolePermission(r.role, mod)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 border font-medium transition-colors cursor-pointer disabled:cursor-default ${
                        enabled
                          ? 'bg-blue-50 border-blue-200 text-[#00397F]'
                          : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-3 h-3 ${enabled ? 'text-[#00397F]' : 'text-slate-300'}`}
                      />
                      <span>{mod}</span>
                    </button>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      )}

      {selectedStaff && (
        <ViewStaff
          key={selectedStaff.id}
          staff={selectedStaff}
          rolePermissions={roles}
          onClose={() => setSelectedStaffId(null)}
          onEdit={(s) => setFormModalState({ isOpen: true, staff: s })}
        />
      )}

      {formModalState.isOpen && (
        <AddStaff
          key={formModalState.staff?.id || 'new-staff'}
          isOpen={formModalState.isOpen}
          staff={formModalState.staff}
          onClose={() => setFormModalState({ isOpen: false, staff: null })}
          onSave={handleSaveStaff}
        />
      )}

      {confirmState.isOpen && (
        <ConfirmModel
          isOpen={confirmState.isOpen}
          onClose={() => setConfirmState({ isOpen: false, staff: null })}
          onConfirm={handleConfirmToggle}
          variant={isReactivate ? 'success' : 'warning'}
          title={isReactivate ? 'Activate Staff Account' : 'Deactivate Staff Account'}
          description={
            confirmState.staff
              ? isReactivate
                ? `Restore portal sign-in for ${confirmState.staff.name} (${confirmState.staff.role}).`
                : `Deactivate portal access for ${confirmState.staff.name} (${confirmState.staff.id}). Historical audit logs remain preserved.`
              : ''
          }
          confirmLabel={isReactivate ? 'Activate' : 'Deactivate'}
        />
      )}
    </div>
  );
};

export default Staff;
