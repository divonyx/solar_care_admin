import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  Building2, Compass,
  Download, Eye,
  Home, Layers,
  MapPin, Search,
  ShieldCheck,
  UserCheck, UserX,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import { getAddresses } from '../../../Redux/Services/addressServices';
import { updateCustomerAddressStatus } from '../../../Redux/Services/customerServices';
import ViewProperty from './ViewProperty';
import { useTranslation } from '../../../../i18n/languageContextValue';

const capitalize = (val, fallback = 'Active') => {
  if (!val) return fallback;
  const str = String(val);
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

const formatDate = (iso) => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const mapApiAddress = (item) => {
  const customer = item.customer || {};
  const gpsCoords =
    item.latitude !== null &&
      item.latitude !== undefined &&
      item.longitude !== null &&
      item.longitude !== undefined
      ? `${item.latitude}, ${item.longitude}`
      : '';

  const installations = Array.isArray(item.installations)
    ? item.installations.map((inst) => ({
      rawId: inst.id,
      id: `INST-${String(inst.id).padStart(3, '0')}`,
      installationName: inst.installation_name || `Installation #${inst.id}`,
      installationType: capitalize(inst.category, 'Residential'),
      panelCount: Number(inst.panel_count ?? 0),
      capacityKw: `${inst.capacity_kw ?? 0} kW`,
      status: capitalize(inst.status),
    }))
    : [];

  return {
    rawId: item.id,
    userId: item.user_id || customer.id || null,
    id: `PROP-${String(item.id).padStart(3, '0')}`,
    label: item.label || '',
    siteName: item.property_name || item.label || `Property #${item.id}`,
    propertyType: installations[0]?.installationType || item.label || 'Residential',
    customerId: customer.id || item.user_id ? `CUST-${String(customer.id || item.user_id).padStart(3, '0')}` : '—',
    customerName: customer.name || item.contact_person || '—',
    customerMobile: customer.phone || item.site_contact_number || '—',
    customerEmail: customer.email || '',
    address: item.full_address || '',
    locality: item.locality || '',
    landmark: item.landmark || '',
    city: item.city || '—',
    state: item.state || '',
    pinCode: item.pincode || '',
    serviceZone: item.service_zone || '',
    gpsCoords,
    latitude: item.latitude,
    longitude: item.longitude,
    contactPerson: item.contact_person || customer.name || '—',
    contactPhone: item.site_contact_number || customer.phone || '—',
    accessNotes: item.access_instructions || '',
    isDefault: Boolean(item.is_default),
    status: capitalize(item.status),
    createdAt: formatDate(item.created_at),
    installations,
    hasEmbeddedInstallations: Array.isArray(item.installations),
    auditLog: [],
  };
};

const Properties = () => {
  const { t } = useTranslation();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    total_pages: 1,
  });

  const [viewState, setViewState] = useState({
    propertyId: null,
    initialTab: 'details',
  });
  const [refreshKey, setRefreshKey] = useState(0);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    property: null,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchAddressesList = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getAddresses(
          {
            page: currentPage,
            limit: pageSize,
            search: debouncedSearch,
            status: statusFilter,
          },
          controller.signal
        );

        const rows = Array.isArray(res?.data) ? res.data.map(mapApiAddress) : [];
        setProperties(rows);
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
        const msg = err.response?.data?.message || err.message || t('properties.loadFailed');
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchAddressesList();
    return () => controller.abort();
  }, [currentPage, pageSize, debouncedSearch, statusFilter, refreshKey, t]);

  const selectedProperty = useMemo(
    () => properties.find((p) => p.id === viewState.propertyId) || null,
    [properties, viewState.propertyId]
  );

  const stats = useMemo(() => {
    const total = pagination.total || properties.length;
    const active = properties.filter((p) => p.status === 'Active').length;
    const defaultAddresses = properties.filter((p) => p.isDefault).length;
    const uniqueZones = new Set(properties.map((p) => p.serviceZone).filter(Boolean)).size;
    return { total, active, defaultAddresses, uniqueZones };
  }, [properties, pagination.total]);

  const handleConfirmStatus = async (reason) => {
    const { property } = confirmState;
    if (!property) return;

    const apiStatus = property.status === 'Inactive' ? 'active' : 'inactive';
    setStatusUpdating(true);
    try {
      const res = await updateCustomerAddressStatus(property.rawId, apiStatus);
      const nextStatus = capitalize(res?.data?.status || apiStatus);
      const note =
        reason ||
        (apiStatus === 'inactive'
          ? 'Deactivated property; historical installations preserved.'
          : 'Reactivated property.');

      setProperties((prev) =>
        prev.map((p) =>
          p.id === property.id
            ? {
              ...p,
              status: nextStatus,
              auditLog: [
                { at: formatDate(new Date().toISOString()), actor: 'Admin', note },
                ...(p.auditLog || []),
              ],
            }
            : p
        )
      );
      toast.success(res?.message || `${t('properties.statusUpdatedPrefix')} ${nextStatus}.`);
      setConfirmState({ isOpen: false, property: null });
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('properties.statusUpdateFailed');
      toast.error(msg);
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Property ID',
      'Property Name',
      'Label',
      'Customer Name',
      'Service Zone',
      'City',
      'State',
      'PIN Code',
      'Address',
      'Status',
    ];
    const rows = properties.map((p) => [
      p.id,
      `"${p.siteName}"`,
      `"${p.label}"`,
      `"${p.customerName}"`,
      `"${p.serviceZone}"`,
      p.city,
      p.state,
      p.pinCode,
      `"${p.address}, ${p.locality}, ${p.city} - ${p.pinCode}"`,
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
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${query}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const columns = [
    {
      key: 'id',
      header: t('properties.colPropertyId'),
      className: 'font-semibold text-slate-700 whitespace-nowrap',
    },
    {
      key: 'siteName',
      header: t('properties.colPropertyName'),
      render: (row) => (
        <div className="min-w-[175px]">
          <div className="font-semibold text-slate-800">{row.siteName}</div>
          <div className="flex flex-wrap items-center gap-1 mt-0.5">
            {row.label && (
              <span className="text-[10px] font-medium text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                {row.label}
              </span>
            )}
            {row.isDefault && (
              <span className="text-[10px] font-semibold text-[#00397F] bg-blue-50 px-1.5 py-0.5 rounded">
                {t('properties.defaultBadge')}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'customerName',
      header: t('properties.colCustomerName'),
      render: (row) => (
        <div className="min-w-[140px]">
          <div className="font-medium text-slate-800">{row.customerName}</div>
          <div className="text-[11px] text-slate-400">
            {row.customerId}
            {row.customerMobile && row.customerMobile !== '—' ? ` · ${row.customerMobile}` : ''}
          </div>
        </div>
      ),
    },
    {
      key: 'serviceZone',
      header: t('properties.colServiceZone'),
      render: (row) => (
        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap bg-sky-50 text-sky-700">
          {row.serviceZone || row.locality || '—'}
        </span>
      ),
    },
    {
      key: 'city',
      header: t('properties.colCity'),
      className: 'text-slate-600 whitespace-nowrap',
    },
    {
      key: 'address',
      header: t('properties.colAddress'),
      render: (row) => (
        <div className="min-w-[200px] max-w-[260px]">
          <div className="text-xs text-slate-700 truncate">{row.address || '—'}</div>
          <div className="text-[11px] text-slate-400 truncate">
            {row.locality ? `${row.locality}, ` : ''}
            {row.city}
            {row.pinCode ? ` - ${row.pinCode}` : ''}
          </div>
        </div>
      ),
    },
    {
      key: 'installations',
      header: t('properties.colInstallations'),
      align: 'center',
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setViewState({ propertyId: row.id, initialTab: 'installations' });
          }}
          className="inline-flex items-center gap-1 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#00397F] px-2.5 py-0.5 text-xs font-semibold transition-colors cursor-pointer"
          title={t('properties.viewLinkedTitle')}
        >
          <Layers className="w-3 h-3" />
          <span>{row.hasEmbeddedInstallations ? row.installations.length : t('properties.viewBtn')}</span>
        </button>
      ),
    },
    {
      key: 'status',
      header: t('properties.colStatus'),
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: t('common.actions'),
      align: 'center',
      render: (row) => (
        <ActionMenu
          label={`${t('common.actions')} - ${row.siteName}`}
          items={[
            {
              label: t('properties.viewProperty'),
              icon: Eye,
              tone: 'success',
              onClick: () =>
                setViewState({
                  propertyId: row.id,
                  initialTab: 'details',
                }),
            },
            {
              label: t('properties.viewMapLocation'),
              icon: Compass,
              tone: 'warning',
              onClick: () => openMap(row),
            },
            {
              label: row.status === 'Inactive' ? t('properties.activateProperty') : t('properties.deactivateProperty'),
              icon: row.status === 'Inactive' ? UserCheck : UserX,
              tone: row.status === 'Inactive' ? 'success' : 'danger',
              divider: true,
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  property: row,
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
        title={t('properties.title')}
        subtitle={t('properties.subtitle')}
        actions={
          <div
            role="tablist"
            aria-label={t('properties.switchAria')}
            className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1 gap-1"
          >
            <Link
              to="/properties"
              role="tab"
              aria-selected="true"
              className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors bg-[#00397F] text-white shadow-xs"
            >
              {t('properties.tabProperties')}
            </Link>
            <Link
              to="/installations"
              role="tab"
              aria-selected="false"
              className="px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors text-slate-600 hover:text-slate-900 hover:bg-white/80"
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
          title={t('properties.totalProperties')}
          value={stats.total}
          icon={Building2}
        />
        <StatCard
          title={t('properties.activeProperties')}
          value={stats.active}
          icon={ShieldCheck}
        />
        <StatCard
          title={t('properties.defaultAddresses')}
          value={stats.defaultAddresses}
          icon={Home}
        />
        <StatCard
          title={t('properties.serviceZones')}
          value={stats.uniqueZones}
          icon={MapPin}
        />
      </div>

      <DataTable
        columns={columns}
        data={properties}
        loading={loading}
        loadingText={t('properties.loadingList')}
        minTableWidth="min-w-[1060px]"
        emptyMessage={t('properties.emptyMessage')}
        onRowClick={(row) =>
          setViewState({
            propertyId: row.id,
            initialTab: 'details',
          })
        }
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
                placeholder={t('properties.searchPlaceholder')}
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
              <select
                aria-label={t('properties.filterByStatus')}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-[13px] font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">{t('properties.allStatus')}</option>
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
          onClose={() =>
            setViewState({
              propertyId: null,
              initialTab: 'details',
            })
          }
        />
      )}

      {confirmState.isOpen && (
        <ConfirmModel
          isOpen={confirmState.isOpen}
          onClose={() =>
            setConfirmState({
              isOpen: false,
              property: null,
            })
          }
          onConfirm={handleConfirmStatus}
          loading={statusUpdating}
          variant={isReactivate ? 'success' : 'warning'}
          title={isReactivate ? t('properties.activateProperty') : t('properties.deactivateProperty')}
          description={
            confirmTarget
              ? isReactivate
                ? `${t('properties.activateDescPrefix')} ${confirmTarget.siteName} (${confirmTarget.id}).`
                : `${t('properties.deactivateDescPrefix')} ${confirmTarget.siteName} (${confirmTarget.id}). ${t('properties.deactivateDescSuffix')}`
              : ''
          }
          confirmLabel={isReactivate ? t('properties.activate') : t('properties.deactivate')}
          showReasonInput
          reasonLabel={t('properties.auditReason')}
          reasonPlaceholder={t('properties.reasonPlaceholder')}
        />
      )}
    </div>
  );
};

export default Properties;