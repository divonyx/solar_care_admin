import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  Eye, ShieldAlert,
  Images, Search,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import { getServices } from '../../../Redux/Services/bookingServices';
import { mapApiService } from '../Booking/serviceHelpers';
import ViewBooking from '../Booking/ViewBooking';
import { useTranslation } from '../../../../i18n/languageContextValue';

const ServiceReports = () => {
  const { t } = useTranslation();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [safetyFilter, setSafetyFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
    total_pages: 1,
  });
  const [selectedServiceId, setSelectedServiceId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const controller = new AbortController();

    const loadCompletedReports = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getServices(
          {
            page: currentPage,
            limit: pageSize,
            search: debouncedSearch,
            status: 'completed',
          },
          controller.signal
        );

        const rows = Array.isArray(res?.data) ? res.data.map(mapApiService) : [];
        setReports(rows);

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
        const msg = err.response?.data?.message || err.message || t('serviceReports.loadFailed');
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadCompletedReports();
    return () => controller.abort();
  }, [currentPage, pageSize, debouncedSearch, t]);

  const displayedReports = useMemo(() => {
    if (safetyFilter === 'Flagged') {
      return reports.filter((r) => r.report.safetyFlag);
    }
    if (safetyFilter === 'Clean') {
      return reports.filter((r) => !r.report.safetyFlag);
    }
    return reports;
  }, [reports, safetyFilter]);

  const selectedService = useMemo(
    () => reports.find((r) => r.rawId === selectedServiceId) || null,
    [reports, selectedServiceId]
  );

  const stats = useMemo(() => {
    const total = pagination.total || reports.length;
    const withPhotos = reports.filter(
      (r) => r.report.beforePhotos.length > 0 || r.report.afterPhotos.length > 0
    ).length;
    const acknowledged = reports.filter((r) => r.report.customerAcknowledged).length;
    const flagged = reports.filter((r) => r.report.safetyFlag).length;
    return { total, withPhotos, acknowledged, flagged };
  }, [reports, pagination.total]);

  const handleExportCsv = () => {
    const headers = [
      'Service ID',
      'Customer',
      'Property',
      'Technician',
      'Completed At',
      'Checklist Count',
      'Before Photos',
      'After Photos',
      'Safety Flag',
      'Inspection Notes',
    ];
    const rows = displayedReports.map((r) => [
      r.id,
      `"${r.customerName}"`,
      `"${r.siteName}"`,
      `"${r.technicianName}"`,
      `"${r.report.completedAt || ''}"`,
      r.report.checklist.length,
      r.report.beforePhotos.length,
      r.report.afterPhotos.length,
      r.report.safetyFlag ? 'Yes' : 'No',
      `"${(r.report.inspectionNotes || '').replace(/"/g, '""')}"`,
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
      header: t('serviceReports.colServiceId'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="font-bold text-slate-800">{row.id}</div>
          <div className="text-[11px] text-slate-400">{t('serviceReports.monthLabel')} {row.monthIndex}/12</div>
        </div>
      ),
    },
    {
      key: 'customerName',
      header: t('serviceReports.colCustomer'),
      render: (row) => (
        <div className="min-w-[140px]">
          <div className="font-medium text-slate-800">{row.customerName}</div>
          <div className="text-[11px] text-slate-400">{row.customerMobile}</div>
        </div>
      ),
    },
    {
      key: 'siteName',
      header: t('serviceReports.colProperty'),
      render: (row) => (
        <div className="min-w-[160px] max-w-[220px]">
          <div className="text-xs font-medium text-slate-800 truncate">{row.siteName}</div>
          <div className="text-[11px] text-slate-400">{row.panels} {t('serviceReports.panelsShort')}</div>
        </div>
      ),
    },
    {
      key: 'technicianName',
      header: t('serviceReports.colTechnician'),
      className: 'text-xs font-medium text-slate-700 whitespace-nowrap',
    },
    {
      key: 'completedAt',
      header: t('serviceReports.colCompletedOn'),
      render: (row) => (
        <span className="text-xs text-slate-600 whitespace-nowrap">
          {row.report.completedAt || row.updatedAt || '—'}
        </span>
      ),
    },
    {
      key: 'photos',
      header: t('serviceReports.colPhotos'),
      align: 'center',
      render: (row) => (
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 text-[#00397F] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap">
          <Images className="w-3 h-3" />
          {row.report.beforePhotos.length} / {row.report.afterPhotos.length}
        </span>
      ),
    },
    {
      key: 'notes',
      header: t('serviceReports.colInspectionNotes'),
      render: (row) => (
        <span className="text-xs text-slate-600 line-clamp-2 max-w-[240px]">
          {row.report.inspectionNotes || '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: t('serviceReports.colSafetyStatus'),
      render: (row) => (
        <StatusBadge
          status={row.report.safetyFlag ? 'Safety Flagged' : 'Completed'}
        />
      ),
    },
    {
      key: 'actions',
      header: t('common.actions'),
      align: 'center',
      render: (row) => (
        <ActionMenu
          label={`${t('common.actions')} - ${row.id}`}
          items={[
            {
              label: t('serviceReports.viewReportPhotos'),
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedServiceId(row.rawId),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('serviceReports.title')}
        subtitle={t('serviceReports.subtitle')}
        actions={
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#00397F]" />
            <span>{t('common.export')}</span>
          </button>
        }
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
          title={t('serviceReports.completedReports')}
          value={stats.total}
          icon={ClipboardCheck}
        />
        <StatCard
          title={t('serviceReports.reportsWithPhotos')}
          value={stats.withPhotos}
          icon={Images}
        />
        <StatCard
          title={t('serviceReports.customerAcknowledged')}
          value={stats.acknowledged}
          icon={CheckCircle2}
        />
        <StatCard
          title={t('serviceReports.safetyFlagged')}
          value={stats.flagged}
          icon={ShieldAlert}
        />
      </div>

      <DataTable
        columns={columns}
        data={displayedReports}
        loading={loading}
        loadingText={t('serviceReports.loadingList')}
        minTableWidth="min-w-[1080px]"
        emptyMessage={t('serviceReports.emptyMessage')}
        onRowClick={(row) => setSelectedServiceId(row.rawId)}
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
                placeholder={t('serviceReports.searchPlaceholder')}
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label={t('serviceReports.filterBySafety')}
                value={safetyFilter}
                onChange={(e) => setSafetyFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">{t('serviceReports.allReports')}</option>
                <option value="Flagged">{t('serviceReports.safetyFlagged')}</option>
                <option value="Clean">{t('serviceReports.noSafetyIssues')}</option>
              </select>
            </div>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: safetyFilter === 'All' ? pagination.total : displayedReports.length,
          itemLabel: 'reports',
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedService && (
        <ViewBooking
          key={selectedService.rawId}
          booking={selectedService}
          initialTab="report"
          onClose={() => setSelectedServiceId(null)}
        />
      )}
    </div>
  );
};

export default ServiceReports;