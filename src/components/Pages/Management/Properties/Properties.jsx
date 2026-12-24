import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Compass,
  Download,
  Edit3,
  Eye,
  Factory,
  Home,
  Layers,
  Search,
  ShieldCheck,
  UserCheck,
  UserX,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import ViewProperty from './ViewProperty';
import EditProperty from './EditProperty';

const INITIAL_PROPERTIES = [
  {
    id: 'PROP-101',
    siteName: 'Property 01 – Home',
    propertyType: 'Residential',
    customerId: 'CUST-009',
    customerName: 'Rahul Patel',
    customerMobile: '+91 98250 11223',
    address: '14 Shantiniketan Bungalows, Near LP Savani Rd',
    locality: 'Adajan',
    landmark: 'Opposite Star Bazaar',
    city: 'Surat',
    state: 'Gujarat',
    pinCode: '395009',
    gpsCoords: '21.1959, 72.7933',
    contactPerson: 'Rahul Patel',
    contactPhone: '+91 98250 11223',
    accessNotes: 'Terrace door unlocked 08:00 AM - 06:00 PM; water tap on north parapet.',
    isDefault: true,
    status: 'Active',
    installations: [
      { id: 'INST-101', installationType: 'Residential', panelCount: 12, capacityKw: '6.5 kW', status: 'Active' },
      { id: 'INST-102', installationType: 'Residential', panelCount: 8, capacityKw: '4.4 kW', status: 'Active' },
    ],
    auditLog: [
      { at: '12 Jan 2026', actor: 'Customer App', note: 'Registered residential home address in Adajan.' },
    ],
  },
  {
    id: 'PROP-102',
    siteName: 'Property 02 – Factory',
    propertyType: 'Industrial',
    customerId: 'CUST-009',
    customerName: 'Rahul Patel',
    customerMobile: '+91 98250 11223',
    address: 'Plot 28, Road No 3, Sachin GIDC',
    locality: 'Sachin GIDC',
    landmark: 'Near Torrent Sub-station',
    city: 'Surat',
    state: 'Gujarat',
    pinCode: '394230',
    gpsCoords: '21.0891, 72.8614',
    contactPerson: 'Kishore Bhai (Plant Supervisor)',
    contactPhone: '+91 98250 11229',
    accessNotes: 'Safety helmet & harness mandatory; entry via Gate #1.',
    isDefault: false,
    status: 'Active',
    installations: [
      { id: 'INST-103', installationType: 'Industrial', panelCount: 60, capacityKw: '32.0 kW', status: 'Active' },
    ],
    auditLog: [
      { at: '14 Feb 2026', actor: 'Customer App', note: 'Added secondary industrial factory property.' },
    ],
  },
  {
    id: 'PROP-103',
    siteName: 'Green Villa Bungalow #12',
    propertyType: 'Residential',
    customerId: 'CUST-001',
    customerName: 'Priya Sharma',
    customerMobile: '+91 98765 43210',
    address: '12 Green Villa Society, Pal-Adajan Link Rd',
    locality: 'Adajan',
    landmark: 'Near Riverfront Park',
    city: 'Surat',
    state: 'Gujarat',
    pinCode: '395009',
    gpsCoords: '21.1932, 72.7890',
    contactPerson: 'Priya Sharma',
    contactPhone: '+91 98765 43210',
    accessNotes: 'Terrace key available with society security guard.',
    isDefault: true,
    status: 'Active',
    installations: [
      { id: 'INST-104', installationType: 'Residential', panelCount: 20, capacityKw: '10.8 kW', status: 'Active' },
    ],
    auditLog: [
      { at: '01 Jan 2026', actor: 'System', note: 'Verified default residential property.' },
    ],
  },
  {
    id: 'PROP-104',
    siteName: 'Surya Row House 7',
    propertyType: 'Residential',
    customerId: 'CUST-002',
    customerName: 'Ramesh Patel',
    customerMobile: '+91 98245 67890',
    address: '7 Surya Residency, VIP Road',
    locality: 'Vesu',
    landmark: 'Behind Valentine Multiplex',
    city: 'Surat',
    state: 'Gujarat',
    pinCode: '395007',
    gpsCoords: '21.1427, 72.7801',
    contactPerson: 'Ramesh Patel',
    contactPhone: '+91 98245 67890',
    accessNotes: 'Water outlet near east staircase.',
    isDefault: true,
    status: 'Active',
    installations: [
      { id: 'INST-109', installationType: 'Residential', panelCount: 15, capacityKw: '8.0 kW', status: 'Active' },
    ],
    auditLog: [],
  },
  {
    id: 'PROP-105',
    siteName: 'Patel Precision Plant 1',
    propertyType: 'Industrial',
    customerId: 'CUST-003',
    customerName: 'Dhaval Patel',
    customerMobile: '+91 99099 88777',
    address: 'Plot 18, GIDC Makarpura',
    locality: 'Makarpura',
    landmark: 'Near ONGC Gate 2',
    city: 'Vadodara',
    state: 'Gujarat',
    pinCode: '390010',
    gpsCoords: '22.2442, 73.1869',
    contactPerson: 'Plant Supervisor',
    contactPhone: '+91 99099 88778',
    accessNotes: 'Safety briefing at gate before ascending shed roof.',
    isDefault: true,
    status: 'Active',
    installations: [
      { id: 'INST-115', installationType: 'Industrial', panelCount: 120, capacityKw: '65.0 kW', status: 'Active' },
    ],
    auditLog: [],
  },
  {
    id: 'PROP-106',
    siteName: 'Sunview Bungalows 4B',
    propertyType: 'Residential',
    customerId: 'CUST-004',
    customerName: 'Neha Mehta',
    customerMobile: '+91 90123 45678',
    address: '4B Sunview Enclave, Jodhpur Cross Rd',
    locality: 'Satellite',
    landmark: 'Near Star India Bazaar',
    city: 'Ahmedabad',
    state: 'Gujarat',
    pinCode: '380015',
    gpsCoords: '23.0258, 72.5214',
    contactPerson: 'Neha Mehta',
    contactPhone: '+91 90123 45678',
    accessNotes: 'Prefer morning service slot before 10:00 AM.',
    isDefault: true,
    status: 'Active',
    installations: [
      { id: 'INST-121', installationType: 'Residential', panelCount: 12, capacityKw: '6.0 kW', status: 'Active' },
    ],
    auditLog: [],
  },
  {
    id: 'PROP-107',
    siteName: 'Shah Foundry Works',
    propertyType: 'Industrial',
    customerId: 'CUST-006',
    customerName: 'Amit Shah',
    customerMobile: '+91 91717 71717',
    address: 'Plot 92, Shapar Veraval GIDC',
    locality: 'Shapar',
    landmark: 'Opposite Highway Weighbridge',
    city: 'Rajkot',
    state: 'Gujarat',
    pinCode: '360024',
    gpsCoords: '22.1544, 70.7931',
    contactPerson: 'Amit Shah',
    contactPhone: '+91 91717 71717',
    accessNotes: 'Factory closed on Wednesdays.',
    isDefault: true,
    status: 'Inactive',
    installations: [
      { id: 'INST-132', installationType: 'Industrial', panelCount: 80, capacityKw: '44.0 kW', status: 'Inactive' },
    ],
    auditLog: [
      { at: '05 Oct 2026', actor: 'Admin', note: 'Deactivated site; linked records retained.' },
    ],
  },
  {
    id: 'PROP-108',
    siteName: 'Apex Textile Plot 44, Unit B',
    propertyType: 'Industrial',
    customerId: 'CUST-008',
    customerName: 'Apex Textile Mills',
    customerMobile: '+91 97777 67676',
    address: 'Plot 44, Road No 4, Sachin GIDC',
    locality: 'GIDC Sachin',
    landmark: 'Gate #2 Weighbridge',
    city: 'Surat',
    state: 'Gujarat',
    pinCode: '394230',
    gpsCoords: '21.0912, 72.8588',
    contactPerson: 'Vikash Singh',
    contactPhone: '+91 97777 67676',
    accessNotes: 'Report at Main Gate #2 with technician ID.',
    isDefault: true,
    status: 'Active',
    installations: [
      { id: 'INST-148', installationType: 'Industrial', panelCount: 185, capacityKw: '100.0 kW', status: 'Active' },
    ],
    auditLog: [],
  },
];

const Properties = () => {
  const [properties, setProperties] = useState(INITIAL_PROPERTIES);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [viewState, setViewState] = useState({
    propertyId: null,
    initialTab: 'details'
  });
  const [formModalState, setFormModalState] = useState({
    isOpen: false,
    property: null
  });
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    property: null
  });

  const selectedProperty = useMemo(
    () => properties.find((p) => p.id === viewState.propertyId) || null,
    [properties, viewState.propertyId]
  );

  const filteredProperties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return properties.filter((p) => {
      if (q) {
        const matches =
          p.id.toLowerCase().includes(q) ||
          p.siteName.toLowerCase().includes(q) ||
          p.customerId.toLowerCase().includes(q) ||
          p.customerName.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (typeFilter !== 'All' && p.propertyType !== typeFilter) return false;
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      return true;
    });
  }, [properties, searchQuery, typeFilter, statusFilter]);

  const paginatedProperties = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProperties.slice(start, start + pageSize);
  }, [filteredProperties, currentPage, pageSize]);

  const stats = useMemo(() => {
    const total = properties.length;
    const active = properties.filter((p) => p.status === 'Active').length;
    const residential = properties.filter((p) => p.propertyType === 'Residential').length;
    const industrial = properties.filter((p) => p.propertyType === 'Industrial').length;
    return { total, active, residential, industrial };
  }, [properties]);

  const handleSaveProperty = (payload, editingId) => {
    const today = '17 Dec 2026';
    setProperties((prev) =>
      prev.map((p) => {
        if (p.id !== editingId) return p;
        return {
          ...p,
          ...payload,
          auditLog: [{ at: today, actor: 'Admin', note: payload.auditNote }, ...(p.auditLog || [])],
        };
      })
    );
  };

  const handleConfirmStatus = (reason) => {
    const { property } = confirmState;
    if (!property) return;

    const nextStatus = property.status === 'Inactive' ? 'Active' : 'Inactive';
    const note =
      reason ||
      (nextStatus === 'Inactive'
        ? 'Deactivated property; historical installations preserved.'
        : 'Reactivated property.');

    setProperties((prev) =>
      prev.map((p) =>
        p.id === property.id
          ? {
            ...p,
            status: nextStatus,
            auditLog: [{ at: '17 Dec 2026', actor: 'Admin', note }, ...(p.auditLog || [])],
          }
          : p
      )
    );
    setConfirmState({ isOpen: false, property: null });
  };

  const handleExportCsv = () => {
    const headers = [
      'Property ID',
      'Property Name',
      'Customer Name',
      'Property Type',
      'City',
      'Address',
      'Total Installations',
      'Status',
    ];
    const rows = filteredProperties.map((p) => [
      p.id,
      `"${p.siteName}"`,
      `"${p.customerName}"`,
      p.propertyType,
      p.city,
      `"${p.address}, ${p.city} - ${p.pinCode}"`,
      p.installations.length,
      p.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solar-care-properties.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const openMap = (row) => {
    const query = encodeURIComponent(
      row.gpsCoords || `${row.address}, ${row.city}, ${row.state}`
    );
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank', 'noopener,noreferrer');
  };

  const columns = [
    {
      key: 'id',
      header: 'Property ID',
      className: 'font-semibold text-slate-700 whitespace-nowrap',
    },
    {
      key: 'siteName',
      header: 'Property Name',
      render: (row) => (
        <div className="min-w-[175px]">
          <div className="font-semibold text-slate-800">{row.siteName}</div>
          {row.isDefault && (
            <span className="inline-block mt-0.5 text-[10px] font-semibold text-[#00397F] bg-blue-50 px-1.5 py-0.5 rounded">
              Default Address
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'customerName',
      header: 'Customer Name',
      render: (row) => (
        <div className="min-w-[140px]">
          <div className="font-medium text-slate-800">{row.customerName}</div>
          <div className="text-[11px] text-slate-400">{row.customerId}</div>
        </div>
      ),
    },
    {
      key: 'propertyType',
      header: 'Property Type',
      render: (row) => (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${row.propertyType === 'Industrial'
            ? 'bg-violet-50 text-violet-700'
            : 'bg-sky-50 text-sky-700'}`}
        >
          {row.propertyType}
        </span>
      ),
    },
    {
      key: 'city',
      header: 'City',
      className: 'text-slate-600 whitespace-nowrap',
    },
    {
      key: 'address',
      header: 'Address',
      render: (row) => (
        <div className="min-w-[200px] max-w-[260px]">
          <div className="text-xs text-slate-700 truncate">{row.address}</div>
          <div className="text-[11px] text-slate-400 truncate">
            {row.locality ? `${row.locality}, ` : ''}
            {row.city} - {row.pinCode}
          </div>
        </div>
      ),
    },
    {
      key: 'installations',
      header: 'Total Installations',
      align: 'center',
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setViewState({ propertyId: row.id, initialTab: 'installations' });
          }}
          className="inline-flex items-center gap-1 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#00397F] px-2.5 py-0.5 text-xs font-semibold transition-colors cursor-pointer"
          title="View Linked Installations"
        >
          <Layers className="w-3 h-3" />
          <span>{row.installations.length}</span>
        </button>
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
          label={`Actions for ${row.siteName}`}
          items={[
            {
              label: 'View Property',
              icon: Eye,
              tone: 'success',
              onClick: () => setViewState({
                propertyId: row.id,
                initialTab: 'details'
              }),
            },
            {
              label: 'Edit Property',
              icon: Edit3,
              tone: 'info',
              onClick: () => setFormModalState({
                isOpen: true,
                property: row
              }),
            },
            {
              label: 'View Map Location',
              icon: Compass,
              tone: 'warning',
              onClick: () => openMap(row),
            },
            {
              label: row.status === 'Inactive' ? 'Activate Property' : 'Deactivate Property',
              icon: row.status === 'Inactive' ? UserCheck : UserX,
              tone: row.status === 'Inactive' ? 'success' : 'danger',
              divider: true,
              onClick: () => setConfirmState({
                isOpen: true,
                property: row
              }),
            },
          ]}
        />
      ),
    },
  ];

  const confirmTarget = confirmState.property;
  const isReactivate = confirmTarget?.status === 'Inactive';

  return (
    <div className="space-y-5">
      <PageHeader
        title="Property Management"
        subtitle="Manage customer homes, buildings, offices & industrial service locations"
        actions={
          <div
            role="tablist"
            aria-label="Switch between Properties and Sites"
            className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1 gap-1"
          >
            <Link
              to="/properties"
              role="tab"
              aria-selected="true"
              className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors bg-[#00397F] text-white shadow-xs"
            >
              Properties
            </Link>
            <Link
              to="/installations"
              role="tab"
              aria-selected="false"
              className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors text-slate-600 hover:text-slate-900 hover:bg-white/80"
            >
              Solar Installations
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Properties"
          value={stats.total}
          icon={Building2}
        />
        <StatCard
          title="Active Properties"
          value={stats.active}
          icon={ShieldCheck}
        />
        <StatCard
          title="Residential Properties"
          value={stats.residential}
          icon={Home}
        />
        <StatCard
          title="Industrial Properties"
          value={stats.industrial}
          icon={Factory}
        />
      </div>

      <DataTable
        columns={columns}
        data={paginatedProperties}
        minTableWidth="min-w-[1060px]"
        emptyMessage="No properties match your search or filter."
        onRowClick={(row) => setViewState({
          propertyId: row.id,
          initialTab: 'details'
        })}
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
                placeholder="Search by property ID, name, customer, city, or address..."
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
              <select
                aria-label="Filter by property type"
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Types</option>
                <option value="Residential">Residential</option>
                <option value="Industrial">Industrial</option>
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
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-[13px] font-semibold text-slate-700 transition-colors cursor-pointer"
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
          totalItems: filteredProperties.length,
          itemLabel: 'properties',
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedProperty && (
        <ViewProperty
          key={`${selectedProperty.id}-${viewState.initialTab}`}
          property={selectedProperty}
          initialTab={viewState.initialTab}
          onClose={() => setViewState({
            propertyId: null,
            initialTab: 'details'
          })}
          onEdit={(prop) => setFormModalState({
            isOpen: true,
            property: prop
          })}
        />
      )}

      {formModalState.isOpen && formModalState.property && (
        <EditProperty
          key={formModalState.property.id}
          isOpen={formModalState.isOpen}
          property={formModalState.property}
          onClose={() => setFormModalState({
            isOpen: false,
            property: null
          })}
          onSave={handleSaveProperty}
        />
      )}

      {confirmState.isOpen && (
        <ConfirmModel
          isOpen={confirmState.isOpen}
          onClose={() => setConfirmState({
            isOpen: false,
            property: null
          })}
          onConfirm={handleConfirmStatus}
          variant={isReactivate ? 'success' : 'warning'}
          title={isReactivate ? 'Activate Property' : 'Deactivate Property'}
          description={
            confirmTarget
              ? isReactivate
                ? `Restore active service location status for ${confirmTarget.siteName} (${confirmTarget.id}).`
                : `Deactivate ${confirmTarget.siteName} (${confirmTarget.id}). Linked solar installation records will be preserved.`
              : ''
          }
          confirmLabel={isReactivate ? 'Activate' : 'Deactivate'}
          showReasonInput
          reasonLabel="Audit Reason"
          reasonPlaceholder="e.g. Property renovation in progress"
        />
      )}
    </div>
  );
};

export default Properties;