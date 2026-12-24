import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Eye,
  HelpCircle,
  Info,
  LifeBuoy,
  Mail,
  MessageSquareWarning,
  Phone,
  Plus,
  Search,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import Card from '../../../UI/Card';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import AddSupportTicket from './AddSupportTicket';
import ViewSupportTicket from './ViewSupportTicket';

const MODULE_GUIDES = [
  {
    key: 'admin-guide',
    title: 'Admin User Guide (Overview)',
    summary: 'Daily operations checklist for Admin & Operations Managers across Solar Care.',
    steps: [
      'Start the day on Dashboard to review Today’s Service Schedule, Pending Actions, and open complaints.',
      'Check Solar Installations for pending Customer App panel-count change requests requiring price approval.',
      'Confirm bookings in Booking Management, verify double-booking safety in Calendar & Scheduling, and monitor live completion in Service Management.',
    ],
  },
  {
    key: 'customer-guide',
    title: 'Customer Management Guide',
    summary: 'Managing Customer App profiles, manual onboarding & account deactivation.',
    steps: [
      'All Customer App OTP registrations appear automatically in Customer Management.',
      'Use Create Customer only when onboarding a walk-in or phone-assisted customer with a mandatory audit note.',
      'Keep detailed property edits in Property Management and technical panel/inverter updates in Solar Installations.',
    ],
  },
  {
    key: 'booking-guide',
    title: 'Booking Management Guide',
    summary: 'Managing individual monthly cleaning visits under active annual subscriptions.',
    steps: [
      'Each annual subscription grants 12 monthly cleaning visits; track individual visits in Booking Management.',
      'Filter by Reschedule Requested or Not Scheduled to confirm slots and assign technicians.',
      'Use Calendar & Scheduling for visual Day/Week/Month planning, blackout dates, and bulk monthly visit generation.',
    ],
  },
  {
    key: 'tech-guide',
    title: 'Technician Assignment Guide',
    summary: 'Assigning service zones, checking workload capacity & individual/bulk dispatch.',
    steps: [
      'Verify technician Availability (Available vs Busy) and daily job capacity (default 6/day) before assigning.',
      'Prefer Zone Match assignments so technicians stay within Adajan, Vesu, Piplod, Katargam, Varachha, or GIDC Sachin.',
      'Technicians only see customer/site details for their own assigned bookings.',
    ],
  },
  {
    key: 'payment-guide',
    title: 'Payment / Invoice Guide',
    summary: 'Recording offline subscription payments, reviewing invoices & rate protection.',
    steps: [
      'When creating a manual subscription, always record the offline NEFT/Cheque/Cash payment reference.',
      'Never alter rates on an already-paid subscription without logging an explicit contract adjustment.',
      'Review GST invoices and gateway reconciliations in the Finance modules (Payments & Invoices).',
    ],
  },
];

const FAQS = [
  {
    q: 'Where do Customer App complaints go vs Admin Support Tickets?',
    a: 'All complaints raised by solar customers in the Customer App are handled exclusively in Complaint Management. Help & Support tickets are strictly for Admin and Operations staff requesting technical help or reporting admin panel issues.',
  },
  {
    q: 'How do I approve a customer panel count increase (e.g. 15 → 18 panels)?',
    a: 'Open Management → Solar Installations, filter by Panel Change Pending, inspect the calculated monthly/annual price adjustment, and click Approve & Record Contract Adjustment.',
  },
  {
    q: 'How are original service report values preserved when a correction is made?',
    a: 'Whenever Admin requests a correction or applies an audited edit in Service Reports, the system stores a read-only snapshot of the technician’s original observations and notes in the Audit Trail.',
  },
  {
    q: 'Why is a manual subscription blocked without a payment reference?',
    a: 'Audit rules require an offline payment receipt/NEFT reference before activating manual contracts so Finance reconciliation remains traceable.',
  },
];

const INITIAL_TICKETS = [
  {
    id: 'ADM-SUP-101',
    subject: 'WhatsApp template sync delay on Renewal Reminders',
    description:
      'Two scheduled subscription renewal reminders (SUB-1042) showed queued for more than 10 minutes before WhatsApp provider webhook confirmation.',
    category: 'Notification Gateway',
    priority: 'Medium',
    submittedDate: '17 Dec 2026',
    status: 'In Progress',
    resolutionSummary: 'Platform team checking webhook retry queue with WhatsApp BSP.',
    history: [
      {
        sender: 'Operations Manager',
        role: 'Admin',
        at: '17 Dec · 09:40 AM',
        message: 'Reported delayed delivery callback on renewal reminders.',
      },
      {
        sender: 'L2 Platform Support',
        role: 'Support Team',
        at: '17 Dec · 10:15 AM',
        message: 'Investigating BSP webhook latency; retry workers scaled.',
      },
    ],
  },
  {
    id: 'ADM-SUP-100',
    subject: 'Need read-only export role for Finance Auditor',
    description:
      'Requesting guidance on setting up a staff role that can view Invoices and Payments without modifying Plan rates.',
    category: 'Access & Permissions',
    priority: 'Low',
    submittedDate: '14 Dec 2026',
    status: 'Resolved',
    resolutionSummary: 'Assigned Finance / Support role; Plans & Pricing write access remains restricted to Administrator.',
    history: [
      {
        sender: 'Admin',
        role: 'Admin',
        at: '14 Dec · 11:00 AM',
        message: 'How do we restrict plan rate editing for audit staff?',
      },
      {
        sender: 'Solar Care Support',
        role: 'Support Team',
        at: '14 Dec · 11:45 AM',
        message: 'Use the Finance / Support role profile which excludes Plans & Settings.',
      },
    ],
  },
  {
    id: 'ADM-SUP-099',
    subject: 'Bulk Schedule CSV date format clarification',
    description: 'Confirming whether DD-MM-YYYY or YYYY-MM-DD should be used in schedule exports.',
    category: 'How-To / Admin Training',
    priority: 'Low',
    submittedDate: '10 Dec 2026',
    status: 'Closed',
    resolutionSummary: 'Confirmed ISO YYYY-MM-DD format is standard across Calendar & Booking exports.',
    history: [
      {
        sender: 'Operations Manager',
        role: 'Admin',
        at: '10 Dec · 03:20 PM',
        message: 'Requested clarification on CSV export date format.',
      },
    ],
  },
];


const HelpSupport = () => {
  const [activeTab, setActiveTab] = useState('help-center');
  const [selectedGuideKey, setSelectedGuideKey] = useState(MODULE_GUIDES[0].key);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const selectedGuide = useMemo(
    () => MODULE_GUIDES.find((g) => g.key === selectedGuideKey) || MODULE_GUIDES[0],
    [selectedGuideKey]
  );

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) || null,
    [tickets, selectedTicketId]
  );

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      if (q) {
        const matches =
          t.id.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      return true;
    });
  }, [tickets, searchQuery, statusFilter]);

  const paginatedTickets = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTickets.slice(start, start + pageSize);
  }, [filteredTickets, currentPage, pageSize]);

  const stats = useMemo(() => {
    const open = tickets.filter((t) => t.status === 'Open').length;
    const inProgress = tickets.filter((t) => t.status === 'In Progress').length;
    const resolved = tickets.filter(
      (t) => t.status === 'Resolved' || t.status === 'Closed'
    ).length;
    return { open, inProgress, resolved, guides: MODULE_GUIDES.length };
  }, [tickets]);

  const handleCreateTicket = (payload) => {
    const newTicket = {
      id: `ADM-SUP-${102 + tickets.length}`,
      subject: payload.subject,
      description: payload.description,
      category: payload.category,
      priority: payload.priority,
      submittedDate: '17 Dec 2026',
      status: 'Open',
      resolutionSummary: '',
      history: [
        {
          sender: 'Admin',
          role: 'Admin',
          at: '17 Dec · Just now',
          message: payload.description,
        },
      ],
    };
    setTickets((prev) => [newTicket, ...prev]);
    setActiveTab('tickets');
    setCurrentPage(1);
  };

  const handleReplyTicket = (ticketId, text) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
            ...t,
            history: [
              ...t.history,
              { sender: 'Admin', role: 'Admin', at: '17 Dec · Now', message: text },
            ],
          }
          : t
      )
    );
  };

  const handleResolveTicket = (ticketId) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
            ...t,
            status: 'Resolved',
            resolutionSummary: 'Marked resolved by Admin after platform support confirmation.',
            history: [
              ...t.history,
              {
                sender: 'Admin',
                role: 'Admin',
                at: '17 Dec · Now',
                message: 'Ticket marked as Resolved.',
              },
            ],
          }
          : t
      )
    );
  };

  const columns = [
    {
      key: 'id',
      header: 'Ticket ID',
      className: 'font-bold text-slate-800 whitespace-nowrap',
    },
    {
      key: 'subject',
      header: 'Subject & Description',
      render: (row) => (
        <div className="min-w-[220px] max-w-[340px]">
          <div className="font-semibold text-slate-800 truncate">{row.subject}</div>
          <div className="text-[11px] text-slate-500 truncate">{row.description}</div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      className: 'text-xs font-medium text-slate-700 whitespace-nowrap',
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row) => <StatusBadge status={row.priority} />,
    },
    {
      key: 'submittedDate',
      header: 'Submitted Date',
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
          items={[
            {
              label: 'View & Reply',
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedTicketId(row.id),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        icon={LifeBuoy}
        title="Help & Support"
        subtitle="Admin user guides, module workflows & internal technical support desk for Solar Care staff"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/complaints"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 transition-colors"
            >
              <MessageSquareWarning className="w-4 h-4 text-[#00397F]" />
              <span>Customer Complaints</span>
            </Link>
            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Support Ticket</span>
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Open Support Tickets"
          value={stats.open}
          subtitle="Awaiting platform support"
          icon={LifeBuoy}
          color="sky"
          sparkline={[1, 0, 1, 1, 0, 1, 0]}
        />
        <StatCard
          title="In Progress"
          value={stats.inProgress}
          subtitle="Under investigation"
          icon={Clock}
          color="amber"
          sparkline={[1, 2, 1, 1, 2, 1, 1]}
        />
        <StatCard
          title="Resolved Tickets"
          value={stats.resolved}
          subtitle="Closed with resolution"
          icon={CheckCircle2}
          color="emerald"
          sparkline={[1, 1, 2, 2, 2, 2, 2]}
        />
        <StatCard
          title="Module Guides"
          value={stats.guides}
          subtitle="Admin & Ops SOPs"
          icon={BookOpen}
          color="violet"
          sparkline={[5, 5, 5, 5, 5, 5, 5]}
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 p-2 flex flex-wrap items-center gap-1.5">
        {[
          { key: 'help-center', label: 'Help Center & Guides' },
          { key: 'tickets', label: `Admin Support Tickets (${tickets.length})` },
          { key: 'contact', label: 'Contact Support' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-[13px] font-semibold cursor-pointer ${activeTab === tab.key
              ? 'bg-[#00397F] text-white'
              : 'text-slate-600 hover:bg-slate-100'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'help-center' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <Card
              icon={BookOpen}
              title="Admin User & Module Guides"
              subtitle="Step-by-step instructions for day-to-day Solar Care admin workflows"
            >
              <div className="flex flex-wrap gap-1.5 mb-4">
                {MODULE_GUIDES.map((g) => (
                  <button
                    key={g.key}
                    type="button"
                    onClick={() => setSelectedGuideKey(g.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${selectedGuideKey === g.key
                      ? 'bg-[#00397F] text-white border-[#00397F]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                  >
                    {g.title.replace(' Guide', '')}
                  </button>
                ))}
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{selectedGuide.title}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{selectedGuide.summary}</p>
                </div>
                <ol className="space-y-2 text-xs text-slate-700">
                  {selectedGuide.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 bg-white rounded-lg p-2.5 border border-slate-200/60">
                      <span className="w-5 h-5 rounded-full bg-blue-100 text-[#00397F] font-bold flex items-center justify-center shrink-0 text-[11px]">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-5">
            <Card
              icon={HelpCircle}
              title="Frequently Asked Questions"
              subtitle="Quick answers for Admin & Operations Staff"
            >
              <div className="space-y-2">
                {FAQS.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={faq.q}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/50 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                        className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-left text-xs font-bold text-slate-800 hover:bg-slate-100/70 cursor-pointer"
                      >
                        <span>{faq.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-3.5 pb-3 pt-1 text-xs text-slate-600 leading-relaxed bg-white border-t border-slate-100">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'tickets' && (
        <DataTable
          columns={columns}
          data={paginatedTickets}
          minTableWidth="min-w-[960px]"
          emptyMessage="No admin support tickets match your filters."
          onRowClick={(row) => setSelectedTicketId(row.id)}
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
                  placeholder="Search by ticket ID, subject, description or category..."
                  className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
                />
              </div>

              <select
                aria-label="Filter support ticket status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Ticket Status</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          }
          pagination={{
            currentPage,
            pageSize,
            totalItems: filteredTickets.length,
            itemLabel: 'tickets',
            onPageChange: setCurrentPage,
            onPageSizeChange: (nextSize) => {
              setPageSize(nextSize);
              setCurrentPage(1);
            },
          }}
        />
      )}

      {activeTab === 'contact' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card
            icon={LifeBuoy}
            title="Solar Care Platform Support Desk"
            subtitle="Dedicated technical assistance for Admin Panel & Operations Staff"
          >
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
                <Mail className="w-4 h-4 text-[#00397F] shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block">Support Email</span>
                  <span className="font-bold text-slate-900 text-sm">
                    support-ops@solarcare.in
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
                <Phone className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block">Support Phone</span>
                  <span className="font-bold text-slate-900 text-sm">+91 261 224 8800</span>
                  <span className="text-slate-500 block mt-0.5">
                    Mon – Sat · 08:30 AM to 07:00 PM IST
                  </span>
                </div>
              </div>
            </div>
          </Card>

          <Card
            icon={Info}
            title="Scope Separation Notice"
            subtitle="Keeping Customer Complaints and Admin Technical Tickets separate"
          >
            <div className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
              <p>
                Use <strong>Help &amp; Support</strong> only for Admin Panel bugs, user access
                requests, payment sync checks, or workflow guidance.
              </p>
              <p>
                Customer cleaning quality issues, missed visits, and damage concerns from the
                Customer App remain exclusively in <strong>Complaint Management</strong>.
              </p>
            </div>
          </Card>
        </div>
      )}

      {selectedTicket && (
        <ViewSupportTicket
          key={selectedTicket.id}
          ticket={selectedTicket}
          onClose={() => setSelectedTicketId(null)}
          onReply={handleReplyTicket}
          onResolve={handleResolveTicket}
        />
      )}

      {isAddOpen && (
        <AddSupportTicket
          isOpen={isAddOpen}
          onClose={() => setIsAddOpen(false)}
          onSave={handleCreateTicket}
        />
      )}
    </div>
  );
};

export default HelpSupport;