import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Building2,
  ExternalLink,
  Info, KeyRound,
  MapPin, Phone,
  Sun, User,
} from 'lucide-react';
import Loader from '../../../UI/Loader';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';
import { getCustomerInstallations } from '../../../Redux/Services/customerServices';

const capitalize = (val, fallback = 'Active') => {
  if (!val) return fallback;
  const str = String(val);
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

const ViewProperty = ({ property, initialTab = 'details', onClose }) => {
  const [drawerTab, setDrawerTab] = useState(initialTab);
  const [linkedInstallations, setLinkedInstallations] = useState(
    Array.isArray(property?.installations) ? property.installations : []
  );
  const [instLoading, setInstLoading] = useState(false);
  const navigate = useNavigate();

  const userId = property?.userId;
  const addressRawId = property?.rawId;

  useEffect(() => {
    if (!userId || !addressRawId) return;
    const controller = new AbortController();

    const loadLinkedInstallations = async () => {
      setInstLoading(true);
      try {
        const res = await getCustomerInstallations(userId, controller.signal);
        const rows = Array.isArray(res?.data) ? res.data : [];
        const matched = rows
          .filter((inst) => Number(inst.address_id) === Number(addressRawId))
          .map((inst) => ({
            rawId: inst.id,
            id: `INST-${String(inst.id).padStart(3, '0')}`,
            installationName: inst.installation_name || `Installation #${inst.id}`,
            installationType: capitalize(inst.category, 'Residential'),
            panelCount: Number(inst.panel_count ?? 0),
            capacityKw: `${inst.capacity_kw ?? 0} kW`,
            panelMakeModel: inst.panel_make_model || '',
            status: capitalize(inst.status),
          }));
        setLinkedInstallations(matched);
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
      } finally {
        if (!controller.signal.aborted) {
          setInstLoading(false);
        }
      }
    };

    loadLinkedInstallations();
    return () => controller.abort();
  }, [userId, addressRawId]);

  if (!property) return null;

  const mapQuery = encodeURIComponent(
    property.gpsCoords || `${property.address}, ${property.city}, ${property.state}`
  );
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  return (
    <SideModel
      isOpen={Boolean(property)}
      onClose={onClose}
      size="xl"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200/80 text-[#00397F] flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {property.siteName}
              </h2>
              <StatusBadge status={property.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {property.id}
              {property.label ? ` · ${property.label}` : ''} · {property.city}
              {property.state ? `, ${property.state}` : ''}
            </p>
          </div>
        </div>
      }
      headerActions={
        <div className="flex items-center gap-2">
          <a
            href={mapUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-sky-700"
          >
            <span className="hidden sm:inline">View Map</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      }
    >
      <div className="flex flex-col h-full">
        <div className="px-5 pt-2 border-b border-slate-200 flex items-center gap-5 overflow-x-auto bg-white shrink-0">
          {[
            {
              key: 'details',
              label: 'Property & Location',
            },
            {
              key: 'installations',
              label: `Linked Installations (${linkedInstallations.length})`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setDrawerTab(tab.key)}
              className={`py-2.5 text-xs sm:text-[13px] font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${drawerTab === tab.key
                ? 'border-[#00397F] text-[#00397F]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F8FAFC]">
          {drawerTab === 'details' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#00397F]" />
                  Property Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block">Property / Site Name</span>
                    <span className="font-semibold text-slate-800">{property.siteName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Address Label</span>
                    <span className="font-semibold text-slate-800">
                      {property.label || property.propertyType || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Service Zone</span>
                    <span className="font-semibold text-slate-800">
                      {property.serviceZone || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Default Address Status</span>
                    <span className="font-semibold text-slate-800">
                      {property.isDefault ? 'Default Customer Address' : 'Secondary Property'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Property Status</span>
                    <div className="mt-0.5">
                      <StatusBadge status={property.status} />
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Added On</span>
                    <span className="font-semibold text-slate-800">{property.createdAt || '—'}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#00397F]" />
                  Owner / Customer Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block">Owner Name</span>
                    <span className="font-semibold text-slate-800">{property.customerName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Customer ID</span>
                    <span className="font-semibold text-slate-800">{property.customerId}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Owner Mobile</span>
                    <span className="font-semibold text-slate-800">{property.customerMobile}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#00397F]" />
                    Address & Map Location
                  </h3>
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800"
                  >
                    <span>View Map Location</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="sm:col-span-2">
                    <span className="text-slate-400 block">Full Address</span>
                    <span className="font-semibold text-slate-800">
                      {property.address || '—'}
                      {property.locality ? `, ${property.locality}` : ''}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">City, State, PIN Code</span>
                    <span className="font-semibold text-slate-800">
                      {[property.city, property.state].filter(Boolean).join(', ')}
                      {property.pinCode ? ` - ${property.pinCode}` : ''}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Landmark</span>
                    <span className="font-semibold text-slate-800">{property.landmark || '—'}</span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-400 block">GPS / Map Coordinates</span>
                    <span className="font-semibold text-slate-800">
                      {property.gpsCoords || '—'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                  Site Contact & Access Instructions
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block">Contact Person</span>
                    <span className="font-semibold text-slate-800">{property.contactPerson}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Site Contact Number</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-[#00397F]" />
                      {property.contactPhone}
                    </span>
                  </div>
                  <div className="sm:col-span-2 pt-2 border-t border-slate-100">
                    <span className="text-slate-400 block">Access Instructions</span>
                    <p className="font-medium text-slate-700 mt-0.5 leading-relaxed">
                      {property.accessNotes || 'No special site access instructions recorded.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {drawerTab === 'installations' && (
            <div className="space-y-3">
              <div className="rounded-xl border border-slate-200/80 bg-slate-100/70 px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs text-slate-600">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <span>
                    Property records the service location. Technical specs (panel brand/model,
                    inverter, documents &amp; photos) are managed in Solar Installations.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose?.();
                    navigate('/installations');
                  }}
                  className="shrink-0 font-semibold text-[#00397F] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Open Module →
                </button>
              </div>

              {instLoading && (
                <div className="bg-white rounded-xl border border-slate-200/80 px-3.5 py-2.5">
                  <Loader
                    variant="inline"
                    size="sm"
                    text="Fetching linked solar installations..."
                  />
                </div>
              )}

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  Linked Solar Installations ({linkedInstallations.length})
                </h3>
                {!instLoading && linkedInstallations.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200/80 p-5 text-center text-xs text-slate-500">
                    No solar installations linked to this property yet.
                  </div>
                ) : (
                  linkedInstallations.map((inst) => (
                    <div
                      key={inst.id}
                      className="bg-white rounded-xl border border-slate-200/80 p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-800">
                            {inst.installationName || inst.id}
                          </span>
                          <StatusBadge status={inst.status || 'Active'} />
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {inst.id} · {inst.installationType} Solar System
                          {inst.panelMakeModel ? ` · ${inst.panelMakeModel}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-semibold text-[#00397F] bg-blue-50 border border-blue-200/70 px-2.5 py-1 rounded-lg">
                          {inst.panelCount} Panels
                        </span>
                        <span className="font-semibold text-sky-700 bg-sky-50 border border-sky-200/70 px-2.5 py-1 rounded-lg">
                          {inst.capacityKw}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </SideModel>
  );
};

export default ViewProperty;