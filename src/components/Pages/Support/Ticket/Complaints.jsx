import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  Eye,
  Inbox,
  MessageSquareWarning,
  RotateCcw,
  Search,
  Wrench,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import ManageComplaint from './ManageComplaint';
import ViewComplaint from './ViewComplaint';

const INITIAL_COMPLAINTS = [
  {
    id: 'CMP-891',
    customerId: 'CUST-004',
    customerName: 'Neha Mehta',
    customerMobile: '+91 90123 45678',
    preferredContactTime: '09:00 AM – 11:00 AM',
    propertyName: 'Sunview Bungalows 4B',
    installationId: 'INST-121',
    relatedBooking: 'BK-2035',
    relatedService: 'SRV-292',
    subscriptionId: 'SUB-1051',
    category: 'Missed Visit',
    submittedAt: '17 Dec 2026',
    ageLabel: '3h ago',
    priority: 'High',
    assignedStaff: 'Karan Patel (Tech)',
    status: 'Technician Visit Required',
    description:
      'Technician marked unable to access terrace at 8:35 AM, but our security guard had the spare key. Please re-send technician today.',
    resolutionNotes: '',
    attachments: [{ name: 'gate-cctv-timestamp.jpg', kind: 'photo' }],
    timeline: [
      { status: 'Submitted', at: '17 Dec · 09:10 AM', note: 'Submitted via Customer Mobile App' },
      { status: 'Acknowledged', at: '17 Dec · 09:25 AM', note: 'Auto-acknowledged & escalated (High Priority)' },
      { status: 'Technician Visit Required', at: '17 Dec · 10:00 AM', note: 'Reassigned to Karan Patel for same-day slot' },
    ],
    conversation: [
      { sender: 'Neha Mehta', senderRole: 'Customer', kind: 'customer', at: '09:10 AM', text: 'Please arrange a re-visit today after 4 PM.' },
      { sender: 'Support Lead', senderRole: 'Staff', kind: 'internal', at: '09:30 AM', text: 'Verified guard log; coordinating with Karan Patel for 5 PM.' },
      { sender: 'Operations Manager', senderRole: 'Admin', kind: 'response', at: '10:00 AM', text: 'We have scheduled a priority visit today between 5:00 PM and 6:00 PM.' },
    ],
  },
  {
    id: 'CMP-890',
    customerId: 'CUST-008',
    customerName: 'Apex Textile Mills',
    customerMobile: '+91 97777 67676',
    preferredContactTime: '11:00 AM – 04:00 PM',
    propertyName: 'GIDC Plot 44, Unit B',
    installationId: 'INST-148',
    relatedBooking: 'BK-2031',
    relatedService: 'SRV-298',
    subscriptionId: 'SUB-1064',
    category: 'Cleaning Quality',
    submittedAt: '16 Dec 2026',
    ageLabel: '1d ago',
    priority: 'Medium',
    assignedStaff: 'Operations Manager',
    status: 'Under Review',
    description:
      'Lower edge of West Shed rows 3 and 4 still had hard-water residue streaks after drying.',
    resolutionNotes: '',
    attachments: [
      { name: 'west-shed-row3.jpg', kind: 'photo' },
      { name: 'walkthrough-clip.mp4', kind: 'video' },
    ],
    timeline: [
      { status: 'Submitted', at: '16 Dec · 04:15 PM', note: 'Submitted with 1 photo & 1 video' },
      { status: 'Under Review', at: '16 Dec · 05:00 PM', note: 'Reviewing against service report SRV-298' },
    ],
    conversation: [
      { sender: 'Vikash Singh', senderRole: 'Customer', kind: 'customer', at: '16 Dec · 04:15 PM', text: 'Sharing video of water marks on lower edges.' },
    ],
  },
  {
    id: 'CMP-889',
    customerId: 'CUST-002',
    customerName: 'Ramesh Patel',
    customerMobile: '+91 98245 67890',
    preferredContactTime: 'Anytime',
    propertyName: 'Surya Row House 7',
    installationId: 'INST-109',
    relatedBooking: 'BK-2032',
    relatedService: 'SRV-295',
    subscriptionId: 'SUB-1008',
    category: 'Panel Damage Concern',
    submittedAt: '15 Dec 2026',
    ageLabel: '2d ago',
    priority: 'High',
    assignedStaff: 'Mahesh Joshi (Tech)',
    status: 'Submitted',
    description:
      'Technician flagged a hairline crack on panel #7; customer wants confirmation whether it existed prior to cleaning.',
    resolutionNotes: '',
    attachments: [{ name: 'panel-7-crack.jpg', kind: 'photo' }],
    timeline: [
      { status: 'Submitted', at: '15 Dec · 12:30 PM', note: 'Customer requested pre-wash photo verification' },
    ],
    conversation: [
      { sender: 'Ramesh Patel', senderRole: 'Customer', kind: 'customer', at: '15 Dec · 12:30 PM', text: 'Please share the timestamped before-cleaning photo of Panel #7.' },
    ],
  },
  {
    id: 'CMP-888',
    customerId: 'CUST-003',
    customerName: 'Dhaval Patel',
    customerMobile: '+91 99099 88777',
    preferredContactTime: '02:00 PM – 05:00 PM',
    propertyName: 'Patel Precision Plant 1',
    relatedBooking: 'BK-2024',
    subscriptionId: 'SUB-1042',
    category: 'Billing/Payment',
    submittedAt: '14 Dec 2026',
    ageLabel: '3d ago',
    priority: 'Low',
    assignedStaff: 'Support Lead (Ankit)',
    status: 'Resolved',
    description:
      'Requested updated GST invoice copy for annual industrial renewal payment TXN-87119.',
    resolutionNotes: 'Generated and emailed revised GST tax invoice INV-2026-1042; customer confirmed receipt.',
    attachments: [],
    timeline: [
      { status: 'Submitted', at: '14 Dec · 10:00 AM', note: 'Ticket opened' },
      { status: 'Resolved', at: '14 Dec · 03:45 PM', note: 'Revised invoice sent & confirmed' },
    ],
    conversation: [
      { sender: 'Support Lead', senderRole: 'Admin', kind: 'response', at: '14 Dec · 03:45 PM', text: 'Revised GST invoice uploaded to your Payments tab.' },
    ],
  },
  {
    id: 'CMP-886',
    customerId: 'CUST-005',
    customerName: 'Sanjay Kumar',
    customerMobile: '+91 90909 90909',
    preferredContactTime: 'Morning',
    propertyName: 'Shantiniketan Apt Terrace',
    relatedBooking: 'BK-2019',
    subscriptionId: 'SUB-1055',
    category: 'Scheduling',
    submittedAt: '12 Dec 2026',
    ageLabel: '5d ago',
    priority: 'Medium',
    assignedStaff: 'Operations Manager',
    status: 'Reopened',
    description:
      'December slot was moved by mistake when customer only wanted to verify weekend slot.',
    resolutionNotes: 'Original Month 10 slot restored; customer reopened to confirm SMS reminder.',
    attachments: [],
    timeline: [
      { status: 'Submitted', at: '12 Dec · 11:00 AM', note: 'Slot inquiry' },
      { status: 'Resolved', at: '12 Dec · 02:00 PM', note: 'Slot restored' },
      { status: 'Reopened', at: '16 Dec · 09:00 AM', note: 'Customer reopened requesting WhatsApp confirmation' },
    ],
    conversation: [
      { sender: 'Sanjay Kumar', senderRole: 'Customer', kind: 'customer', at: '16 Dec · 09:00 AM', text: 'Reopening to confirm the updated time on WhatsApp.' },
    ],
  },
];

const Complaints = () => {
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [staffFilter, setStaffFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedComplaintId, setSelectedComplaintId] = useState(null);
  const [manageTarget, setManageTarget] = useState(null);
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    actionType: null,
    complaint: null,
  });

  const selectedComplaint = useMemo(
    () => complaints.find((c) => c.id === selectedComplaintId) || null,
    [complaints, selectedComplaintId]
  );

  const staffOptions = useMemo(
    () => ['All', ...Array.from(new Set(complaints.map((c) => c.assignedStaff)))],
    [complaints]
  );

  const filteredComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return complaints.filter((c) => {
      if (q) {
        const matches =
          c.id.toLowerCase().includes(q) ||
          c.customerName.toLowerCase().includes(q) ||
          c.relatedBooking.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (priorityFilter !== 'All' && c.priority !== priorityFilter) return false;
      if (staffFilter !== 'All' && c.assignedStaff !== staffFilter) return false;
      return true;
    });
  }, [complaints, searchQuery, statusFilter, categoryFilter, priorityFilter, staffFilter]);

  const paginatedComplaints = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredComplaints.slice(start, start + pageSize);
  }, [filteredComplaints, currentPage, pageSize]);

  const stats = useMemo(() => {
    const total = complaints.length;
    const submitted = complaints.filter((c) => c.status === 'Submitted').length;
    const underReview = complaints.filter((c) => c.status === 'Under Review').length;
    const techVisit = complaints.filter((c) => c.status === 'Technician Visit Required').length;
    const resolved = complaints.filter((c) => c.status === 'Resolved').length;
    const reopened = complaints.filter((c) => c.status === 'Reopened').length;
    return { total, submitted, underReview, techVisit, resolved, reopened };
  }, [complaints]);

  const handleSaveTicketUpdate = (ticketId, payload) => {
    const nowLabel = '17 Dec · Now';
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== ticketId) return c;
        const newConvo = [...c.conversation];
        if (payload.internalNote) {
          newConvo.push({
            sender: 'Admin',
            senderRole: 'Staff',
            kind: 'internal',
            at: nowLabel,
            text: payload.internalNote,
          });
        }
        if (payload.adminResponse) {
          newConvo.push({
            sender: 'Admin',
            senderRole: 'Admin',
            kind: 'response',
            at: nowLabel,
            text: payload.adminResponse,
          });
        }

        const statusChanged = c.status !== payload.status;
        const newTimeline = statusChanged
          ? [
            ...c.timeline,
            {
              status: payload.status,
              at: nowLabel,
              note: `Assigned: ${payload.assignedStaff} · Priority: ${payload.priority}`,
            },
          ]
          : c.timeline;

        return {
          ...c,
          assignedStaff: payload.assignedStaff,
          priority: payload.priority,
          status: payload.status,
          resolutionNotes: payload.resolutionNotes || c.resolutionNotes,
          timeline: newTimeline,
          conversation: newConvo,
        };
      })
    );
  };

  const handlePostMessage = (ticketId, msg) => {
    const nowLabel = '17 Dec · Now';
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === ticketId
          ? {
            ...c,
            conversation: [
              ...c.conversation,
              {
                sender: 'Admin',
                senderRole: msg.kind === 'internal' ? 'Staff' : 'Admin',
                kind: msg.kind,
                at: nowLabel,
                text: msg.text,
              },
            ],
          }
          : c
      )
    );
  };

  const handleConfirmAction = (reason) => {
    const { actionType, complaint } = confirmState;
    if (!complaint) return;

    const statusMap = {
      acknowledge: 'Acknowledged',
      resolve: 'Resolved',
      reopen: 'Reopened',
      escalate: 'Under Review',
    };
    const nextStatus = statusMap[actionType] || complaint.status;
    const nowLabel = '17 Dec · Now';

    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaint.id
          ? {
            ...c,
            priority: actionType === 'escalate' ? 'High' : c.priority,
            status: nextStatus,
            resolutionNotes:
              actionType === 'resolve' && reason ? reason : c.resolutionNotes,
            timeline: [
              ...c.timeline,
              {
                status: actionType === 'escalate' ? 'Escalated (High Priority)' : nextStatus,
                at: nowLabel,
                note: reason || `Status updated to ${nextStatus}`,
              },
            ],
            conversation: reason
              ? [
                ...c.conversation,
                {
                  sender: 'Admin',
                  senderRole: actionType === 'escalate' ? 'Staff' : 'Admin',
                  kind: actionType === 'escalate' ? 'internal' : 'response',
                  at: nowLabel,
                  text: `${actionType === 'escalate' ? 'Escalated' : nextStatus}: ${reason}`,
                },
              ]
              : c.conversation,
          }
          : c
      )
    );
    setConfirmState({
      isOpen: false,
      actionType: null,
      complaint: null
    });
  };

  const columns = [
    {
      key: 'id',
      header: 'Ticket ID',
      className: 'font-bold text-slate-800 whitespace-nowrap',
    },
    {
      key: 'customerName',
      header: 'Customer Name',
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="font-medium text-slate-800">{row.customerName}</div>
          <div className="text-[11px] text-slate-400">{row.ageLabel}</div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      className: 'text-xs font-medium text-slate-700 whitespace-nowrap',
    },
    {
      key: 'propertyName',
      header: 'Property',
      render: (row) => (
        <span className="text-xs font-medium text-slate-700 whitespace-nowrap">
          {row.propertyName}
        </span>
      ),
    },
    {
      key: 'relatedService',
      header: 'Service ID',
      render: (row) => (
        <span className="text-xs font-semibold text-slate-600 whitespace-nowrap">
          {row.relatedService || row.relatedBooking}
        </span>
      ),
    },
    {
      key: 'submittedAt',
      header: 'Submitted Date',
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row) => <StatusBadge status={row.priority} />,
    },
    {
      key: 'assignedStaff',
      header: 'Assigned Staff',
      className: 'text-xs font-medium text-slate-700 whitespace-nowrap',
    },
    {
      key: 'status',
      header: 'Complaint Status',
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
              label: 'View Complaint',
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedComplaintId(row.id),
            },
            {
              label: 'Assign / Update Status',
              icon: Edit3,
              tone: 'info',
              onClick: () => setManageTarget(row),
            },
            {
              label: 'Resolve Complaint',
              icon: CheckCircle2,
              tone: 'success',
              divider: true,
              hidden: row.status === 'Resolved' || row.status === 'Rejected',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'resolve',
                  complaint: row
                }),
            },
            {
              label: 'Reopen Complaint',
              icon: RotateCcw,
              tone: 'warning',
              divider: true,
              hidden: row.status !== 'Resolved',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'reopen',
                  complaint: row
                }),
            },
          ]}
        />
      ),
    },
  ];

  const confirmTitleMap = {
    acknowledge: 'Acknowledge Complaint',
    resolve: 'Resolve Complaint',
    reopen: 'Reopen Complaint',
    escalate: 'Escalate Complaint',
  };

  const handleExportCsv = () => {
    const headers = ['Ticket ID', 'Customer', 'Category', 'Property', 'Priority', 'Assigned Staff', 'Status', 'Submitted'];
    const rows = filteredComplaints.map((c) => [
      c.id,
      `"${c.customerName}"`,
      `"${c.category}"`,
      `"${c.propertyName}"`,
      c.priority,
      `"${c.assignedStaff}"`,
      c.status,
      c.submittedAt,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solar-care-complaints.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Complaint Management"
        subtitle="Review, assign, escalate & resolve customer complaints across bookings and services"
        actions={
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#00397F]" />
            <span>Export CSV</span>
          </button>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        <StatCard
          variant="compact"
          title="Total Complaints"
          value={stats.total}
          subtitle="All tickets"
          icon={Inbox}
          color="emerald"
        />
        <StatCard
          variant="compact"
          title="Submitted"
          value={stats.submitted}
          subtitle="Needs acknowledgement"
          icon={MessageSquareWarning}
          color="sky"
        />
        <StatCard
          variant="compact"
          title="Under Review"
          value={stats.underReview}
          subtitle="Staff investigating"
          icon={Clock}
          color="amber"
        />
        <StatCard
          variant="compact"
          title="Technician Visit Req."
          value={stats.techVisit}
          subtitle="Revisit scheduled"
          icon={Wrench}
          color="amber"
        />
        <StatCard
          variant="compact"
          title="Resolved"
          value={stats.resolved}
          subtitle="Closed with notes"
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          variant="compact"
          title="Reopened"
          value={stats.reopened}
          subtitle="Follow-up active"
          icon={RotateCcw}
          color="violet"
        />
      </div>

      <DataTable
        columns={columns}
        data={paginatedComplaints}
        minTableWidth="min-w-[1100px]"
        emptyMessage="No complaints match your search or filters."
        onRowClick={(row) => setSelectedComplaintId(row.id)}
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
                placeholder="Search by ticket ID, customer name, booking or description..."
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:flex lg:flex-wrap items-center gap-2">
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Categories</option>
                <option value="Cleaning Quality">Cleaning Quality</option>
                <option value="Missed Visit">Missed Visit</option>
                <option value="Technician Conduct">Technician Conduct</option>
                <option value="Panel Damage Concern">Panel Damage Concern</option>
                <option value="Inverter/System Concern">Inverter/System Concern</option>
                <option value="Billing/Payment">Billing/Payment</option>
                <option value="Scheduling">Scheduling</option>
                <option value="Other">Other</option>
              </select>

              <select
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={(e) => {
                  setPriorityFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

              <select
                aria-label="Filter by assigned staff"
                value={staffFilter}
                onChange={(e) => {
                  setStaffFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                {staffOptions.map((st) => (
                  <option key={st} value={st}>
                    {st === 'All' ? 'All Staff' : st}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Submitted">Submitted</option>
                <option value="Acknowledged">Acknowledged</option>
                <option value="Under Review">Under Review</option>
                <option value="Technician Visit Required">Technician Visit Required</option>
                <option value="Resolved">Resolved</option>
                <option value="Rejected">Rejected</option>
                <option value="Reopened">Reopened</option>
              </select>
            </div>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: filteredComplaints.length,
          itemLabel: 'tickets',
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedComplaint && (
        <ViewComplaint
          key={selectedComplaint.id}
          complaint={selectedComplaint}
          onClose={() => setSelectedComplaintId(null)}
          onEdit={(c) => setManageTarget(c)}
          onQuickAction={(actionType, c) =>
            setConfirmState({
              isOpen: true,
              actionType,
              complaint: c
            })
          }
          onPostMessage={handlePostMessage}
        />
      )}

      {manageTarget && (
        <ManageComplaint
          key={manageTarget.id}
          isOpen={Boolean(manageTarget)}
          complaint={manageTarget}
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
              complaint: null
            })
          }
          onConfirm={handleConfirmAction}
          variant={
            confirmState.actionType === 'resolve'
              ? 'success'
              : confirmState.actionType === 'reopen'
                ? 'warning'
                : 'primary'
          }
          title={confirmTitleMap[confirmState.actionType] || 'Update Complaint'}
          description={
            confirmState.complaint
              ? `${confirmTitleMap[confirmState.actionType]} ${confirmState.complaint.id} (${confirmState.complaint.customerName}).`
              : ''
          }
          confirmLabel={confirmTitleMap[confirmState.actionType] || 'Confirm'}
          showReasonInput
          reasonRequired={confirmState.actionType === 'resolve' || confirmState.actionType === 'reopen'}
          reasonLabel={
            confirmState.actionType === 'resolve' ? 'Resolution Notes' : 'Status Note'
          }
          reasonPlaceholder="Enter resolution or status update details..."
        />
      )}
    </div>
  );
};

export default Complaints;