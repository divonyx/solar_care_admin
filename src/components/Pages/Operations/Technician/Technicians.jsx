import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  MapPin,
  Plus,
  Search,
  Star,
  UserCheck,
  UserCog,
  Users,
  UserX,
  Wrench,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import Card from '../../../UI/Card';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import AddTechnician from './AddTechnician';
import ViewTechnician from './ViewTechnician';

const INITIAL_TECHNICIANS = [
  {
    id: 'TECH-01',
    name: 'Karan Patel',
    mobile: '+91 98250 11223',
    email: 'karan.patel@solarcare.in',
    assignedArea: 'Adajan',
    skills: ['Residential Cleaning', 'Elevated Structures', 'Inverter Status Check'],
    workingHours: '08:30 AM – 06:00 PM',
    dailyCapacity: 6,
    todayLoad: 3,
    totalAssigned: 148,
    completedJobs: 144,
    availability: 'Available',
    status: 'Active',
    rating: '4.9',
    onTimeRate: '98%',
    panelsCleaned: 2420,
    address: 'Adajan, Surat',
    emergencyContact: '+91 98250 11220',
    attendanceNote: 'Checked in at 08:25 AM; 100% photo report compliance.',
    avatarTone: 'bg-blue-100 text-[#00397F]',
    assignedBookings: [
      { id: 'BK-2041', customerName: 'Priya Sharma', siteName: 'Green Villa #12', date: '2026-12-17', slot: '09:30 AM', panels: 20, status: 'Completed' },
      { id: 'BK-2055', customerName: 'Sanjay Kumar', siteName: 'Shantiniketan Apt', date: '2026-12-17', slot: '02:00 PM', panels: 10, status: 'Assigned' },
    ],
    completedHistory: [
      { id: 'BK-1960', customerName: 'Priya Sharma', date: '17 Nov 2026', panels: 20, rating: '5.0', notes: 'Before/after photos verified' },
      { id: 'BK-1944', customerName: 'Ritika Kapoor', date: '12 Nov 2026', panels: 8, rating: '4.8', notes: 'Customer OTP confirmed' },
    ],
  },
  {
    id: 'TECH-02',
    name: 'Rohan Desai',
    mobile: '+91 98251 33445',
    email: 'rohan.desai@solarcare.in',
    assignedArea: 'GIDC Sachin',
    skills: ['Industrial Sheds', 'Safety Harness PPE', 'High-Volume Arrays'],
    workingHours: '09:00 AM – 06:00 PM',
    dailyCapacity: 5,
    todayLoad: 4,
    totalAssigned: 112,
    completedJobs: 107,
    availability: 'Busy',
    status: 'Active',
    rating: '4.8',
    onTimeRate: '95%',
    panelsCleaned: 6840,
    address: 'Udhna, Surat',
    emergencyContact: '+91 98251 33440',
    attendanceNote: 'Currently on site at Apex Textile Mills (GIDC Plot 44).',
    avatarTone: 'bg-sky-100 text-sky-700',
    assignedBookings: [
      { id: 'BK-2042', customerName: 'Apex Textile Mills', siteName: 'GIDC Plot 44', date: '2026-12-17', slot: '10:30 AM', panels: 185, status: 'In Progress' },
    ],
    completedHistory: [
      { id: 'BK-1981', customerName: 'Kaveri Packaging', date: '18 Nov 2026', panels: 85, rating: '4.9', notes: 'Flagged minor cable clip replacement' },
    ],
  },
  {
    id: 'TECH-03',
    name: 'Mahesh Joshi',
    mobile: '+91 98980 55667',
    email: 'mahesh.joshi@solarcare.in',
    assignedArea: 'Vesu',
    skills: ['Residential Cleaning', 'Inverter Status Check', 'Customer Onboarding'],
    workingHours: '08:30 AM – 05:30 PM',
    dailyCapacity: 6,
    todayLoad: 2,
    totalAssigned: 96,
    completedJobs: 91,
    availability: 'Available',
    status: 'Active',
    rating: '4.7',
    onTimeRate: '94%',
    panelsCleaned: 1690,
    address: 'Vesu, Surat',
    emergencyContact: '+91 98980 55660',
    attendanceNote: 'Available for afternoon Piplod & Vesu slots.',
    avatarTone: 'bg-amber-100 text-amber-700',
    assignedBookings: [
      { id: 'BK-2043', customerName: 'Dhaval Patel', siteName: 'Patel Precision', date: '2026-12-18', slot: '11:30 AM', panels: 120, status: 'Assigned' },
      { id: 'BK-2047', customerName: 'Ritika Kapoor', siteName: 'Kapoor Villa', date: '2026-12-20', slot: '03:30 PM', panels: 8, status: 'Assigned' },
    ],
    completedHistory: [
      { id: 'BK-1970', customerName: 'Ramesh Patel', date: '15 Nov 2026', panels: 15, rating: '4.7', notes: 'Completed within SLA' },
    ],
  },
  {
    id: 'TECH-04',
    name: 'Suresh Parmar',
    mobile: '+91 97270 77889',
    email: 'suresh.parmar@solarcare.in',
    assignedArea: 'Katargam',
    skills: ['Industrial Arrays', 'Roof Safety', 'Cable Inspection'],
    workingHours: '09:00 AM – 06:00 PM',
    dailyCapacity: 5,
    todayLoad: 5,
    totalAssigned: 130,
    completedJobs: 126,
    availability: 'Busy',
    status: 'Active',
    rating: '4.8',
    onTimeRate: '97%',
    panelsCleaned: 4120,
    address: 'Katargam, Surat',
    emergencyContact: '+91 97270 77880',
    attendanceNote: 'At full capacity today (5/5 bookings).',
    avatarTone: 'bg-violet-100 text-violet-700',
    assignedBookings: [
      { id: 'BK-2045', customerName: 'Kaveri Packaging', siteName: 'Katargam Estate #9', date: '2026-12-17', slot: '02:00 PM', panels: 85, status: 'Assigned' },
    ],
    completedHistory: [],
  },
  {
    id: 'TECH-05',
    name: 'Harshad Solanki',
    mobile: '+91 99130 99001',
    email: 'harshad.solanki@solarcare.in',
    assignedArea: 'Varachha',
    skills: ['Residential Cleaning'],
    workingHours: '08:30 AM – 05:30 PM',
    dailyCapacity: 6,
    todayLoad: 0,
    totalAssigned: 54,
    completedJobs: 49,
    availability: 'Off Duty',
    status: 'Inactive',
    rating: '4.5',
    onTimeRate: '90%',
    panelsCleaned: 860,
    address: 'Varachha, Surat',
    emergencyContact: '+91 99130 99000',
    attendanceNote: 'On medical leave until 22 Dec 2026.',
    avatarTone: 'bg-rose-100 text-rose-700',
    assignedBookings: [],
    completedHistory: [],
  },
];

const INITIAL_UNASSIGNED_BOOKINGS = [
  {
    id: 'BK-2044',
    customerName: 'Neha Mehta',
    siteName: 'Sunview Bungalows 4B',
    zone: 'Piplod',
    date: '2026-12-17',
    slot: '05:00 PM',
    panels: 12,
  },
  {
    id: 'BK-2046',
    customerName: 'Sanjay Kumar',
    siteName: 'Shantiniketan Apt Terrace',
    zone: 'Piplod',
    date: '2026-12-19',
    slot: '10:00 AM',
    panels: 10,
  },
  {
    id: 'BK-2051',
    customerName: 'Apex Textile Mills',
    siteName: 'GIDC Plot 44, Unit C',
    zone: 'GIDC Sachin',
    date: '2026-12-18',
    slot: '02:00 PM',
    panels: 90,
  },
];

const Technicians = () => {
  const [technicians, setTechnicians] = useState(INITIAL_TECHNICIANS);
  const [unassignedBookings, setUnassignedBookings] = useState(INITIAL_UNASSIGNED_BOOKINGS);
  const [selectedBookingId, setSelectedBookingId] = useState(
    INITIAL_UNASSIGNED_BOOKINGS[0]?.id || ''
  );
  const [assignMode, setAssignMode] = useState('individual');
  const [bulkSelectedIds, setBulkSelectedIds] = useState([]);
  const [selectedTechId, setSelectedTechId] = useState('TECH-01');
  const [assignmentBanner, setAssignmentBanner] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [areaFilter, setAreaFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [drawerState, setDrawerState] = useState({
    techId: null,
    initialTab: 'profile'
  });
  const [formModalState, setFormModalState] = useState({
    isOpen: false,
    technician: null
  });
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    technician: null
  });

  const selectedTechnician = useMemo(
    () => technicians.find((t) => t.id === drawerState.techId) || null,
    [technicians, drawerState.techId]
  );

  const assignmentTech = useMemo(
    () => technicians.find((t) => t.id === selectedTechId) || technicians[0],
    [technicians, selectedTechId]
  );

  const assignmentBooking = useMemo(
    () => unassignedBookings.find((b) => b.id === selectedBookingId) || null,
    [unassignedBookings, selectedBookingId]
  );

  const filteredTechnicians = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return technicians.filter((t) => {
      if (q) {
        const matches =
          t.id.toLowerCase().includes(q) ||
          t.name.toLowerCase().includes(q) ||
          t.mobile.toLowerCase().includes(q) ||
          t.assignedArea.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (availabilityFilter !== 'All' && t.availability !== availabilityFilter) return false;
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (areaFilter !== 'All' && t.assignedArea !== areaFilter) return false;
      return true;
    });
  }, [technicians, searchQuery, availabilityFilter, statusFilter, areaFilter]);

  const paginatedTechnicians = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTechnicians.slice(start, start + pageSize);
  }, [filteredTechnicians, currentPage, pageSize]);

  const stats = useMemo(() => {
    const total = technicians.length;
    const available = technicians.filter(
      (t) => t.status === 'Active' && t.availability === 'Available'
    ).length;
    const todayJobs = technicians.reduce((sum, t) => sum + t.todayLoad, 0);
    const totalAssigned = technicians.reduce((sum, t) => sum + t.totalAssigned, 0);
    const totalCompleted = technicians.reduce((sum, t) => sum + t.completedJobs, 0);
    const completionRate =
      totalAssigned > 0 ? Math.round((totalCompleted / totalAssigned) * 100) : 100;
    return { total, available, todayJobs, completionRate };
  }, [technicians]);

  const handleConfirmAssignment = () => {
    if (!assignmentBooking || !assignmentTech) return;
    if (assignmentTech.status !== 'Active') {
      setAssignmentBanner('Cannot assign a job to an inactive technician.');
      return;
    }

    setTechnicians((prev) =>
      prev.map((t) =>
        t.id === assignmentTech.id
          ? {
            ...t,
            todayLoad: t.todayLoad + 1,
            totalAssigned: t.totalAssigned + 1,
            assignedBookings: [
              {
                id: assignmentBooking.id,
                customerName: assignmentBooking.customerName,
                siteName: assignmentBooking.siteName,
                date: assignmentBooking.date,
                slot: assignmentBooking.slot,
                panels: assignmentBooking.panels,
                status: 'Assigned',
              },
              ...t.assignedBookings,
            ],
          }
          : t
      )
    );

    const remaining = unassignedBookings.filter((b) => b.id !== assignmentBooking.id);
    setUnassignedBookings(remaining);
    setSelectedBookingId(remaining[0]?.id || '');
    setAssignmentBanner(
      `Assigned ${assignmentBooking.id} (${assignmentBooking.customerName}) to ${assignmentTech.name}.`
    );
  };

  const handleBulkAssign = () => {
    if (!assignmentTech || bulkSelectedIds.length === 0) return;
    if (assignmentTech.status !== 'Active') {
      setAssignmentBanner('Cannot assign jobs to an inactive technician.');
      return;
    }

    const targets = unassignedBookings.filter((b) => bulkSelectedIds.includes(b.id));
    if (targets.length === 0) return;

    setTechnicians((prev) =>
      prev.map((t) =>
        t.id === assignmentTech.id
          ? {
            ...t,
            todayLoad: t.todayLoad + targets.length,
            totalAssigned: t.totalAssigned + targets.length,
            assignedBookings: [
              ...targets.map((b) => ({
                id: b.id,
                customerName: b.customerName,
                siteName: b.siteName,
                date: b.date,
                slot: b.slot,
                panels: b.panels,
                status: 'Assigned',
              })),
              ...t.assignedBookings,
            ],
          }
          : t
      )
    );

    const remaining = unassignedBookings.filter((b) => !bulkSelectedIds.includes(b.id));
    setUnassignedBookings(remaining);
    setBulkSelectedIds([]);
    setSelectedBookingId(remaining[0]?.id || '');
    setAssignmentBanner(
      `Bulk assigned ${targets.length} booking(s) to ${assignmentTech.name}.`
    );
  };

  const handleSaveTechnician = (payload, editingId) => {
    if (editingId) {
      setTechnicians((prev) =>
        prev.map((t) => (t.id === editingId ? { ...t, ...payload } : t))
      );
    } else {
      const nextNum = String(technicians.length + 1).padStart(2, '0');
      const newTech = {
        id: `TECH-${nextNum}`,
        ...payload,
        todayLoad: 0,
        totalAssigned: 0,
        completedJobs: 0,
        rating: '5.0',
        onTimeRate: '100%',
        panelsCleaned: 0,
        attendanceNote: payload.auditNote || 'Newly onboarded technician.',
        avatarTone: 'bg-blue-100 text-[#00397F]',
        assignedBookings: [],
        completedHistory: [],
      };
      setTechnicians((prev) => [newTech, ...prev]);
      setCurrentPage(1);
    }
  };

  const handleConfirmStatusToggle = (reason) => {
    const target = confirmState.technician;
    if (!target) return;

    const nextStatus = target.status === 'Inactive' ? 'Active' : 'Inactive';
    setTechnicians((prev) =>
      prev.map((t) =>
        t.id === target.id
          ? {
            ...t,
            status: nextStatus,
            availability: nextStatus === 'Inactive' ? 'Off Duty' : 'Available',
            attendanceNote: reason ? `[${nextStatus}] ${reason}` : t.attendanceNote,
          }
          : t
      )
    );
    setConfirmState({ isOpen: false, technician: null });
  };

  const handleExportCsv = () => {
    const headers = [
      'Technician ID',
      'Name',
      'Mobile',
      'Assigned Area',
      'Total Assigned Jobs',
      'Completed Jobs',
      'Availability',
      'Account Status',
    ];
    const rows = filteredTechnicians.map((t) => [
      t.id,
      `"${t.name}"`,
      `"${t.mobile}"`,
      `"${t.assignedArea}"`,
      t.totalAssigned,
      t.completedJobs,
      t.availability,
      t.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solar-care-technicians.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'id',
      header: 'Technician ID',
      className: 'font-semibold text-slate-700 whitespace-nowrap',
    },
    {
      key: 'name',
      header: 'Technician',
      render: (row) => {
        const initials = String(row.name || 'T')
          .split(' ')
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0].toUpperCase())
          .join('');
        return (
          <div className="flex items-center gap-2.5 min-w-[180px]">
            <div className="relative shrink-0">
              <span
                className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${row.avatarTone || 'bg-blue-100 text-[#00397F]'}`}
              >
                {initials}
              </span>
              <span
                className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-white ${row.availability === 'Available'
                  ? 'bg-emerald-500'
                  : row.availability === 'On Field'
                    ? 'bg-sky-500'
                    : row.availability === 'Busy'
                      ? 'bg-amber-500'
                      : 'bg-slate-400'}`}
              />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-slate-800 truncate">{row.name}</div>
              <div className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                <span>{row.rating} · {row.todayLoad}/{row.dailyCapacity} today</span>
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'mobile',
      header: 'Mobile Number',
      className: 'text-slate-600 whitespace-nowrap',
    },
    {
      key: 'assignedArea',
      header: 'Service Zone',
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 whitespace-nowrap">
          <MapPin className="w-3.5 h-3.5 text-[#00397F]" />
          {row.assignedArea}
        </span>
      ),
    },
    {
      key: 'skills',
      header: 'Skills',
      render: (row) => (
        <div className="flex flex-wrap gap-1 max-w-[200px]">
          {(row.skills || []).slice(0, 2).map((sk) => (
            <span
              key={sk}
              className="rounded-full bg-slate-100 text-slate-700 px-2 py-0.5 text-[10.5px] font-medium whitespace-nowrap"
            >
              {sk}
            </span>
          ))}
          {(row.skills || []).length > 2 && (
            <span className="rounded-full bg-blue-50 text-[#00397F] px-1.5 py-0.5 text-[10.5px] font-semibold">
              +{row.skills.length - 2}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'totalAssigned',
      header: 'Assigned Jobs',
      align: 'center',
      className: 'font-semibold text-slate-700',
    },
    {
      key: 'completedJobs',
      header: 'Completed Jobs',
      align: 'center',
      render: (row) => {
        const pct =
          row.totalAssigned > 0 ? Math.round((row.completedJobs / row.totalAssigned) * 100) : 100;
        return (
          <span className="text-xs font-semibold text-slate-800 whitespace-nowrap">
            {row.completedJobs}{' '}
            <span className="text-[11px] font-normal text-[#00397F]">({pct}%)</span>
          </span>
        );
      },
    },
    {
      key: 'availability',
      header: 'Availability Status',
      render: (row) => (
        <StatusBadge
          status={
            row.availability === 'Available'
              ? 'Active'
              : row.availability === 'Busy' || row.availability === 'On Field'
                ? 'Pending Review'
                : 'Low'
          }
          label={row.availability}
        />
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
          menuWidthClass="min-w-[205px]"
          items={[
            {
              label: 'View Technician',
              icon: Eye,
              tone: 'success',
              onClick: () => setDrawerState({
                techId: row.id,
                initialTab: 'profile'
              }),
            },
            {
              label: 'Edit Technician',
              icon: Edit3,
              tone: 'info',
              onClick: () => setFormModalState({
                isOpen: true,
                technician: row
              }),
            },
            {
              label:
                row.status === 'Inactive' ? 'Activate Technician' : 'Deactivate Technician',
              icon: row.status === 'Inactive' ? UserCheck : UserX,
              tone: row.status === 'Inactive' ? 'success' : 'danger',
              divider: true,
              onClick: () => setConfirmState({
                isOpen: true,
                technician: row
              }),
            },
          ]}
        />
      ),
    },
  ];

  const confirmTarget = confirmState.technician;
  const isReactivate = confirmTarget?.status === 'Inactive';
  const workloadPct = assignmentTech
    ? Math.min(100, Math.round((assignmentTech.todayLoad / assignmentTech.dailyCapacity) * 100))
    : 0;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Technician Management"
        subtitle="Manage field technicians, assigned service areas, availability & booking dispatch"
        actions={
          <>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#00397F]" />
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={() => setFormModalState({
                isOpen: true,
                technician: null
              })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Technician</span>
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Technicians"
          value={stats.total}
          icon={Users}
        />
        <StatCard
          title="Available Now"
          value={stats.available}
          icon={CheckCircle2}
        />
        <StatCard
          title="Jobs Assigned Today"
          value={stats.todayJobs}
          icon={Wrench}
        />
        <StatCard
          title="Completion Rate"
          value={`${stats.completionRate}%`}
          icon={Star}
        />
      </div>

      <Card
        title="Job Assignment Interface (Individual & Bulk)"
        subtitle="Assign individual bookings or batch-assign multiple bookings while verifying zone & workload"
        action={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => setAssignMode('individual')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${assignMode === 'individual' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
              >
                Individual
              </button>
              <button
                type="button"
                onClick={() => setAssignMode('bulk')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${assignMode === 'bulk' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
              >
                Bulk Assign
              </button>
            </div>
            <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
              {unassignedBookings.length} unassigned
            </span>
          </div>
        }
      >
        {assignmentBanner && (
          <div className="mb-3 rounded-lg bg-blue-50 border border-blue-200 px-3.5 py-2 text-xs font-medium text-[#00397F] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#00397F] shrink-0" />
            <span>{assignmentBanner}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-4">
            {assignMode === 'individual' ? (
              <>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  1. Select Booking
                </label>
                <select
                  value={selectedBookingId}
                  onChange={(e) => setSelectedBookingId(e.target.value)}
                  disabled={unassignedBookings.length === 0}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs sm:text-sm font-medium text-slate-800 focus:border-[#00397F] focus:outline-none"
                >
                  {unassignedBookings.length === 0 ? (
                    <option value="">All bookings assigned</option>
                  ) : (
                    unassignedBookings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.id} · {b.customerName} ({b.zone} · {b.slot})
                      </option>
                    ))
                  )}
                </select>
                {assignmentBooking && (
                  <p className="text-[11px] text-slate-500 mt-1">
                    {assignmentBooking.siteName} · {assignmentBooking.date} ·{' '}
                    {assignmentBooking.panels} panels
                  </p>
                )}
              </>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  1. Select Bookings ({bulkSelectedIds.length} selected)
                </label>
                <div className="max-h-24 overflow-y-auto rounded-lg border border-slate-200 bg-white divide-y divide-slate-100">
                  {unassignedBookings.length === 0 ? (
                    <p className="p-2.5 text-xs text-slate-400">No unassigned bookings.</p>
                  ) : (
                    unassignedBookings.map((b) => {
                      const checked = bulkSelectedIds.includes(b.id);
                      return (
                        <label
                          key={b.id}
                          className="flex items-center gap-2 px-2.5 py-1.5 text-xs cursor-pointer hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setBulkSelectedIds((prev) =>
                                e.target.checked
                                  ? [...prev, b.id]
                                  : prev.filter((id) => id !== b.id)
                              )
                            }
                            className="rounded border-slate-300 text-[#00397F]"
                          />
                          <span className="truncate font-medium text-slate-700">
                            {b.id} · {b.customerName} ({b.zone})
                          </span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              2. Select Technician
            </label>
            <select
              value={selectedTechId}
              onChange={(e) => setSelectedTechId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs sm:text-sm font-medium text-slate-800 focus:border-[#00397F] focus:outline-none"
            >
              {technicians.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.assignedArea}) — {t.availability}
                </option>
              ))}
            </select>
            {assignmentTech && (
              <p className="text-[11px] text-slate-500 mt-1">
                Area: <strong>{assignmentTech.assignedArea}</strong> · {assignmentTech.workingHours}
              </p>
            )}
          </div>

          <div className="lg:col-span-3 rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Availability & Workload</span>
              {assignmentTech && (
                <StatusBadge
                  status={
                    assignmentTech.availability === 'Available'
                      ? 'Active'
                      : assignmentTech.availability === 'Busy' ||
                        assignmentTech.availability === 'On Field'
                        ? 'Pending Review'
                        : 'Low'
                  }
                  label={assignmentTech.availability}
                />
              )}
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
              <div
                style={{ width: `${workloadPct}%` }}
                className={`h-full rounded-full transition-all ${workloadPct >= 100 ? 'bg-rose-500' : 'bg-[#00397F]'}`}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>
                {assignmentTech?.todayLoad ?? 0} / {assignmentTech?.dailyCapacity ?? 6} jobs today
              </span>
              <span>
                {assignmentBooking && assignmentTech?.assignedArea === assignmentBooking.zone
                  ? 'Zone Match ✓'
                  : 'Check Zone'}
              </span>
            </div>
          </div>

          <div className="lg:col-span-2">
            <button
              type="button"
              disabled={
                !assignmentTech ||
                assignmentTech.status !== 'Active' ||
                (assignMode === 'individual' ? !assignmentBooking : bulkSelectedIds.length === 0)
              }
              onClick={assignMode === 'individual' ? handleConfirmAssignment : handleBulkAssign}
              className="w-full rounded-lg bg-[#00397F] hover:bg-[#002B61] disabled:opacity-50 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
            >
              {assignMode === 'bulk'
                ? `Assign (${bulkSelectedIds.length})`
                : 'Confirm Assignment'}
            </button>
          </div>
        </div>
      </Card>

      <DataTable
        columns={columns}
        data={paginatedTechnicians}
        minTableWidth="min-w-[1060px]"
        emptyMessage="No technicians match your search or filters."
        onRowClick={(row) => setDrawerState({
          techId: row.id,
          initialTab: 'profile'
        })}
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
                placeholder="Search by technician ID, name, mobile or area..."
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex items-center gap-2">
              <select
                aria-label="Filter by service area"
                value={areaFilter}
                onChange={(e) => {
                  setAreaFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Zones</option>
                <option value="Adajan">Adajan</option>
                <option value="Vesu">Vesu</option>
                <option value="Piplod">Piplod</option>
                <option value="Katargam">Katargam</option>
                <option value="Varachha">Varachha</option>
                <option value="GIDC Sachin">GIDC Sachin</option>
              </select>

              <select
                aria-label="Filter by availability"
                value={availabilityFilter}
                onChange={(e) => {
                  setAvailabilityFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Availability</option>
                <option value="Available">Available</option>
                <option value="Busy">Busy</option>
                <option value="On Field">On Field</option>
                <option value="Off Duty">Off Duty</option>
              </select>

              <select
                aria-label="Filter by account status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="col-span-2 sm:col-span-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: filteredTechnicians.length,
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
          key={`${selectedTechnician.id}-${drawerState.initialTab}`}
          technician={selectedTechnician}
          initialTab={drawerState.initialTab}
          onClose={() => setDrawerState({ techId: null, initialTab: 'profile' })}
          onEdit={(t) => setFormModalState({ isOpen: true, technician: t })}
        />
      )}

      {formModalState.isOpen && (
        <AddTechnician
          isOpen={formModalState.isOpen}
          technician={formModalState.technician}
          onClose={() => setFormModalState({ isOpen: false, technician: null })}
          onSave={handleSaveTechnician}
        />
      )}

      {confirmState.isOpen && (
        <ConfirmModel
          isOpen={confirmState.isOpen}
          onClose={() => setConfirmState({ isOpen: false, technician: null })}
          onConfirm={handleConfirmStatusToggle}
          variant={isReactivate ? 'success' : 'warning'}
          title={isReactivate ? 'Activate Technician' : 'Deactivate Technician'}
          description={
            confirmTarget
              ? isReactivate
                ? `Activate ${confirmTarget.name} (${confirmTarget.id}) for service dispatch.`
                : `Deactivate ${confirmTarget.name} (${confirmTarget.id}). Completed job history will be preserved.`
              : ''
          }
          confirmLabel={isReactivate ? 'Activate' : 'Deactivate'}
          showReasonInput
          reasonLabel="Audit Reason"
          reasonPlaceholder="e.g. Temporary leave or area reassignment"
        />
      )}
    </div>
  );
};

export default Technicians;