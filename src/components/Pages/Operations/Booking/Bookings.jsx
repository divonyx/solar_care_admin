import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ban,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  Eye,
  History,
  Plus,
  Search,
  UserCog,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import AddBooking from './AddBooking';
import ViewBooking from './ViewBooking';

const BOOKING_STATUSES = [
  'Not Scheduled',
  'Scheduled',
  'Reschedule Requested',
  'Confirmed',
  'Assigned',
  'In Progress',
  'Completed',
  'Missed',
  'Cancelled',
  'On Hold',
];

const INITIAL_BOOKINGS = [
  {
    id: 'BK-2041',
    customerId: 'CUST-001',
    customerName: 'Priya Sharma',
    customerMobile: '+91 98765 43210',
    siteName: 'Green Villa Bungalow #12',
    propertyAddress: '12 Green Villa Society, Adajan, Surat',
    zone: 'Adajan',
    installationId: 'INST-104',
    category: 'Residential',
    panels: 20,
    capacityKw: '10.8 kW',
    subscriptionId: 'SUB-1001',
    planName: 'Annual Residential Care',
    monthIndex: 10,
    requestedDate: '2026-12-17',
    confirmedDate: '2026-12-17',
    bookingDate: '2026-12-17',
    slot: '09:30 AM',
    technician: 'Karan Patel',
    status: 'Completed',
    notes: 'Month 10 service visit completed.',
    auditLog: [
      { at: '17 Dec 2026', actor: 'Karan Patel', note: 'Completed cleaning service.' },
      { at: '15 Dec 2026', actor: 'Admin', note: 'Confirmed Month 10 booking.' },
    ],
  },
  {
    id: 'BK-2042',
    customerId: 'CUST-008',
    customerName: 'Apex Textile Mills',
    customerMobile: '+91 97777 67676',
    siteName: 'Apex Textile Plot 44, Unit B',
    propertyAddress: 'Plot 44, Sachin GIDC, Surat',
    zone: 'GIDC Sachin',
    installationId: 'INST-148',
    category: 'Industrial',
    panels: 185,
    capacityKw: '100.0 kW',
    subscriptionId: 'SUB-1064',
    planName: 'Annual Industrial Care',
    monthIndex: 9,
    requestedDate: '2026-12-17',
    confirmedDate: '2026-12-17',
    bookingDate: '2026-12-17',
    slot: '10:30 AM',
    technician: 'Rohan Desai',
    status: 'In Progress',
    notes: 'Report at Main Gate #2.',
    auditLog: [{ at: '17 Dec 2026', actor: 'Rohan Desai', note: 'Started site visit.' }],
  },
  {
    id: 'BK-2043',
    customerId: 'CUST-003',
    customerName: 'Dhaval Patel',
    customerMobile: '+91 99099 88777',
    siteName: 'Patel Precision Plant 1',
    propertyAddress: 'Plot 18, GIDC Makarpura, Vadodara',
    zone: 'Makarpura',
    installationId: 'INST-115',
    category: 'Industrial',
    panels: 120,
    capacityKw: '65.0 kW',
    subscriptionId: 'SUB-1042',
    planName: 'Annual Industrial Care',
    monthIndex: 12,
    requestedDate: '2026-12-18',
    confirmedDate: '2026-12-18',
    bookingDate: '2026-12-18',
    slot: '11:30 AM',
    technician: 'Mahesh Joshi',
    status: 'Assigned',
    notes: 'Final Month 12 visit of annual cycle.',
    auditLog: [],
  },
  {
    id: 'BK-2044',
    customerId: 'CUST-004',
    customerName: 'Neha Mehta',
    customerMobile: '+91 90123 45678',
    siteName: 'Sunview Bungalows 4B',
    propertyAddress: '4B Sunview Enclave, Satellite, Ahmedabad',
    zone: 'Satellite',
    installationId: 'INST-121',
    category: 'Residential',
    panels: 12,
    capacityKw: '6.0 kW',
    subscriptionId: 'SUB-1051',
    planName: 'Annual Residential Care',
    monthIndex: 1,
    requestedDate: '2026-12-17',
    confirmedDate: '',
    bookingDate: '2026-12-17',
    slot: '08:30 AM',
    technician: 'Unassigned',
    status: 'Scheduled',
    notes: 'Awaiting booking confirmation & technician assignment.',
    auditLog: [],
  },
  {
    id: 'BK-2045',
    customerId: 'CUST-005',
    customerName: 'Sanjay Kumar',
    customerMobile: '+91 90909 90909',
    siteName: 'Shantiniketan Apt Terrace',
    propertyAddress: 'Flat 602, Shantiniketan, Piplod, Surat',
    zone: 'Piplod',
    installationId: 'INST-124',
    category: 'Residential',
    panels: 10,
    capacityKw: '5.4 kW',
    subscriptionId: 'SUB-1055',
    planName: 'Annual Residential Care',
    monthIndex: 10,
    requestedDate: '2026-12-19',
    confirmedDate: '2026-12-18',
    bookingDate: '2026-12-19',
    slot: '02:00 PM',
    technician: 'Karan Patel',
    status: 'Confirmed',
    notes: 'Confirmed by customer via app.',
    auditLog: [],
  },
  {
    id: 'BK-2046',
    customerId: 'CUST-009',
    customerName: 'Rahul Patel',
    customerMobile: '+91 98250 11223',
    siteName: 'Property 01 – Home',
    propertyAddress: '14 Shantiniketan Bungalows, Adajan, Surat',
    zone: 'Adajan',
    installationId: 'INST-101',
    category: 'Residential',
    panels: 15,
    capacityKw: '8.1 kW',
    subscriptionId: 'SUB-1012',
    planName: 'Annual Residential Care',
    monthIndex: 8,
    requestedDate: '2026-12-20',
    confirmedDate: '2026-12-18',
    bookingDate: '2026-12-20',
    slot: '09:30 AM',
    technician: 'Karan Patel',
    status: 'Reschedule Requested',
    notes: 'Customer requested Saturday morning slot via Customer App.',
    auditLog: [
      { at: '16 Dec 2026', actor: 'Customer App', note: 'Requested reschedule to 20 Dec 09:30 AM.' },
    ],
  },
  {
    id: 'BK-2047',
    customerId: 'CUST-002',
    customerName: 'Ramesh Patel',
    customerMobile: '+91 98245 67890',
    siteName: 'Surya Row House 7',
    propertyAddress: '7 Surya Residency, Vesu, Surat',
    zone: 'Vesu',
    installationId: 'INST-109',
    category: 'Residential',
    panels: 15,
    capacityKw: '8.0 kW',
    subscriptionId: 'SUB-1008',
    planName: 'Annual Residential Care',
    monthIndex: 11,
    requestedDate: '2026-12-14',
    confirmedDate: '2026-12-14',
    bookingDate: '2026-12-14',
    slot: '11:30 AM',
    technician: 'Suresh Parmar',
    status: 'Missed',
    notes: 'Gate locked during visit window; needs rebooking.',
    auditLog: [],
  },
  {
    id: 'BK-2048',
    customerId: 'CUST-009',
    customerName: 'Rahul Patel',
    customerMobile: '+91 98250 11223',
    siteName: 'Property 02 – Factory',
    propertyAddress: 'Plot 28, Sachin GIDC, Surat',
    zone: 'GIDC Sachin',
    installationId: 'INST-103',
    category: 'Industrial',
    panels: 60,
    capacityKw: '32.0 kW',
    subscriptionId: 'SUB-1019',
    planName: 'Annual Industrial Care',
    monthIndex: 11,
    requestedDate: '2026-12-24',
    confirmedDate: '',
    bookingDate: '2026-12-24',
    slot: '10:30 AM',
    technician: 'Unassigned',
    status: 'Not Scheduled',
    notes: 'Monthly entitlement Month 11 available for scheduling.',
    auditLog: [],
  },
];


const Bookings = () => {
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [techFilter, setTechFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [viewState, setViewState] = useState({
    bookingId: null,
    initialTab: 'details'
  });
  const [formModalState, setFormModalState] = useState({
    isOpen: false,
    booking: null
  });
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    actionType: null,
    booking: null,
  });

  const selectedBooking = useMemo(
    () => bookings.find((b) => b.id === viewState.bookingId) || null,
    [bookings, viewState.bookingId]
  );

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (q) {
        const matches =
          b.id.toLowerCase().includes(q) ||
          b.customerName.toLowerCase().includes(q) ||
          b.siteName.toLowerCase().includes(q) ||
          b.subscriptionId.toLowerCase().includes(q) ||
          b.technician.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (techFilter !== 'All' && b.technician !== techFilter) return false;
      return true;
    });
  }, [bookings, searchQuery, statusFilter, techFilter]);

  const paginatedBookings = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredBookings.slice(start, start + pageSize);
  }, [filteredBookings, currentPage, pageSize]);

  const stats = useMemo(() => {
    const total = bookings.length;
    const confirmedAssigned = bookings.filter((b) =>
      ['Confirmed', 'Assigned', 'In Progress'].includes(b.status)
    ).length;
    const reschedules = bookings.filter(
      (b) => b.status === 'Reschedule Requested' || b.status === 'Not Scheduled'
    ).length;
    const completed = bookings.filter((b) => b.status === 'Completed').length;
    return { total, confirmedAssigned, reschedules, completed };
  }, [bookings]);

  const handleSaveBooking = (payload, editingId) => {
    const today = '17 Dec 2026';

    if (editingId) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === editingId
            ? {
              ...b,
              ...payload,
              auditLog: [
                {
                  at: today,
                  actor: 'Admin',
                  note: `Updated booking: ${payload.bookingDate} (${payload.slot}) · Technician: ${payload.technician} · Status: ${payload.status}.`,
                },
                ...(b.auditLog || []),
              ],
            }
            : b
        )
      );
    } else {
      const newBooking = {
        id: `BK-${2049 + bookings.length}`,
        ...payload,
        auditLog: [
          {
            at: today,
            actor: 'Admin',
            note: `Created booking (Month ${payload.monthIndex}/12) for ${payload.bookingDate} (${payload.slot}).`,
          },
        ],
      };
      setBookings((prev) => [newBooking, ...prev]);
      setCurrentPage(1);
    }
  };

  const handleConfirmAction = (reason) => {
    const { actionType, booking } = confirmState;
    if (!booking) return;

    const today = '17 Dec 2026';
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== booking.id) return b;
        if (actionType === 'confirm') {
          return {
            ...b,
            status: 'Confirmed',
            confirmedDate: b.confirmedDate || b.requestedDate,
            auditLog: [
              { at: today, actor: 'Admin', note: `Confirmed booking for ${b.bookingDate} (${b.slot}).` },
              ...(b.auditLog || []),
            ],
          };
        }
        return {
          ...b,
          status: 'Cancelled',
          auditLog: [
            { at: today, actor: 'Admin', note: `Cancelled booking: ${reason}` },
            ...(b.auditLog || []),
          ],
        };
      })
    );
    setConfirmState({ isOpen: false, actionType: null, booking: null });
  };

  const handleExportCsv = () => {
    const headers = [
      'Booking ID',
      'Customer',
      'Property',
      'Subscription ID',
      'Service Month',
      'Booking Date',
      'Time Slot',
      'Technician',
      'Status',
    ];
    const rows = filteredBookings.map((b) => [
      b.id,
      `"${b.customerName}"`,
      `"${b.siteName}"`,
      b.subscriptionId,
      `Month ${b.monthIndex}`,
      b.bookingDate,
      `"${b.slot}"`,
      `"${b.technician}"`,
      b.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solar-care-monthly-bookings.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'id',
      header: 'Booking ID',
      className: 'font-bold text-slate-800 whitespace-nowrap',
    },
    {
      key: 'customerName',
      header: 'Customer',
      className: 'font-medium text-slate-800 whitespace-nowrap',
    },
    {
      key: 'siteName',
      header: 'Property',
      render: (row) => (
        <div className="min-w-[165px]">
          <div className="text-xs font-medium text-slate-800">{row.siteName}</div>
          <div className="text-[11px] text-slate-400">{row.zone}</div>
        </div>
      ),
    },
    {
      key: 'subscriptionId',
      header: 'Subscription ID',
      className: 'text-xs font-semibold text-slate-700 whitespace-nowrap',
    },
    {
      key: 'monthIndex',
      header: 'Service Month',
      align: 'center',
      render: (row) => (
        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 whitespace-nowrap">
          Month {row.monthIndex} / 12
        </span>
      ),
    },
    {
      key: 'bookingDate',
      header: 'Booking Date',
      className: 'text-xs font-medium text-slate-700 whitespace-nowrap',
    },
    {
      key: 'slot',
      header: 'Time Slot',
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-xs text-slate-700 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          {row.slot}
        </span>
      ),
    },
    {
      key: 'technician',
      header: 'Technician',
      render: (row) =>
        row.technician === 'Unassigned' ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setFormModalState({ isOpen: true, booking: row });
            }}
            className="text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1 rounded-full cursor-pointer whitespace-nowrap"
          >
            Assign Tech
          </button>
        ) : (
          <span className="text-xs font-medium text-slate-700 whitespace-nowrap">
            {row.technician}
          </span>
        ),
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
          menuWidthClass="min-w-[215px]"
          items={[
            {
              label: 'View Booking',
              icon: Eye,
              tone: 'success',
              onClick: () => setViewState({
                bookingId: row.id,
                initialTab: 'details'
              }),
            },
            {
              label: 'Confirm Booking',
              icon: CheckCircle2,
              tone: 'success',
              hidden: row.status !== 'Scheduled',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'confirm',
                  booking: row
                }),
            },
            {
              label: 'Reschedule / Assign',
              icon: Edit3,
              tone: 'info',
              onClick: () => setFormModalState({
                isOpen: true,
                booking: row
              }),
            },
            {
              label: 'Booking History',
              icon: History,
              onClick: () => setViewState({
                bookingId: row.id,
                initialTab: 'history'
              }),
            },
            {
              label: 'Cancel Booking',
              icon: Ban,
              tone: 'danger',
              divider: true,
              hidden: row.status === 'Cancelled' || row.status === 'Completed',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'cancel',
                  booking: row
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
        title="Booking Management"
        subtitle="Manage individual monthly subscription cleaning visit bookings, confirmations & technician assignments"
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
                aria-selected="true"
                className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors bg-[#00397F] text-white shadow-xs"
              >
                Bookings
              </Link>
              <Link
                to="/services"
                role="tab"
                aria-selected="false"
                className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors text-slate-600 hover:text-slate-900 hover:bg-white/80"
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
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={() => setFormModalState({
                isOpen: true,
                booking: null
              })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Booking</span>
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Bookings"
          value={stats.total}
          icon={CalendarCheck}
        />
        <StatCard
          title="Confirmed & Assigned"
          value={stats.confirmedAssigned}
          icon={UserCog}
        />
        <StatCard
          title="Needs Scheduling / Reschedule"
          value={stats.reschedules}
          icon={Clock}
        />
        <StatCard
          title="Completed Visits"
          value={stats.completed}
          icon={CheckCircle2}
        />
      </div>

      <DataTable
        columns={columns}
        data={paginatedBookings}
        minTableWidth="min-w-[1160px]"
        emptyMessage="No bookings match your search or filters."
        onRowClick={(row) => setViewState({
          bookingId: row.id,
          initialTab: 'details'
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
                placeholder="Search by booking ID, customer, property, subscription ID or technician..."
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 lg:flex items-center gap-2">
              <select
                aria-label="Filter by booking status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Statuses</option>
                {BOOKING_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by technician"
                value={techFilter}
                onChange={(e) => {
                  setTechFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Technicians</option>
                <option value="Karan Patel">Karan Patel</option>
                <option value="Rohan Desai">Rohan Desai</option>
                <option value="Mahesh Joshi">Mahesh Joshi</option>
                <option value="Suresh Parmar">Suresh Parmar</option>
                <option value="Unassigned">Unassigned</option>
              </select>
            </div>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: filteredBookings.length,
          itemLabel: 'bookings',
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedBooking && (
        <ViewBooking
          key={`${selectedBooking.id}-${viewState.initialTab}`}
          booking={selectedBooking}
          initialTab={viewState.initialTab}
          onClose={() => setViewState({ bookingId: null, initialTab: 'details' })}
          onEdit={(b) => setFormModalState({ isOpen: true, booking: b })}
          onConfirmBooking={(b) =>
            setConfirmState({
              isOpen: true,
              actionType: 'confirm',
              booking: b
            })
          }
          onCancelBooking={(b) =>
            setConfirmState({
              isOpen: true,
              actionType: 'cancel',
              booking: b
            })
          }
        />
      )}

      {formModalState.isOpen && (
        <AddBooking
          key={formModalState.booking?.id || 'new-booking'}
          isOpen={formModalState.isOpen}
          booking={formModalState.booking}
          onClose={() => setFormModalState({
            isOpen: false,
            booking: null
          })}
          onSave={handleSaveBooking}
        />
      )}

      {confirmState.isOpen && (
        <ConfirmModel
          isOpen={confirmState.isOpen}
          onClose={() => setConfirmState({
            isOpen: false,
            actionType: null,
            booking: null
          })}
          onConfirm={handleConfirmAction}
          variant={confirmState.actionType === 'confirm' ? 'success' : 'danger'}
          title={
            confirmState.actionType === 'confirm' ? 'Confirm Booking' : 'Cancel Booking'
          }
          description={
            confirmState.booking
              ? confirmState.actionType === 'confirm'
                ? `Confirm ${confirmState.booking.id} for ${confirmState.booking.customerName} on ${confirmState.booking.bookingDate} (${confirmState.booking.slot})?`
                : `Cancel service booking ${confirmState.booking.id} for ${confirmState.booking.customerName}?`
              : ''
          }
          confirmLabel={
            confirmState.actionType === 'confirm' ? 'Confirm Booking' : 'Cancel Booking'
          }
          showReasonInput={confirmState.actionType === 'cancel'}
          reasonRequired={confirmState.actionType === 'cancel'}
          reasonLabel="Cancellation Reason"
          reasonPlaceholder="e.g. Customer requested cancellation or site inaccessible"
        />
      )}
    </div>
  );
};

export default Bookings;