import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FilePlus2,
  Receipt,
  Search,
  Wrench,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import ViewService from './ViewService';

const LIFECYCLE_STEPS = [
  'Scheduled',
  'Accepted',
  'En Route',
  'Arrived at Site',
  'In Progress',
  'Completed',
];

const INITIAL_SERVICES = [
  {
    id: 'SRV-301',
    bookingId: 'BK-2041',
    subscriptionId: 'SUB-1001',
    customerName: 'Priya Sharma',
    customerMobile: '+91 98765 43210',
    propertyName: 'Green Villa Bungalow #12',
    propertyAddress: '12 Green Villa Society, Adajan, Surat',
    panels: 20,
    technicianName: 'Karan Patel',
    technicianMobile: '+91 98250 11223',
    scheduledDate: '2026-12-17',
    startTime: '09:32 AM',
    completionTime: '10:18 AM',
    status: 'Completed',
    nextLifecycleLabel: null,
    safetyIssue: '',
    followUpRequirement: 'None — service completed smoothly.',
    timeline: [
      { step: '1. Scheduled', time: '15 Dec 2026', done: true, note: 'Assigned to Karan Patel' },
      { step: '2. Accept Job', time: '08:45 AM', done: true, note: 'Accepted on technician app' },
      { step: '3. Start Travel', time: '09:10 AM', done: true, note: 'En route to Adajan' },
      { step: '4. Arrived at Site', time: '09:30 AM', done: true, note: 'Checked in at society gate' },
      { step: '5. Start Work', time: '09:32 AM', done: true, note: 'Array cleaning started' },
      { step: '6. Complete Service', time: '10:18 AM', done: true, note: 'Completed & OTP verified' },
    ],
    auditLog: [
      { at: '17 Dec 2026 · 10:18 AM', actor: 'Karan Patel', note: 'Marked service SRV-301 Completed.' },
    ],
  },
  {
    id: 'SRV-302',
    bookingId: 'BK-2042',
    subscriptionId: 'SUB-1064',
    customerName: 'Apex Textile Mills',
    customerMobile: '+91 97777 67676',
    propertyName: 'Apex Textile Plot 44, Unit B',
    propertyAddress: 'Plot 44, Sachin GIDC, Surat',
    panels: 185,
    technicianName: 'Rohan Desai',
    technicianMobile: '+91 98251 33445',
    scheduledDate: '2026-12-17',
    startTime: '10:35 AM',
    completionTime: '—',
    status: 'In Progress',
    nextLifecycleLabel: 'Complete Service',
    safetyIssue: '',
    followUpRequirement: 'Ongoing cleaning on West shed 65 panels.',
    timeline: [
      { step: '1. Scheduled', time: '15 Dec 2026', done: true, note: 'Assigned to Rohan Desai' },
      { step: '2. Accept Job', time: '09:00 AM', done: true, note: 'Accepted job' },
      { step: '3. Start Travel', time: '09:50 AM', done: true, note: 'Travel to Sachin GIDC' },
      { step: '4. Arrived at Site', time: '10:30 AM', done: true, note: 'Main Gate #2 check-in' },
      { step: '5. Start Work', time: '10:35 AM', done: true, note: 'Work in progress' },
      { step: '6. Complete Service', time: 'Pending', done: false, note: 'Awaiting completion' },
    ],
    auditLog: [],
  },
  {
    id: 'SRV-303',
    bookingId: 'BK-2043',
    subscriptionId: 'SUB-1042',
    customerName: 'Dhaval Patel',
    customerMobile: '+91 99099 88777',
    propertyName: 'Patel Precision Plant 1',
    propertyAddress: 'Plot 18, GIDC Makarpura, Vadodara',
    panels: 120,
    technicianName: 'Mahesh Joshi',
    technicianMobile: '+91 98980 55667',
    scheduledDate: '2026-12-18',
    startTime: '—',
    completionTime: '—',
    status: 'Scheduled',
    nextLifecycleLabel: 'Mark Accepted',
    safetyIssue: '',
    followUpRequirement: '',
    timeline: [
      { step: '1. Scheduled', time: '16 Dec 2026', done: true, note: 'Scheduled for 18 Dec 11:30 AM' },
      { step: '2. Accept Job', time: 'Pending', done: false, note: '' },
      { step: '3. Start Travel', time: 'Pending', done: false, note: '' },
      { step: '4. Arrived at Site', time: 'Pending', done: false, note: '' },
      { step: '5. Start Work', time: 'Pending', done: false, note: '' },
      { step: '6. Complete Service', time: 'Pending', done: false, note: '' },
    ],
    auditLog: [],
  },
  {
    id: 'SRV-304',
    bookingId: 'BK-2047',
    subscriptionId: 'SUB-1008',
    customerName: 'Ramesh Patel',
    customerMobile: '+91 98245 67890',
    propertyName: 'Surya Row House 7',
    propertyAddress: '7 Surya Residency, Vesu, Surat',
    panels: 15,
    technicianName: 'Suresh Parmar',
    technicianMobile: '+91 97270 77889',
    scheduledDate: '2026-12-14',
    startTime: '11:35 AM',
    completionTime: '—',
    status: 'Unable to Complete',
    nextLifecycleLabel: null,
    safetyIssue: 'Terrace access locked; homeowner unreachable at scheduled window.',
    followUpRequirement: 'Re-book visit slot with confirmed customer availability.',
    timeline: [
      { step: '1. Scheduled', time: '12 Dec 2026', done: true, note: 'Assigned to Suresh Parmar' },
      { step: '2. Accept Job', time: '11:00 AM', done: true, note: 'Accepted' },
      { step: '3. Start Travel', time: '11:15 AM', done: true, note: 'Travelled to Vesu' },
      { step: '4. Arrived at Site', time: '11:35 AM', done: true, note: 'Gate locked on arrival' },
      { step: '5. Start Work', time: 'Blocked', done: false, note: 'Unable to Complete logged' },
      { step: '6. Complete Service', time: '—', done: false, note: '' },
    ],
    auditLog: [
      { at: '14 Dec 2026 · 11:50 AM', actor: 'Suresh Parmar', note: 'Logged Unable to Complete: terrace locked.' },
    ],
  },
  {
    id: 'SRV-305',
    bookingId: 'BK-2039',
    subscriptionId: 'SUB-1031',
    customerName: 'Ritika Kapoor',
    customerMobile: '+91 98989 89898',
    propertyName: 'Kapoor Villa',
    propertyAddress: '21 Green Park, Adajan, Surat',
    panels: 8,
    technicianName: 'Karan Patel',
    technicianMobile: '+91 98250 11223',
    scheduledDate: '2026-12-16',
    startTime: '03:05 PM',
    completionTime: '03:38 PM',
    status: 'Escalated',
    nextLifecycleLabel: null,
    safetyIssue: 'Damaged DC junction conduit spotted near array corner.',
    followUpRequirement: 'Electrical repair quotation & follow-up visit requested.',
    timeline: [
      { step: '1. Scheduled', time: '14 Dec 2026', done: true, note: 'Assigned to Karan Patel' },
      { step: '2. Accept Job', time: '02:20 PM', done: true, note: 'Accepted' },
      { step: '3. Start Travel', time: '02:45 PM', done: true, note: 'Travelled to Adajan' },
      { step: '4. Arrived at Site', time: '03:00 PM', done: true, note: 'Arrived' },
      { step: '5. Start Work', time: '03:05 PM', done: true, note: 'Safety fault flagged mid-work' },
      { step: '6. Complete Service', time: '03:38 PM', done: true, note: 'Escalated for supervisor review' },
    ],
    auditLog: [
      { at: '16 Dec 2026 · 04:05 PM', actor: 'Supervisor', note: 'Escalated for repair quotation.' },
    ],
  },
  {
    id: 'SRV-306',
    bookingId: 'BK-2045',
    subscriptionId: 'SUB-1055',
    customerName: 'Sanjay Kumar',
    customerMobile: '+91 90909 90909',
    propertyName: 'Shantiniketan Apt Terrace',
    propertyAddress: 'Flat 602, Shantiniketan, Piplod, Surat',
    panels: 10,
    technicianName: 'Karan Patel',
    technicianMobile: '+91 98250 11223',
    scheduledDate: '2026-12-17',
    startTime: '—',
    completionTime: '—',
    status: 'En Route',
    nextLifecycleLabel: 'Mark Arrived at Site',
    safetyIssue: '',
    followUpRequirement: '',
    timeline: [
      { step: '1. Scheduled', time: '15 Dec 2026', done: true, note: 'Assigned to Karan Patel' },
      { step: '2. Accept Job', time: '01:30 PM', done: true, note: 'Accepted' },
      { step: '3. Start Travel', time: '01:48 PM', done: true, note: 'En route to Piplod' },
      { step: '4. Arrived at Site', time: 'Pending', done: false, note: '' },
      { step: '5. Start Work', time: 'Pending', done: false, note: '' },
      { step: '6. Complete Service', time: 'Pending', done: false, note: '' },
    ],
    auditLog: [],
  },
];


const Services = () => {
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    actionType: null,
    service: null,
  });

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) || null,
    [services, selectedServiceId]
  );

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((s) => {
      if (q) {
        const matches =
          s.id.toLowerCase().includes(q) ||
          s.bookingId.toLowerCase().includes(q) ||
          s.customerName.toLowerCase().includes(q) ||
          s.propertyName.toLowerCase().includes(q) ||
          s.technicianName.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      return true;
    });
  }, [services, searchQuery, statusFilter]);

  const paginatedServices = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredServices.slice(start, start + pageSize);
  }, [filteredServices, currentPage, pageSize]);

  const stats = useMemo(() => {
    const total = services.length;
    const inField = services.filter((s) =>
      ['Accepted', 'En Route', 'Arrived at Site', 'In Progress'].includes(s.status)
    ).length;
    const completed = services.filter((s) => s.status === 'Completed').length;
    const attention = services.filter(
      (s) => s.status === 'Unable to Complete' || s.status === 'Escalated'
    ).length;
    return { total, inField, completed, attention };
  }, [services]);

  const handleAdvanceStatus = (service) => {
    const idx = LIFECYCLE_STEPS.indexOf(service.status);
    if (idx === -1 || idx >= LIFECYCLE_STEPS.length - 1) return;

    const nextStatus = LIFECYCLE_STEPS[idx + 1];
    const nextActionMap = {
      Accepted: 'Start Travel',
      'En Route': 'Mark Arrived at Site',
      'Arrived at Site': 'Start Work',
      'In Progress': 'Complete Service',
      Completed: null,
    };

    setServices((prev) =>
      prev.map((s) => {
        if (s.id !== service.id) return s;
        return {
          ...s,
          status: nextStatus,
          startTime:
            nextStatus === 'In Progress' && s.startTime === '—' ? '02:05 PM' : s.startTime,
          completionTime: nextStatus === 'Completed' ? '02:50 PM' : s.completionTime,
          nextLifecycleLabel: nextActionMap[nextStatus] ?? null,
          timeline: s.timeline.map((step, stepIdx) =>
            stepIdx <= idx + 1
              ? {
                ...step,
                done: true,
                time: step.time === 'Pending' ? '17 Dec · Now' : step.time,
                note: step.note || `Updated to ${nextStatus}`,
              }
              : step
          ),
          auditLog: [
            {
              at: '17 Dec 2026',
              actor: 'Admin',
              note: `Lifecycle progressed from ${service.status} → ${nextStatus}.`,
            },
            ...(s.auditLog || []),
          ],
        };
      })
    );
  };

  const handleCreateFollowUp = (service) => {
    const nextNum = 301 + services.length;
    const followUp = {
      id: `SRV-${nextNum}`,
      bookingId: `FU-${service.bookingId}`,
      subscriptionId: service.subscriptionId,
      customerName: service.customerName,
      customerMobile: service.customerMobile,
      propertyName: service.propertyName,
      propertyAddress: service.propertyAddress,
      panels: service.panels,
      technicianName: service.technicianName,
      technicianMobile: service.technicianMobile,
      scheduledDate: '2026-12-21',
      startTime: '—',
      completionTime: '—',
      status: 'Scheduled',
      nextLifecycleLabel: 'Mark Accepted',
      safetyIssue: service.safetyIssue,
      followUpRequirement: `Follow-up job created from ${service.id}.`,
      timeline: [
        { step: '1. Scheduled', time: '17 Dec 2026', done: true, note: `Follow-up from ${service.id}` },
        { step: '2. Accept Job', time: 'Pending', done: false, note: '' },
        { step: '3. Start Travel', time: 'Pending', done: false, note: '' },
        { step: '4. Arrived at Site', time: 'Pending', done: false, note: '' },
        { step: '5. Start Work', time: 'Pending', done: false, note: '' },
        { step: '6. Complete Service', time: 'Pending', done: false, note: '' },
      ],
      auditLog: [
        { at: '17 Dec 2026', actor: 'Admin', note: `Created follow-up job from ${service.id}.` },
      ],
    };
    setServices((prev) => [followUp, ...prev]);
    setSelectedServiceId(followUp.id);
  };

  const handleConfirmAction = (reason) => {
    const { actionType, service } = confirmState;
    if (!service) return;

    setServices((prev) =>
      prev.map((s) => {
        if (s.id !== service.id) return s;
        if (actionType === 'escalate') {
          return {
            ...s,
            status: 'Escalated',
            nextLifecycleLabel: null,
            safetyIssue: reason || s.safetyIssue,
            auditLog: [
              { at: '17 Dec 2026', actor: 'Admin', note: `Escalated service: ${reason}` },
              ...(s.auditLog || []),
            ],
          };
        }
        if (actionType === 'unable') {
          return {
            ...s,
            status: 'Unable to Complete',
            nextLifecycleLabel: null,
            safetyIssue: reason || s.safetyIssue,
            followUpRequirement: `Rebooking required: ${reason}`,
            auditLog: [
              { at: '17 Dec 2026', actor: 'Admin', note: `Marked Unable to Complete: ${reason}` },
              ...(s.auditLog || []),
            ],
          };
        }
        return {
          ...s,
          followUpRequirement: `Quotation requested: ${reason}`,
          auditLog: [
            { at: '17 Dec 2026', actor: 'Admin', note: `Requested repair quotation: ${reason}` },
            ...(s.auditLog || []),
          ],
        };
      })
    );
    setConfirmState({ isOpen: false, actionType: null, service: null });
  };

  const handleExportCsv = () => {
    const headers = [
      'Service ID',
      'Booking ID',
      'Customer',
      'Property',
      'Technician',
      'Scheduled Date',
      'Start Time',
      'Completion Time',
      'Status',
    ];
    const rows = filteredServices.map((s) => [
      s.id,
      s.bookingId,
      `"${s.customerName}"`,
      `"${s.propertyName}"`,
      `"${s.technicianName}"`,
      s.scheduledDate,
      s.startTime,
      s.completionTime,
      s.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solar-care-service-jobs.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'id',
      header: 'Service ID',
      className: 'font-bold text-slate-800 whitespace-nowrap',
    },
    {
      key: 'bookingId',
      header: 'Booking ID',
      className: 'text-xs font-semibold text-slate-700 whitespace-nowrap',
    },
    {
      key: 'customerName',
      header: 'Customer',
      className: 'font-medium text-slate-800 whitespace-nowrap',
    },
    {
      key: 'propertyName',
      header: 'Property',
      render: (row) => (
        <div className="min-w-[175px]">
          <div className="text-xs font-medium text-slate-800">{row.propertyName}</div>
          <div className="text-[11px] text-slate-400">{row.panels} panels</div>
        </div>
      ),
    },
    {
      key: 'technicianName',
      header: 'Technician',
      className: 'text-xs font-medium text-slate-700 whitespace-nowrap',
    },
    {
      key: 'scheduledDate',
      header: 'Scheduled Date',
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'startTime',
      header: 'Start Time',
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'completionTime',
      header: 'Completion Time',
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
          menuWidthClass="min-w-[205px]"
          items={[
            {
              label: 'View Service',
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedServiceId(row.id),
            },
            {
              label: 'Create Follow-up Job',
              icon: FilePlus2,
              tone: 'info',
              onClick: () => handleCreateFollowUp(row),
            },
            {
              label: 'Request Quotation',
              icon: Receipt,
              tone: 'warning',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'quotation',
                  service: row
                }),
            },
            {
              label: 'Unable to Complete',
              icon: AlertTriangle,
              tone: 'warning',
              hidden: row.status === 'Completed' || row.status === 'Unable to Complete',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'unable',
                  service: row
                }),
            },
            {
              label: 'Escalate Service',
              icon: AlertOctagon,
              tone: 'danger',
              divider: true,
              hidden: row.status === 'Escalated' || row.status === 'Completed',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'escalate',
                  service: row
                }),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Service Management"
        subtitle="Track live cleaning job execution lifecycle from dispatch through site arrival and completion"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Switch between Bookings and Services"
              className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1 gap-1"
            >
              <Link
                to="/bookings"
                role="tab"
                aria-selected="false"
                className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors text-slate-600 hover:text-slate-900 hover:bg-white/80"
              >
                Bookings
              </Link>
              <Link
                to="/services"
                role="tab"
                aria-selected="true"
                className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors bg-[#00397F] text-white shadow-xs"
              >
                Services
              </Link>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#00397F]" />
              <span>Export Services</span>
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Tracked Services"
          value={stats.total}
          icon={Wrench}
        />
        <StatCard
          title="Active Field Jobs"
          value={stats.inField}
          icon={Clock}
        />
        <StatCard
          title="Completed Services"
          value={stats.completed}
          icon={CheckCircle2}
        />
        <StatCard
          title="Unable / Escalated"
          value={stats.attention}
          icon={AlertTriangle}
        />
      </div>

      <DataTable
        columns={columns}
        data={paginatedServices}
        minTableWidth="min-w-[1160px]"
        emptyMessage="No services match the current filters."
        onRowClick={(row) => setSelectedServiceId(row.id)}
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
                placeholder="Search by service ID, booking ID, customer, property or technician..."
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by lifecycle status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Lifecycle Statuses</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Accepted">Accepted</option>
                <option value="En Route">En Route</option>
                <option value="Arrived at Site">Arrived at Site</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Unable to Complete">Unable to Complete</option>
                <option value="Escalated">Escalated</option>
              </select>
            </div>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: filteredServices.length,
          itemLabel: 'services',
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedService && (
        <ViewService
          key={selectedService.id}
          service={selectedService}
          onClose={() => setSelectedServiceId(null)}
          onAdvanceStatus={handleAdvanceStatus}
          onEscalate={(s) =>
            setConfirmState({
              isOpen: true,
              actionType: 'escalate',
              service: s
            })
          }
          onCreateFollowUp={handleCreateFollowUp}
          onRequestQuotation={(s) =>
            setConfirmState({
              isOpen: true,
              actionType: 'quotation',
              service: s
            })
          }
        />
      )}

      {confirmState.isOpen && (
        <ConfirmModel
          isOpen={confirmState.isOpen}
          onClose={() => setConfirmState({
            isOpen: false,
            actionType: null,
            service: null
          })}
          onConfirm={handleConfirmAction}
          variant={confirmState.actionType === 'escalate' ? 'danger' : 'warning'}
          title={
            confirmState.actionType === 'escalate'
              ? 'Escalate Service Job'
              : confirmState.actionType === 'unable'
                ? 'Mark Unable to Complete'
                : 'Request Chargeable Quotation'
          }
          description={
            confirmState.service
              ? confirmState.actionType === 'escalate'
                ? `Escalate ${confirmState.service.id} (${confirmState.service.customerName}) for immediate supervisor intervention.`
                : confirmState.actionType === 'unable'
                  ? `Mark ${confirmState.service.id} (${confirmState.service.customerName}) as Unable to Complete and record reason for rebooking.`
                  : `Create a chargeable repair quotation request linked to ${confirmState.service.id}.`
              : ''
          }
          confirmLabel={
            confirmState.actionType === 'escalate'
              ? 'Escalate Service'
              : confirmState.actionType === 'unable'
                ? 'Mark Unable to Complete'
                : 'Request Quotation'
          }
          showReasonInput
          reasonRequired
          reasonLabel={
            confirmState.actionType === 'escalate'
              ? 'Escalation Reason'
              : confirmState.actionType === 'unable'
                ? 'Reason Unable to Complete'
                : 'Quotation Scope'
          }
          reasonPlaceholder={
            confirmState.actionType === 'escalate'
              ? 'e.g. Damaged junction box or roof hazard'
              : confirmState.actionType === 'unable'
                ? 'e.g. Terrace locked / customer unavailable'
                : 'e.g. Replace MC4 connectors and cracked conduit'
          }
        />
      )}
    </div>
  );
};

export default Services;