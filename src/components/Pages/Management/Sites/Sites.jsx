import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  Download, Eye,
  Home, Layers,
  Search, Sun,
  ShieldCheck,
  UserCheck, UserX,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import { getInstallations } from '../../../Redux/Services/installationServices';
import { updateCustomerInstallationStatus } from '../../../Redux/Services/customerServices';
import { resolveMediaUrl } from '../../../../utils/auth';
import ViewSite from './ViewSite';
import { useTranslation } from '../../../../i18n/languageContextValue';

const capitalize = (val, fallback = 'Active') => {
  if (!val) return fallback;
  const str = String(val);
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

const getFilename = (pathOrUrl, fallback = 'file') => {
  if (!pathOrUrl) return fallback;
  const parts = String(pathOrUrl).split('/');
  return parts[parts.length - 1] || fallback;
};

const buildMediaItems = (paths = [], urls = [], fallbackLabel = 'Media') => {
  const source = Array.isArray(paths) && paths.length > 0 ? paths : Array.isArray(urls) ? urls : [];
  return source.map((entry, idx) => {
    const resolvedUrl = resolveMediaUrl(entry || urls?.[idx]);
    return {
      name: getFilename(entry, `${fallbackLabel} ${idx + 1}`),
      url: resolvedUrl,
      caption: `${fallbackLabel} #${idx + 1}`,
      type: 'Uploaded File',
    };
  });
};

const mapApiInstallation = (item) => {
  const customer = item.customer || {};
  const address = item.address || {};
  const propertyAddress = [address.locality, address.city, address.state]
    .filter(Boolean)
    .join(', ');

  return {
    rawId: item.id,
    id: `INST-${String(item.id).padStart(3, '0')}`,
    installationName: item.installation_name || `Installation #${item.id}`,
    customerRawId: customer.id || item.user_id || null,
    customerId:
      customer.id || item.user_id
        ? `CUST-${String(customer.id || item.user_id).padStart(3, '0')}`
        : '—',
    customerName: customer.name || '—',
    customerMobile: customer.phone || '—',
    propertyRawId: address.id || item.address_id || null,
    propertyId:
      address.id || item.address_id
        ? `PROP-${String(address.id || item.address_id).padStart(3, '0')}`
        : '—',
    propertyName: address.property_name || address.label || item.installation_name || '—',
    propertyAddress,
    installationType: capitalize(item.category, 'Residential'),
    panelCount: Number(item.panel_count ?? 0),
    capacityKw: `${item.capacity_kw ?? 0} kW`,
    capacityKwNumber: Number(item.capacity_kw ?? 0),
    panelBrand: item.panel_make_model || '—',
    panelModel: '',
    inverterMake: item.inverter_make_model || '—',
    installationDate: item.installation_date || '—',
    roofType: item.roof_site_type || '—',
    accessNotes: item.access_notes || '',
    subscriptionId: item.subscription_id || '',
    status: capitalize(item.status),
    photos: buildMediaItems(item.photos, item.photo_urls, 'Installation Photo'),
    documents: buildMediaItems(item.documents, item.document_urls, 'Document'),
    estimatedPricing: item.estimated_pricing || null,
    pendingPanelRequest: null,
    contractAdjustments: [],
    auditLog: [],
  };
};

const Sites = () => {
  const { t } = useTranslation();
  const [installations, setInstallations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    total_pages: 1,
  });

  const [selectedId, setSelectedId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    installation: null,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchInstallationsList = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getInstallations(
          {
            page: currentPage,
            limit: pageSize,
            search: debouncedSearch,
            category: typeFilter,
            status: statusFilter,
          },
          controller.signal
        );

        const rows = Array.isArray(res?.data) ? res.data.map(mapApiInstallation) : [];
        setInstallations(rows);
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
        const msg = err.response?.data?.message || err.message || t('installations.loadFailed');
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchInstallationsList();
    return () => controller.abort();
  }, [currentPage, pageSize, debouncedSearch, typeFilter, statusFilter, refreshKey, t]);

  const selectedInstallation = useMemo(
    () => installations.find((inst) => inst.id === selectedId) || null,
    [installations, selectedId]
  );

  const stats = useMemo(() => {
    const totalSystems = pagination.total || installations.length;
    const totalPanels = installations.reduce((sum, inst) => sum + inst.panelCount, 0);
    const residentialCount = installations.filter(
      (inst) => inst.installationType === 'Residential'
    ).length;
    const activeSystems = installations.filter((inst) => inst.status === 'Active').length;
    return { totalSystems, totalPanels, residentialCount, activeSystems };
  }, [installations, pagination.total]);

  const handlePanelChangeDecision = (installationId, approved, reviewNote) => {
    const today = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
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

  const handleConfirmStatus = async (reason) => {
    const { installation } = confirmState;
    if (!installation) return;

    const apiStatus = installation.status === 'Inactive' ? 'active' : 'inactive';
    setStatusUpdating(true);
    try {
      const res = await updateCustomerInstallationStatus(installation.rawId, apiStatus);
      const nextStatus = capitalize(res?.data?.status || apiStatus);
      const note =
        reason ||
        (apiStatus === 'inactive'
          ? 'Deactivated solar installation record.'
          : 'Reactivated solar installation.');
      const today = new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });

      setInstallations((prev) =>
        prev.map((inst) =>
          inst.id === installation.id
            ? {
              ...inst,
              status: nextStatus,
              auditLog: [{ at: today, actor: 'Admin', note }, ...(inst.auditLog || [])],
            }
            : inst
        )
      );
      toast.success(res?.message || `${t('installations.statusUpdatedPrefix')} ${nextStatus}.`);
      setConfirmState({ isOpen: false, installation: null });
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      const msg =
        err.response?.data?.message || err.message || t('installations.statusUpdateFailed');
      toast.error(msg);
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Installation ID',
      'Installation Name',
      'Customer Name',
      'Property Name',
      'Installation Type',
      'Panel Count',
      'Capacity (kW)',
      'Panel Make / Model',
      'Inverter Make / Model',
      'Installation Date',
      'Status',
    ];
    const rows = installations.map((inst) => [
      inst.id,
      `"${inst.installationName}"`,
      `"${inst.customerName}"`,
      `"${inst.propertyName}"`,
      inst.installationType,
      inst.panelCount,
      inst.capacityKw,
      `"${inst.panelBrand}"`,
      `"${inst.inverterMake}"`,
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
      header: t('installations.colInstallationId'),
      render: (row) => (
        <div className="whitespace-nowrap">
          <div className="font-semibold text-slate-700">{row.id}</div>
          <div className="text-[11px] text-slate-400 truncate max-w-[140px]">
            {row.installationName}
          </div>
        </div>
      ),
    },
    {
      key: 'customerName',
      header: t('installations.colCustomerName'),
      render: (row) => (
        <div className="min-w-[140px]">
          <div className="font-medium text-slate-800">{row.customerName}</div>
          <div className="text-[11px] text-slate-400">{row.customerId}</div>
        </div>
      ),
    },
    {
      key: 'propertyName',
      header: t('installations.colPropertyName'),
      render: (row) => (
        <div className="min-w-[165px]">
          <div className="font-semibold text-slate-800">{row.propertyName}</div>
          <div className="text-[11px] text-slate-400">
            {row.propertyId}
            {row.propertyAddress ? ` · ${row.propertyAddress}` : ''}
          </div>
        </div>
      ),
    },
    {
      key: 'installationType',
      header: t('installations.colType'),
      render: (row) => (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${row.installationType === 'Industrial'
            ? 'bg-violet-50 text-violet-700'
            : 'bg-sky-50 text-sky-700'
            }`}
        >
          {row.installationType === 'Industrial' ? t('common.industrial') : t('common.residential')}
        </span>
      ),
    },
    {
      key: 'panelCount',
      header: t('installations.colPanelCount'),
      align: 'center',
      render: (row) => (
        <div className="inline-flex flex-col items-center">
          <span className="font-bold text-slate-800">{row.panelCount}</span>
          {row.estimatedPricing && (
            <span className="text-[10.5px] text-slate-400 whitespace-nowrap">
              ₹{row.estimatedPricing.estimated_monthly_amount}/mo
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'capacityKw',
      header: t('installations.colCapacity'),
      className: 'font-semibold text-sky-700 whitespace-nowrap',
    },
    {
      key: 'panelBrand',
      header: t('installations.colPanelMake'),
      render: (row) => (
        <div className="min-w-[140px]">
          <div className="text-xs font-medium text-slate-800">{row.panelBrand}</div>
          {row.inverterMake && row.inverterMake !== '—' && (
            <div className="text-[11px] text-slate-400">{row.inverterMake}</div>
          )}
        </div>
      ),
    },
    {
      key: 'installationDate',
      header: t('installations.colInstallationDate'),
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'status',
      header: t('installations.colStatus'),
      render: (row) => <StatusBadge status={row.status} />,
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
              label: t('installations.viewInstallation'),
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedId(row.id),
            },
            {
              label:
                row.status === 'Inactive' ? t('installations.activateInstallation') : t('installations.deactivateInstallation'),
              icon: row.status === 'Inactive' ? UserCheck : UserX,
              tone: row.status === 'Inactive' ? 'success' : 'danger',
              divider: true,
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  installation: row,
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
        title={t('installations.title')}
        subtitle={t('installations.subtitle')}
        actions={
          <div
            role="tablist"
            aria-label={t('properties.switchAria')}
            className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1 gap-1"
          >
            <Link
              to="/properties"
              role="tab"
              aria-selected="false"
              className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors text-slate-600 hover:text-slate-900 hover:bg-white/80"
            >
              {t('properties.tabProperties')}
            </Link>
            <Link
              to="/installations"
              role="tab"
              aria-selected="true"
              className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors bg-[#00397F] text-white shadow-xs"
            >
              {t('properties.tabInstallations')}
            </Link>
          </div>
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
          title={t('installations.totalInstallations')}
          value={stats.totalSystems}
          icon={Sun}
        />
        <StatCard
          title={t('installations.totalPanels')}
          value={stats.totalPanels}
          icon={Layers}
        />
        <StatCard
          title={t('installations.residentialSystems')}
          value={stats.residentialCount}
          icon={Home}
        />
        <StatCard
          title={t('installations.activeSystems')}
          value={stats.activeSystems}
          icon={ShieldCheck}
        />
      </div>

      <DataTable
        columns={columns}
        data={installations}
        loading={loading}
        loadingText={t('installations.loadingList')}
        minTableWidth="min-w-[1140px]"
        emptyMessage={t('installations.emptyMessage')}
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
                placeholder={t('installations.searchPlaceholder')}
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
              <select
                aria-label={t('installations.filterByType')}
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">{t('installations.allTypes')}</option>
                <option value="Residential">{t('common.residential')}</option>
                <option value="Industrial">{t('common.industrial')}</option>
              </select>

              <select
                aria-label={t('installations.filterByStatus')}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">{t('installations.allStatus')}</option>
                <option value="Active">{t('common.active')}</option>
                <option value="Inactive">{t('common.inactive')}</option>
              </select>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-[13px] font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#00397F]" />
                <span>{t('common.export')}</span>
              </button>
            </div>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: pagination.total,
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
          onPanelChangeDecision={handlePanelChangeDecision}
        />
      )}

      {confirmState.isOpen && (
        <ConfirmModel
          isOpen={confirmState.isOpen}
          onClose={() =>
            setConfirmState({
              isOpen: false,
              installation: null,
            })
          }
          onConfirm={handleConfirmStatus}
          loading={statusUpdating}
          variant={isReactivate ? 'success' : 'warning'}
          title={isReactivate ? t('installations.activateInstallation') : t('installations.deactivateInstallation')}
          description={
            confirmTarget
              ? isReactivate
                ? `${t('installations.activateDescPrefix')} ${confirmTarget.id} ${t('installations.atLabel')} ${confirmTarget.propertyName}.`
                : `${t('installations.deactivateDescPrefix')} ${confirmTarget.id} ${t('installations.atLabel')} ${confirmTarget.propertyName}. ${t('installations.deactivateDescSuffix')}`
              : ''
          }
          confirmLabel={isReactivate ? t('installations.activate') : t('installations.deactivate')}
          showReasonInput
          reasonLabel={t('installations.auditReason')}
          reasonPlaceholder={t('installations.reasonPlaceholder')}
        />
      )}
    </div>
  );
};

export default Sites;