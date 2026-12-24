import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Download,
  Edit3,
  Eye,
  Layers,
  Search,
  ShieldCheck,
  Sun,
  UserCheck,
  UserX,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import ViewSite from './ViewSite';
import EditSite from './EditSite';

const INITIAL_INSTALLATIONS = [
  {
    id: 'INST-101',
    customerId: 'CUST-009',
    customerName: 'Rahul Patel',
    customerMobile: '+91 98250 11223',
    propertyId: 'PROP-101',
    propertyName: 'Property 01 – Home',
    propertyAddress: 'Adajan, Surat, Gujarat',
    installationType: 'Residential',
    panelCount: 15,
    capacityKw: '8.1 kW',
    panelBrand: 'Waaree',
    panelModel: 'Mono PERC 540W',
    inverterMake: 'Growatt MIN 8000TL-X',
    installationDate: '2024-05-12',
    roofType: 'Flat RCC Terrace',
    accessNotes: 'Terrace access via indoor staircase; soft water tap near south corner.',
    subscriptionId: 'SUB-1012',
    status: 'Active',
    photos: [
      { name: 'home-south-array.jpg', caption: 'South-facing 15-panel array' },
      { name: 'inverter-unit.jpg', caption: 'Growatt 8kW wall-mounted inverter' },
    ],
    documents: [
      { name: 'discom-net-meter-approval.pdf', type: 'Net Metering Certificate' },
      { name: 'waaree-panel-warranty.pdf', type: 'Warranty Card' },
    ],
    pendingPanelRequest: {
      id: 'REQ-409',
      existingPanels: 15,
      newPanels: 18,
      reason: 'Customer installed 3 additional panels on carport pergola via Customer App.',
      requestedAt: '17 Dec 2026',
    },
    contractAdjustments: [],
    auditLog: [
      {
        at: '17 Dec 2026',
        actor: 'Customer App',
        note: 'Submitted panel count change request: 15 → 18 panels.',
      },
    ],
  },
  {
    id: 'INST-103',
    customerId: 'CUST-009',
    customerName: 'Rahul Patel',
    customerMobile: '+91 98250 11223',
    propertyId: 'PROP-102',
    propertyName: 'Property 02 – Factory',
    propertyAddress: 'Sachin GIDC, Surat, Gujarat',
    installationType: 'Industrial',
    panelCount: 60,
    capacityKw: '32.0 kW',
    panelBrand: 'Adani Solar',
    panelModel: 'Bifacial 535W',
    inverterMake: 'Sungrow SG33CX',
    installationDate: '2025-02-18',
    roofType: 'Industrial Tin Shed',
    accessNotes: 'Walkway ladder at Bay 2; safety harness required.',
    subscriptionId: 'SUB-1019',
    status: 'Active',
    photos: [{ name: 'factory-bay1-array.jpg', caption: '60-panel factory shed array' }],
    documents: [{ name: 'cei-safety-inspection.pdf', type: 'CEI Safety Approval' }],
    pendingPanelRequest: null,
    contractAdjustments: [],
    auditLog: [
      { at: '14 Feb 2026', actor: 'System', note: 'Linked to Industrial Care SUB-1019.' },
    ],
  },
  {
    id: 'INST-104',
    customerId: 'CUST-001',
    customerName: 'Priya Sharma',
    customerMobile: '+91 98765 43210',
    propertyId: 'PROP-103',
    propertyName: 'Green Villa Bungalow #12',
    propertyAddress: 'Adajan, Surat, Gujarat',
    installationType: 'Residential',
    panelCount: 20,
    capacityKw: '10.8 kW',
    panelBrand: 'Waaree',
    panelModel: 'Bi-55 540W',
    inverterMake: 'Growatt 10kW',
    installationDate: '2024-03-14',
    roofType: 'Flat RCC Terrace',
    accessNotes: 'Terrace key with security guard.',
    subscriptionId: 'SUB-1001',
    status: 'Active',
    photos: [{ name: 'villa-terrace-panels.jpg', caption: 'Main RCC terrace array' }],
    documents: [{ name: 'commissioning-report.pdf', type: 'Commissioning Report' }],
    pendingPanelRequest: null,
    contractAdjustments: [],
    auditLog: [],
  },
  {
    id: 'INST-109',
    customerId: 'CUST-002',
    customerName: 'Ramesh Patel',
    customerMobile: '+91 98245 67890',
    propertyId: 'PROP-104',
    propertyName: 'Surya Row House 7',
    propertyAddress: 'Vesu, Surat, Gujarat',
    installationType: 'Residential',
    panelCount: 15,
    capacityKw: '8.0 kW',
    panelBrand: 'Tata Power Solar',
    panelModel: 'TP535M',
    inverterMake: 'Fronius Symo 8.2',
    installationDate: '2025-01-20',
    roofType: 'Flat RCC Terrace',
    accessNotes: 'Water tap on east terrace.',
    subscriptionId: 'SUB-1008',
    status: 'Active',
    photos: [{ name: 'rowhouse-array.jpg', caption: 'Rooftop array view' }],
    documents: [],
    pendingPanelRequest: null,
    contractAdjustments: [],
    auditLog: [],
  },
  {
    id: 'INST-115',
    customerId: 'CUST-003',
    customerName: 'Dhaval Patel',
    customerMobile: '+91 99099 88777',
    propertyId: 'PROP-105',
    propertyName: 'Patel Precision Plant 1',
    propertyAddress: 'Makarpura, Vadodara, Gujarat',
    installationType: 'Industrial',
    panelCount: 120,
    capacityKw: '65.0 kW',
    panelBrand: 'Vikram Solar',
    panelModel: 'Eldora 540W',
    inverterMake: 'ABB Trio 60kW',
    installationDate: '2023-11-10',
    roofType: 'Industrial Tin Shed',
    accessNotes: 'Safety harness & gate permit required.',
    subscriptionId: 'SUB-1042',
    status: 'Active',
    photos: [{ name: 'makarpura-shed.jpg', caption: 'Main plant array' }],
    documents: [{ name: 'plant-single-line-diagram.pdf', type: 'Electrical SLD' }],
    pendingPanelRequest: {
      id: 'REQ-402',
      existingPanels: 120,
      newPanels: 140,
      reason: 'Added 20 new panels on North Warehouse Shed.',
      requestedAt: '14 Dec 2026',
    },
    contractAdjustments: [],
    auditLog: [
      {
        at: '14 Dec 2026',
        actor: 'Customer App',
        note: 'Requested panel count update: 120 → 140 panels.',
      },
    ],
  },
  {
    id: 'INST-121',
    customerId: 'CUST-004',
    customerName: 'Neha Mehta',
    customerMobile: '+91 90123 45678',
    propertyId: 'PROP-106',
    propertyName: 'Sunview Bungalows 4B',
    propertyAddress: 'Satellite, Ahmedabad, Gujarat',
    installationType: 'Residential',
    panelCount: 12,
    capacityKw: '6.0 kW',
    panelBrand: 'Loom Solar',
    panelModel: 'Shark 500W',
    inverterMake: 'Luminous NXi 6kW',
    installationDate: '2025-11-28',
    roofType: 'Flat RCC Terrace',
    accessNotes: 'Morning access before 10:00 AM.',
    subscriptionId: 'SUB-1051',
    status: 'Active',
    photos: [{ name: 'sunview-roof.jpg', caption: '12-panel elevated structure' }],
    documents: [],
    pendingPanelRequest: {
      id: 'REQ-405',
      existingPanels: 12,
      newPanels: 16,
      reason: 'Expanded 4 panels on backyard pergola.',
      requestedAt: '16 Dec 2026',
    },
    contractAdjustments: [],
    auditLog: [],
  },
  {
    id: 'INST-132',
    customerId: 'CUST-006',
    customerName: 'Amit Shah',
    customerMobile: '+91 91717 71717',
    propertyId: 'PROP-107',
    propertyName: 'Shah Foundry Works',
    propertyAddress: 'Shapar, Rajkot, Gujarat',
    installationType: 'Industrial',
    panelCount: 80,
    capacityKw: '44.0 kW',
    panelBrand: 'Goldi Solar',
    panelModel: 'Heloc Plus 550W',
    inverterMake: 'Sungrow 50kW',
    installationDate: '2023-08-05',
    roofType: 'Industrial Tin Shed',
    accessNotes: 'Factory closed on Wednesdays.',
    subscriptionId: 'SUB-0982',
    status: 'Inactive',
    photos: [],
    documents: [{ name: 'foundry-commissioning.pdf', type: 'Commissioning PDF' }],
    pendingPanelRequest: null,
    contractAdjustments: [],
    auditLog: [
      { at: '05 Oct 2026', actor: 'Admin', note: 'Deactivated installation with expired contract.' },
    ],
  },
  {
    id: 'INST-148',
    customerId: 'CUST-008',
    customerName: 'Apex Textile Mills',
    customerMobile: '+91 97777 67676',
    propertyId: 'PROP-108',
    propertyName: 'Apex Textile Plot 44, Unit B',
    propertyAddress: 'Sachin GIDC, Surat, Gujarat',
    installationType: 'Industrial',
    panelCount: 185,
    capacityKw: '100.0 kW',
    panelBrand: 'Adani Solar',
    panelModel: 'Eternal 540W',
    inverterMake: 'Huawei SUN2000-100KTL',
    installationDate: '2024-06-15',
    roofType: 'Industrial Tin Shed',
    accessNotes: 'Report at Main Gate #2 with safety ID.',
    subscriptionId: 'SUB-1064',
    status: 'Active',
    photos: [
      { name: 'unit-b-east-shed.jpg', caption: 'East shed 120 panels' },
      { name: 'unit-b-west-shed.jpg', caption: 'West shed 65 panels' },
    ],
    documents: [{ name: 'huawei-100kw-spec.pdf', type: 'Inverter Datasheet' }],
    pendingPanelRequest: null,
    contractAdjustments: [
      {
        id: 'REQ-381',
        subscriptionId: 'SUB-1064',
        existingPanels: 160,
        newPanels: 185,
        priceImpact: '+₹750/mo (+₹9,000/yr)',
        decision: 'Approved',
        at: '10 Sep 2026',
        actor: 'Admin',
        note: 'Verified 25 extra panels installed on West Wing shed.',
      },
    ],
    auditLog: [],
  },
];


const Sites = () => {
  const [installations, setInstallations] = useState(INITIAL_INSTALLATIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [requestFilter, setRequestFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedId, setSelectedId] = useState(null);
  const [formModalState, setFormModalState] = useState({
    isOpen: false,
    installation: null
  });
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    installation: null
  });

  const selectedInstallation = useMemo(
    () => installations.find((inst) => inst.id === selectedId) || null,
    [installations, selectedId]
  );

  const filteredInstallations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return installations.filter((inst) => {
      if (q) {
        const matches =
          inst.id.toLowerCase().includes(q) ||
          inst.customerName.toLowerCase().includes(q) ||
          inst.propertyName.toLowerCase().includes(q) ||
          inst.panelBrand.toLowerCase().includes(q) ||
          inst.inverterMake.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (typeFilter !== 'All' && inst.installationType !== typeFilter) return false;
      if (statusFilter !== 'All' && inst.status !== statusFilter) return false;
      if (requestFilter === 'Pending' && !inst.pendingPanelRequest) return false;
      return true;
    });
  }, [installations, searchQuery, typeFilter, statusFilter, requestFilter]);

  const paginatedInstallations = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredInstallations.slice(start, start + pageSize);
  }, [filteredInstallations, currentPage, pageSize]);

  const stats = useMemo(() => {
    const totalSystems = installations.length;
    const totalPanels = installations.reduce((sum, inst) => sum + inst.panelCount, 0);
    const pendingChanges = installations.filter((inst) => Boolean(inst.pendingPanelRequest)).length;
    const activeSystems = installations.filter((inst) => inst.status === 'Active').length;
    return { totalSystems, totalPanels, pendingChanges, activeSystems };
  }, [installations]);


  const handleSaveInstallation = (payload, editingId) => {
    const today = '17 Dec 2026';
    setInstallations((prev) =>
      prev.map((inst) => {
        if (inst.id !== editingId) return inst;
        return {
          ...inst,
          ...payload,
          auditLog: [{ at: today, actor: 'Admin', note: payload.auditNote }, ...(inst.auditLog || [])],
        };
      })
    );
  };

  const handlePanelChangeDecision = (installationId, approved, reviewNote) => {
    const today = '17 Dec 2026';
    setInstallations((prev) =>
      prev.map((inst) => {
        if (inst.id !== installationId || !inst.pendingPanelRequest) return inst;
        const req = inst.pendingPanelRequest;
        const ratePerPanel = inst.installationType === 'Industrial' ? 30 : 50;
        const delta = req.newPanels - req.existingPanels;
        const monthlyDiff = delta * ratePerPanel;
        const annualDiff = monthlyDiff * 12;
        const impactText = `${monthlyDiff >= 0 ? '+' : ''}₹${monthlyDiff.toLocaleString(
          'en-IN'
        )}/mo (${annualDiff >= 0 ? '+' : ''}₹${annualDiff.toLocaleString('en-IN')}/yr)`;

        const adjustmentEntry = {
          id: req.id,
          subscriptionId: inst.subscriptionId || 'Contract Pending',
          existingPanels: req.existingPanels,
          newPanels: req.newPanels,
          priceImpact: approved ? impactText : 'No adjustment (Rejected)',
          decision: approved ? 'Approved' : 'Rejected',
          at: today,
          actor: 'Admin',
          note:
            reviewNote ||
            (approved
              ? 'Approved panel change and recorded subscription pricing adjustment.'
              : 'Rejected panel count change request.'),
        };

        return {
          ...inst,
          panelCount: approved ? req.newPanels : inst.panelCount,
          pendingPanelRequest: null,
          contractAdjustments: [adjustmentEntry, ...(inst.contractAdjustments || [])],
          auditLog: [
            {
              at: today,
              actor: 'Admin',
              note: approved
                ? `Approved ${req.id} (${req.existingPanels} → ${req.newPanels} panels, ${impactText}).`
                : `Rejected ${req.id} (${req.existingPanels} → ${req.newPanels} panels).`,
            },
            ...(inst.auditLog || []),
          ],
        };
      })
    );
  };

  const handleConfirmStatus = (reason) => {
    const { installation } = confirmState;
    if (!installation) return;

    const nextStatus = installation.status === 'Inactive' ? 'Active' : 'Inactive';
    const note =
      reason ||
      (nextStatus === 'Inactive'
        ? 'Deactivated solar installation record.'
        : 'Reactivated solar installation.');

    setInstallations((prev) =>
      prev.map((inst) =>
        inst.id === installation.id
          ? {
            ...inst,
            status: nextStatus,
            auditLog: [{ at: '17 Dec 2026', actor: 'Admin', note }, ...(inst.auditLog || [])],
          }
          : inst
      )
    );
    setConfirmState({ isOpen: false, installation: null });
  };

  const handleExportCsv = () => {
    const headers = [
      'Installation ID',
      'Customer Name',
      'Property Name',
      'Installation Type',
      'Panel Count',
      'Capacity (kW)',
      'Panel Brand',
      'Installation Date',
      'Status',
    ];
    const rows = filteredInstallations.map((inst) => [
      inst.id,
      `"${inst.customerName}"`,
      `"${inst.propertyName}"`,
      inst.installationType,
      inst.panelCount,
      inst.capacityKw,
      `"${inst.panelBrand}"`,
      inst.installationDate,
      inst.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solar-care-installations.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'id',
      header: 'Installation ID',
      className: 'font-semibold text-slate-700 whitespace-nowrap',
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
      key: 'propertyName',
      header: 'Property Name',
      render: (row) => (
        <div className="min-w-[165px]">
          <div className="font-semibold text-slate-800">{row.propertyName}</div>
          <div className="text-[11px] text-slate-400">{row.propertyId}</div>
        </div>
      ),
    },
    {
      key: 'installationType',
      header: 'Installation Type',
      render: (row) => (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${row.installationType === 'Industrial'
            ? 'bg-violet-50 text-violet-700'
            : 'bg-sky-50 text-sky-700'}`}
        >
          {row.installationType}
        </span>
      ),
    },
    {
      key: 'panelCount',
      header: 'Panel Count',
      align: 'center',
      render: (row) => (
        <div className="inline-flex flex-col items-center">
          <span className="font-bold text-slate-800">{row.panelCount}</span>
          {row.pendingPanelRequest && (
            <span className="mt-0.5 text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded whitespace-nowrap">
              {row.pendingPanelRequest.existingPanels} → {row.pendingPanelRequest.newPanels}{' '}
              pending
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'capacityKw',
      header: 'Capacity',
      className: 'font-semibold text-sky-700 whitespace-nowrap',
    },
    {
      key: 'panelBrand',
      header: 'Panel Brand',
      render: (row) => (
        <div className="min-w-[120px]">
          <div className="text-xs font-medium text-slate-800">{row.panelBrand}</div>
          {row.panelModel && <div className="text-[11px] text-slate-400">{row.panelModel}</div>}
        </div>
      ),
    },
    {
      key: 'installationDate',
      header: 'Installation Date',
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
              label: 'View Installation',
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedId(row.id),
            },
            {
              label: 'Edit Installation',
              icon: Edit3,
              tone: 'info',
              onClick: () => setFormModalState({
                isOpen: true,
                installation: row
              }),
            },
            {
              label:
                row.status === 'Inactive' ? 'Activate Installation' : 'Deactivate Installation',
              icon: row.status === 'Inactive' ? UserCheck : UserX,
              tone: row.status === 'Inactive' ? 'success' : 'danger',
              divider: true,
              onClick: () => setConfirmState({
                isOpen: true,
                installation: row
              }),
            },
          ]}
        />
      ),
    },
  ];

  const confirmTarget = confirmState.installation;
  const isReactivate = confirmTarget?.status === 'Inactive';

  return (
    <div className="space-y-5">
      <PageHeader
        title="Solar Installation Management"
        subtitle="Manage solar systems, panel counts, kW capacity, equipment brands & panel-count change requests"
        actions={
          <div
            role="tablist"
            aria-label="Switch between Properties and Sites"
            className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1 gap-1"
          >
            <Link
              to="/properties"
              role="tab"
              aria-selected="false"
              className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors text-slate-600 hover:text-slate-900 hover:bg-white/80"
            >
              Properties
            </Link>
            <Link
              to="/installations"
              role="tab"
              aria-selected="true"
              className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors bg-[#00397F] text-white shadow-xs"
            >
              Solar Installations
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Installations"
          value={stats.totalSystems}
          icon={Sun}
        />
        <StatCard
          title="Total Solar Panels"
          value={stats.totalPanels}
          icon={Layers}
        />
        <StatCard
          title="Panel Change Requests"
          value={stats.pendingChanges}
          icon={AlertCircle}
        />
        <StatCard
          title="Active Systems"
          value={stats.activeSystems}
          icon={ShieldCheck}
        />
      </div>

      <DataTable
        columns={columns}
        data={paginatedInstallations}
        minTableWidth="min-w-[1140px]"
        emptyMessage="No solar installations match your search or filter."
        onRowClick={(row) => setSelectedId(row.id)}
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
                placeholder="Search by installation ID, customer, property, or panel brand..."
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
              <select
                aria-label="Filter by installation type"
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

              <select
                aria-label="Filter by panel change request"
                value={requestFilter}
                onChange={(e) => {
                  setRequestFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Installations</option>
                <option value="Pending">Panel Change Pending</option>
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
          totalItems: filteredInstallations.length,
          itemLabel: 'installations',
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedInstallation && (
        <ViewSite
          key={selectedInstallation.id}
          installation={selectedInstallation}
          onClose={() => setSelectedId(null)}
          onEdit={(inst) => setFormModalState({
            isOpen: true,
            installation: inst
          })}
          onPanelChangeDecision={handlePanelChangeDecision}
        />
      )}

      {formModalState.isOpen && formModalState.installation && (
        <EditSite
          key={formModalState.installation.id}
          isOpen={formModalState.isOpen}
          installation={formModalState.installation}
          onClose={() => setFormModalState({
            isOpen: false,
            installation: null
          })}
          onSave={handleSaveInstallation}
        />
      )}

      {confirmState.isOpen && (
        <ConfirmModel
          isOpen={confirmState.isOpen}
          onClose={() => setConfirmState({
            isOpen: false,
            installation: null
          })}
          onConfirm={handleConfirmStatus}
          variant={isReactivate ? 'success' : 'warning'}
          title={isReactivate ? 'Activate Installation' : 'Deactivate Installation'}
          description={
            confirmTarget
              ? isReactivate
                ? `Reactivate solar installation ${confirmTarget.id} at ${confirmTarget.propertyName}.`
                : `Deactivate solar installation ${confirmTarget.id} at ${confirmTarget.propertyName}. Historical contract & service records remain preserved.`
              : ''
          }
          confirmLabel={isReactivate ? 'Activate' : 'Deactivate'}
          showReasonInput
          reasonLabel="Audit Reason"
          reasonPlaceholder="e.g. System temporarily offline for inverter replacement"
        />
      )}
    </div>
  );
};

export default Sites;