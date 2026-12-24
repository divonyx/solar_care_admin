import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Edit3,
  Eye,
  FilePlus2,
  Images,
  Receipt,
  Search,
  ShieldAlert,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import RequestCorrection from './RequestCorrection';
import ViewServiceReport from './ViewServiceReport';

const INITIAL_REPORTS = [
  {
    id: 'RPT-401',
    serviceId: 'SRV-301',
    customerName: 'Priya Sharma',
    customerMobile: '+91 98765 43210',
    propertyName: 'Green Villa Bungalow #12',
    category: 'Residential',
    panels: 20,
    technicianName: 'Karan Patel',
    serviceDate: '2026-12-17',
    submissionDate: '2026-12-17 · 10:20 AM',
    status: 'Approved',
    safetyFlag: false,
    quotationRequired: false,
    labourType: 'Covered under Included Minor Maintenance (46 mins)',
    panelObservations: 'Heavy dust accumulation cleared with deionized water and soft brush. Zero glass cracks.',
    inverterObservations: 'Growatt 10kW inverter normal green LED, exporting 6.2 kW at 10:15 AM.',
    technicianNotes: 'Customer present during completion; mounting bolts tightened.',
    recommendations: 'Schedule next monthly visit in 30 days.',
    followUpRequirement: 'None',
    customerAcknowledgement: 'Confirmed via Customer OTP #4821 at 10:18 AM',
    beforePhotos: [
      { label: 'South Array Dust Overview.jpg', time: '09:34 AM' },
      { label: 'Inverter Pre-Check.jpg', time: '09:35 AM' },
    ],
    afterPhotos: [
      { label: 'South Array Post-Wash.jpg', time: '10:15 AM' },
      { label: 'Clean Mounting & Frame.jpg', time: '10:16 AM' },
    ],
    checklist: [
      { item: 'Site Safety', status: 'Pass', note: 'Dry roof, clear access' },
      { item: 'Before Photos', status: 'Pass', note: '2 photos captured' },
      { item: 'Panel Condition', status: 'Pass', note: 'No cracks or hotspots' },
      { item: 'Cleaning Completed', status: 'Pass', note: 'Soft brush + deionized water' },
      { item: 'Inverter Status Observation', status: 'Pass', note: 'Normal green indicator' },
      { item: 'Accessible Cable / Conduit Visual Inspection', status: 'Pass', note: 'Conduit intact' },
      { item: 'After Photos', status: 'Pass', note: '2 photos captured' },
      { item: 'Issues and Follow-up', status: 'Pass', note: 'No follow-up needed' },
      { item: 'Customer Confirmation', status: 'Confirmed', note: 'OTP #4821 verified' },
    ],
    auditLog: [
      { at: '17 Dec 2026 · 10:30 AM', actor: 'Admin', note: 'Reviewed & approved service report RPT-401.' },
    ],
  },
  {
    id: 'RPT-402',
    serviceId: 'SRV-305',
    customerName: 'Ritika Kapoor',
    customerMobile: '+91 98989 89898',
    propertyName: 'Kapoor Villa',
    category: 'Residential',
    panels: 8,
    technicianName: 'Karan Patel',
    serviceDate: '2026-12-16',
    submissionDate: '2026-12-16 · 03:45 PM',
    status: 'Safety Flagged',
    safetyFlag: true,
    quotationRequired: true,
    labourType: 'Chargeable electrical repair quotation required',
    panelObservations: '8 panels washed cleanly; no micro-cracks on glass.',
    inverterObservations: 'DC isolator shows intermittent arc warning; conduit sleeve damaged.',
    technicianNotes: 'Stopped live-side handling and flagged damaged DC conduit for supervisor.',
    recommendations: 'Replace 2m UV conduit and re-terminate MC4 connectors.',
    followUpRequirement: 'Supervisor inspection + chargeable repair quotation',
    customerAcknowledgement: 'Digital Signature + OTP #7190 captured at 03:40 PM',
    beforePhotos: [{ label: 'Kapoor Villa Pre-Wash.jpg', time: '03:06 PM' }],
    afterPhotos: [
      { label: 'Kapoor Villa Post-Wash.jpg', time: '03:32 PM' },
      { label: 'DC Conduit Damage Detail.jpg', time: '03:34 PM' },
    ],
    checklist: [
      { item: 'Site Safety', status: 'Issue', note: 'Damaged DC conduit insulation spotted' },
      { item: 'Before Photos', status: 'Pass', note: 'Uploaded' },
      { item: 'Panel Condition', status: 'Pass', note: 'Clean surface' },
      { item: 'Cleaning Completed', status: 'Pass', note: 'Completed safely' },
      { item: 'Inverter Status Observation', status: 'Issue', note: 'DC warning light' },
      { item: 'Accessible Cable / Conduit Visual Inspection', status: 'Issue', note: 'Split PVC conduit' },
      { item: 'After Photos', status: 'Pass', note: 'Uploaded' },
      { item: 'Issues and Follow-up', status: 'Issue', note: 'Safety flag + repair quotation' },
      { item: 'Customer Confirmation', status: 'Confirmed', note: 'Signature saved' },
    ],
    auditLog: [
      { at: '16 Dec 2026 · 04:00 PM', actor: 'Supervisor', note: 'Flagged safety issue for electrical repair quotation.' },
    ],
  },
  {
    id: 'RPT-403',
    serviceId: 'SRV-298',
    customerName: 'Ramesh Patel',
    customerMobile: '+91 98245 67890',
    propertyName: 'Surya Row House 7',
    category: 'Residential',
    panels: 15,
    technicianName: 'Mahesh Joshi',
    serviceDate: '2026-12-15',
    submissionDate: '2026-12-15 · 12:15 PM',
    status: 'Pending Review',
    safetyFlag: false,
    quotationRequired: false,
    labourType: 'Covered under Included Minor Maintenance (35 mins)',
    panelObservations: 'Bird droppings on Row 2 cleaned thoroughly.',
    inverterObservations: 'Fronius 8kW inverter displaying 5.8 kW normal feed.',
    technicianNotes: 'Water pressure normal; cleaned drainage channels.',
    recommendations: 'Install optional bird-spike deterrent on parapet edge.',
    followUpRequirement: 'None',
    customerAcknowledgement: 'Confirmed via Customer OTP #3104 at 12:10 PM',
    beforePhotos: [{ label: 'RowHouse Pre-Wash.jpg', time: '11:30 AM' }],
    afterPhotos: [{ label: 'RowHouse Post-Wash.jpg', time: '12:08 PM' }],
    checklist: [
      { item: 'Site Safety', status: 'Pass', note: 'Checked' },
      { item: 'Before Photos', status: 'Pass', note: 'Uploaded' },
      { item: 'Panel Condition', status: 'Pass', note: 'Good' },
      { item: 'Cleaning Completed', status: 'Pass', note: 'Completed' },
      { item: 'Inverter Status Observation', status: 'Pass', note: 'Normal' },
      { item: 'Accessible Cable / Conduit Visual Inspection', status: 'Pass', note: 'Intact' },
      { item: 'After Photos', status: 'Pass', note: 'Uploaded' },
      { item: 'Issues and Follow-up', status: 'Pass', note: 'None' },
      { item: 'Customer Confirmation', status: 'Confirmed', note: 'OTP verified' },
    ],
    auditLog: [],
  },
  {
    id: 'RPT-404',
    serviceId: 'SRV-294',
    customerName: 'Sanjay Kumar',
    customerMobile: '+91 90909 90909',
    propertyName: 'Shantiniketan Apt Terrace',
    category: 'Residential',
    panels: 10,
    technicianName: 'Karan Patel',
    serviceDate: '2026-12-05',
    submissionDate: '2026-12-05 · 09:55 AM',
    status: 'Correction Requested',
    safetyFlag: false,
    quotationRequired: false,
    labourType: 'Covered under Included Minor Maintenance',
    panelObservations: 'Elevated structure cleaned; light scale marks near frame.',
    inverterObservations: 'Polycab 5kW LED green.',
    technicianNotes: 'Uploaded initial post-wash frame; awaiting clearer inverter photo.',
    recommendations: 'Re-check frame edge on next visit.',
    followUpRequirement: 'Re-upload clearer after-service inverter photo.',
    customerAcknowledgement: 'Confirmed via Signature at 09:50 AM',
    beforePhotos: [{ label: 'Elevated Array Before.jpg', time: '09:05 AM' }],
    afterPhotos: [{ label: 'Elevated Array After.jpg', time: '09:48 AM' }],
    checklist: [
      { item: 'Site Safety', status: 'Pass', note: 'Checked' },
      { item: 'Before Photos', status: 'Pass', note: 'Uploaded' },
      { item: 'Panel Condition', status: 'Pass', note: 'Minor scale' },
      { item: 'Cleaning Completed', status: 'Pass', note: 'Completed' },
      { item: 'Inverter Status Observation', status: 'Issue', note: 'Photo blurry' },
      { item: 'Accessible Cable / Conduit Visual Inspection', status: 'Pass', note: 'OK' },
      { item: 'After Photos', status: 'Issue', note: 'Re-upload requested' },
      { item: 'Issues and Follow-up', status: 'Pass', note: 'None' },
      { item: 'Customer Confirmation', status: 'Confirmed', note: 'Signature verified' },
    ],
    auditLog: [
      {
        at: '06 Dec 2026 · 11:00 AM',
        actor: 'Admin',
        note: 'Requested technician correction for blurry inverter photo.',
        originalValue: 'Inverter Obs: Polycab 5kW ok | Tech Notes: Uploaded.',
      },
    ],
  },
];

const ServiceReports = () => {
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [drawerState, setDrawerState] = useState({
    reportId: null,
    initialTab: 'report'
  });
  const [correctionTarget, setCorrectionTarget] = useState(null);
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    actionType: null,
    report: null,
  });

  const selectedReport = useMemo(
    () => reports.find((r) => r.id === drawerState.reportId) || null,
    [reports, drawerState.reportId]
  );

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      if (q) {
        const matches =
          r.id.toLowerCase().includes(q) ||
          r.serviceId.toLowerCase().includes(q) ||
          r.customerName.toLowerCase().includes(q) ||
          r.propertyName.toLowerCase().includes(q) ||
          r.technicianName.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      return true;
    });
  }, [reports, searchQuery, statusFilter]);

  const paginatedReports = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredReports.slice(start, start + pageSize);
  }, [filteredReports, currentPage, pageSize]);

  const stats = useMemo(() => {
    const total = reports.length;
    const pendingReview = reports.filter((r) => r.status === 'Pending Review').length;
    const approved = reports.filter((r) => r.status === 'Approved').length;
    const flagged = reports.filter(
      (r) => r.status === 'Safety Flagged' || r.status === 'Correction Requested'
    ).length;
    return { total, pendingReview, approved, flagged };
  }, [reports]);

  const handleConfirmAction = (reason) => {
    const { actionType, report } = confirmState;
    if (!report) return;

    const today = '17 Dec 2026';
    setReports((prev) =>
      prev.map((r) => {
        if (r.id !== report.id) return r;
        if (actionType === 'approve') {
          return {
            ...r,
            status: 'Approved',
            auditLog: [
              {
                at: today,
                actor: 'Admin',
                note: reason ? `Approved report: ${reason}` : `Approved service report ${r.id}.`,
              },
              ...(r.auditLog || []),
            ],
          };
        }
        if (actionType === 'safety') {
          return {
            ...r,
            safetyFlag: true,
            status: 'Safety Flagged',
            followUpRequirement: reason || r.followUpRequirement,
            auditLog: [
              { at: today, actor: 'Admin', note: `Flagged safety issue: ${reason}` },
              ...(r.auditLog || []),
            ],
          };
        }
        if (actionType === 'quotation') {
          return {
            ...r,
            quotationRequired: true,
            followUpRequirement: `Quotation requested: ${reason}`,
            auditLog: [
              { at: today, actor: 'Admin', note: `Requested repair quotation: ${reason}` },
              ...(r.auditLog || []),
            ],
          };
        }
        return {
          ...r,
          followUpRequirement: `Follow-up job scheduled: ${reason}`,
          auditLog: [
            { at: today, actor: 'Admin', note: `Created follow-up job from report: ${reason}` },
            ...(r.auditLog || []),
          ],
        };
      })
    );
    setConfirmState({
      isOpen: false,
      actionType: null,
      report: null
    });
  };

  const handleSubmitCorrection = (reportId, payload) => {
    const today = '17 Dec 2026';
    setReports((prev) =>
      prev.map((r) => {
        if (r.id !== reportId) return r;
        const preservedOriginal = `Panel: "${r.panelObservations}" | Inverter: "${r.inverterObservations}" | Notes: "${r.technicianNotes}" | Recs: "${r.recommendations}"`;

        if (payload.mode === 'request_tech') {
          return {
            ...r,
            status: 'Correction Requested',
            auditLog: [
              {
                at: today,
                actor: 'Admin',
                note: `Requested technician re-submission: ${payload.auditReason}`,
                originalValue: preservedOriginal,
              },
              ...(r.auditLog || []),
            ],
          };
        }

        return {
          ...r,
          panelObservations: payload.panelObservations,
          inverterObservations: payload.inverterObservations,
          technicianNotes: payload.technicianNotes,
          recommendations: payload.recommendations,
          safetyFlag: payload.safetyFlag,
          quotationRequired: payload.quotationRequired,
          status: payload.safetyFlag ? 'Safety Flagged' : 'Approved',
          auditLog: [
            {
              at: today,
              actor: 'Admin (Audited Correction)',
              note: payload.auditReason,
              originalValue: preservedOriginal,
            },
            ...(r.auditLog || []),
          ],
        };
      })
    );
  };

  const handleExportCsv = () => {
    const headers = [
      'Report ID',
      'Service ID',
      'Customer Name',
      'Property Name',
      'Technician',
      'Service Date',
      'Submission Date',
      'Status',
    ];
    const rows = filteredReports.map((r) => [
      r.id,
      r.serviceId,
      `"${r.customerName}"`,
      `"${r.propertyName}"`,
      `"${r.technicianName}"`,
      r.serviceDate,
      `"${r.submissionDate}"`,
      r.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solar-care-service-reports.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'id',
      header: 'Report ID',
      className: 'font-bold text-slate-800 whitespace-nowrap',
    },
    {
      key: 'serviceId',
      header: 'Service ID',
      className: 'text-xs font-semibold text-slate-700 whitespace-nowrap',
    },
    {
      key: 'customerName',
      header: 'Customer Name',
      className: 'font-medium text-slate-800 whitespace-nowrap',
    },
    {
      key: 'propertyName',
      header: 'Property Name',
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
      key: 'serviceDate',
      header: 'Service Date',
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'submissionDate',
      header: 'Submission Date',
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
          menuWidthClass="min-w-[215px]"
          items={[
            {
              label: 'View Report',
              icon: Eye,
              tone: 'success',
              onClick: () => setDrawerState({
                reportId: row.id,
                initialTab: 'report'
              }),
            },
            {
              label: 'Review Photos',
              icon: Images,
              tone: 'info',
              onClick: () => setDrawerState({
                reportId: row.id,
                initialTab: 'photos'
              }),
            },
            {
              label: 'Approve Report',
              icon: CheckCircle2,
              tone: 'success',
              hidden: row.status === 'Approved',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'approve',
                  report: row
                }),
            },
            {
              label: 'Request Correction',
              icon: Edit3,
              tone: 'warning',
              divider: true,
              onClick: () => setCorrectionTarget(row),
            },
            {
              label: 'Flag Safety Issue',
              icon: ShieldAlert,
              tone: 'danger',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'safety',
                  report: row
                }),
            },
            {
              label: 'Create Follow-up Job',
              icon: FilePlus2,
              tone: 'info',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'followup',
                  report: row
                }),
            },
            {
              label: 'Request Quotation',
              icon: Receipt,
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  actionType: 'quotation',
                  report: row
                }),
            },
          ]}
        />
      ),
    },
  ];

  const confirmConfig = {
    approve: {
      variant: 'success',
      title: 'Approve Service Report',
      label: 'Approve Report',
      required: false,
      reasonLabel: 'Review Note (Optional)',
      placeholder: 'e.g. Photos and checklist verified',
    },
    safety: {
      variant: 'danger',
      title: 'Flag Safety Issue',
      label: 'Flag Safety Issue',
      required: true,
      reasonLabel: 'Safety / Fault Details',
      placeholder: 'Describe suspected electrical or structural hazard',
    },
    followup: {
      variant: 'info',
      title: 'Create Follow-up Job',
      label: 'Create Follow-up Job',
      required: true,
      reasonLabel: 'Follow-up Scope',
      placeholder: 'e.g. Schedule supervisor revisit for MC4 connector check',
    },
    quotation: {
      variant: 'warning',
      title: 'Request Chargeable Quotation',
      label: 'Request Quotation',
      required: true,
      reasonLabel: 'Repair / Spare Parts Scope',
      placeholder: 'e.g. Replace 2m UV conduit & damaged connector',
    },
  }[confirmState.actionType || 'approve'];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Service Reports"
        subtitle="Review technician checklists, before/after photos, customer OTP acknowledgements & audited corrections"
        actions={
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#00397F]" />
            <span>Export Reports</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Submitted Reports"
          value={stats.total}
          icon={ClipboardCheck}
        />
        <StatCard
          title="Pending Review"
          value={stats.pendingReview}
          icon={AlertTriangle}
        />
        <StatCard
          title="Approved Reports"
          value={stats.approved}
          icon={CheckCircle2}
        />
        <StatCard
          title="Safety / Correction"
          value={stats.flagged}
          icon={ShieldAlert}
        />
      </div>

      <DataTable
        columns={columns}
        data={paginatedReports}
        minTableWidth="min-w-[1180px]"
        emptyMessage="No service reports match the current filters."
        onRowClick={(row) => setDrawerState({
          reportId: row.id,
          initialTab: 'report'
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
                placeholder="Search by report ID, service ID, customer, property or technician..."
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by review status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Review Statuses</option>
                <option value="Pending Review">Pending Review</option>
                <option value="Approved">Approved</option>
                <option value="Correction Requested">Correction Requested</option>
                <option value="Safety Flagged">Safety Flagged</option>
              </select>
            </div>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: filteredReports.length,
          itemLabel: 'reports',
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedReport && (
        <ViewServiceReport
          key={`${selectedReport.id}-${drawerState.initialTab}`}
          report={selectedReport}
          initialTab={drawerState.initialTab}
          onClose={() => setDrawerState({
            reportId: null,
            initialTab: 'report'
          })}
          onApprove={(r) => setConfirmState({
            isOpen: true,
            actionType: 'approve',
            report: r
          })}
          onFlagSafety={(r) => setConfirmState({
            isOpen: true,
            actionType: 'safety',
            report: r
          })}
          onRequestCorrection={(r) => setCorrectionTarget(r)}
          onCreateFollowUp={(r) =>
            setConfirmState({
              isOpen: true,
              actionType: 'followup',
              report: r
            })
          }
          onRequestQuotation={(r) =>
            setConfirmState({
              isOpen: true,
              actionType: 'quotation',
              report: r
            })
          }
        />
      )}

      {correctionTarget && (
        <RequestCorrection
          key={correctionTarget.id}
          isOpen={Boolean(correctionTarget)}
          report={correctionTarget}
          onClose={() => setCorrectionTarget(null)}
          onSubmit={handleSubmitCorrection}
        />
      )}

      {confirmState.isOpen && (
        <ConfirmModel
          isOpen={confirmState.isOpen}
          onClose={() => setConfirmState({
            isOpen: false,
            actionType: null,
            report: null
          })}
          onConfirm={handleConfirmAction}
          variant={confirmConfig.variant}
          title={confirmConfig.title}
          description={
            confirmState.report
              ? `${confirmConfig.title} for ${confirmState.report.id} (${confirmState.report.customerName} · ${confirmState.report.propertyName}).`
              : ''
          }
          confirmLabel={confirmConfig.label}
          showReasonInput
          reasonRequired={confirmConfig.required}
          reasonLabel={confirmConfig.reasonLabel}
          reasonPlaceholder={confirmConfig.placeholder}
        />
      )}
    </div>
  );
};

export default ServiceReports;