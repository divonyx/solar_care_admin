import { useState } from 'react';
import {
  AlertCircle, Building2,
  CalendarDays, CheckCircle2,
  ExternalLink, FileText,
  History, Image,
  IndianRupee, KeyRound,
  Layers, ShieldCheck,
  Sun, User, XCircle,
} from 'lucide-react';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';

const ViewSite = ({
  installation,
  onClose,
  onPanelChangeDecision,
}) => {
  const [drawerTab, setDrawerTab] = useState(() =>
    installation?.pendingPanelRequest ? 'changes' : 'specs'
  );
  const [decisionNote, setDecisionNote] = useState('');
  const [remainingMonths, setRemainingMonths] = useState(6);

  if (!installation) return null;

  const ratePerPanel =
    installation.estimatedPricing?.monthly_rate_per_panel ??
    (installation.installationType === 'Industrial' ? 30 : 50);
  const req = installation.pendingPanelRequest;
  const reqDelta = req ? req.newPanels - req.existingPanels : 0;
  const reqMonthlyDiff = reqDelta * ratePerPanel;
  const reqAnnualDiff = reqMonthlyDiff * 12;
  const reqProratedDiff = reqMonthlyDiff * Math.max(0, Math.min(12, Number(remainingMonths) || 0));

  return (
    <SideModel
      isOpen={Boolean(installation)}
      onClose={onClose}
      size="xl"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center shrink-0">
            <Sun className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {installation.id} · {installation.propertyName}
              </h2>
              <StatusBadge status={installation.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {installation.customerName} ·{' '}
              {installation.installationType} · {installation.panelCount} Panels
            </p>
          </div>
        </div>
      }
    >
      <div className="flex flex-col h-full">
        <div className="px-5 pt-2 border-b border-slate-200 flex items-center gap-5 overflow-x-auto bg-white shrink-0">
          {[
            {
              key: 'specs',
              label: 'Installation Details'
            },
            {
              key: 'changes',
              label: `Panel Change Requests${req ? ' (1)' : ''}`,
            },
            {
              key: 'media',
              label: `Photos & Documents (${installation.photos.length + installation.documents.length})`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setDrawerTab(tab.key)}
              className={`py-2.5 text-xs sm:text-[13px] font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${drawerTab === tab.key
                ? 'border-[#00397F] text-[#00397F]'
                : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F8FAFC]">
          {drawerTab === 'specs' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                  <span className="text-[11px] text-slate-400 block">Panel Count</span>
                  <span className="text-base font-bold text-slate-900">
                    {installation.panelCount}
                  </span>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                  <span className="text-[11px] text-slate-400 block">System Capacity</span>
                  <span className="text-base font-bold text-sky-700">
                    {installation.capacityKw}
                  </span>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                  <span className="text-[11px] text-slate-400 block">Category</span>
                  <span className="text-xs font-bold text-[#00397F] block mt-0.5">
                    {installation.installationType} (₹{ratePerPanel}/panel)
                  </span>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                  <span className="text-[11px] text-slate-400 block">Subscription</span>
                  <span className="text-xs font-bold text-slate-800 block mt-0.5">
                    {installation.subscriptionId || 'Not Linked'}
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#00397F]" />
                  Linked Customer & Property
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block">Installation ID</span>
                    <span className="font-semibold text-slate-800">{installation.id}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Linked Customer</span>
                    <span className="font-semibold text-slate-800">
                      {installation.customerName} ({installation.customerId})
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-400 block">Linked Property</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5 mt-0.5">
                      <Building2 className="w-3.5 h-3.5 text-[#00397F]" />
                      {installation.propertyName} ({installation.propertyId})
                      {installation.propertyAddress ? ` · ${installation.propertyAddress}` : ''}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#00397F]" />
                  System Specifications
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block">Installation Category</span>
                    <span className="font-semibold text-slate-800">
                      {installation.installationType}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Total Panel Count</span>
                    <span className="font-semibold text-slate-800">
                      {installation.panelCount} Panels
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">System Capacity (kW)</span>
                    <span className="font-semibold text-slate-800">{installation.capacityKw}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Installation Date</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
                      {installation.installationDate}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Panel Make / Model</span>
                    <span className="font-semibold text-slate-800">
                      {installation.panelBrand}
                      {installation.panelModel ? ` · ${installation.panelModel}` : ''}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Inverter Make / Model</span>
                    <span className="font-semibold text-slate-800">
                      {installation.inverterMake}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-400 block">Roof / Site Type</span>
                    <span className="font-semibold text-slate-800">{installation.roofType}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                  Access Notes
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {installation.accessNotes || 'No special array access notes recorded.'}
                </p>
              </div>

              {installation.estimatedPricing && (
                <div className="bg-blue-50/60 rounded-xl border border-blue-200/80 p-4 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#00397F] flex items-center gap-1.5">
                    <IndianRupee className="w-3.5 h-3.5" />
                    Estimated Pricing
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <div>
                      <span className="text-slate-500 block">Rate / Panel</span>
                      <span className="font-bold text-slate-900">
                        ₹{installation.estimatedPricing.monthly_rate_per_panel}/mo
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Estimated Monthly</span>
                      <span className="font-bold text-[#00397F]">
                        ₹{Number(installation.estimatedPricing.estimated_monthly_amount || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Estimated Annual</span>
                      <span className="font-bold text-[#00397F]">
                        ₹{Number(installation.estimatedPricing.estimated_annual_amount || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                  {installation.estimatedPricing.note && (
                    <p className="text-[11px] text-slate-500">{installation.estimatedPricing.note}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {drawerTab === 'changes' && (
            <div className="space-y-4">
              {req ? (
                <div className="rounded-xl border border-amber-300 bg-amber-50/85 p-4 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                          Customer App Change Request · {req.id}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 mt-0.5">
                          {installation.customerName} requested a panel count update
                        </h4>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Submitted on {req.requestedAt} · Subscription{' '}
                          <strong className="text-slate-800">
                            {installation.subscriptionId || 'N/A'}
                          </strong>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="rounded-lg bg-white border border-amber-200/80 p-3">
                      <span className="text-[11px] text-slate-400 block">
                        Existing Panel Count
                      </span>
                      <span className="text-base font-bold text-slate-900">
                        {req.existingPanels} Panels
                      </span>
                    </div>
                    <div className="rounded-lg bg-white border border-amber-200/80 p-3">
                      <span className="text-[11px] text-slate-400 block">New Panel Count</span>
                      <span className="text-base font-bold text-[#00397F]">
                        {req.newPanels} Panels ({reqDelta >= 0 ? '+' : ''}
                        {reqDelta})
                      </span>
                    </div>
                    <div className="rounded-lg bg-white border border-amber-200/80 p-3">
                      <span className="text-[11px] text-slate-400 block">
                        Price Adjustment (₹{ratePerPanel}/panel)
                      </span>
                      <span className="text-sm font-bold text-amber-900">
                        {reqMonthlyDiff >= 0 ? '+' : ''}₹{reqMonthlyDiff.toLocaleString('en-IN')}/mo
                      </span>
                      <span className="text-[11px] text-slate-500 block">
                        ({reqAnnualDiff >= 0 ? '+' : ''}₹{reqAnnualDiff.toLocaleString('en-IN')}/yr)
                      </span>
                    </div>
                  </div>

                  <div className="rounded-lg bg-white/80 border border-amber-200/60 px-3 py-2 text-xs text-slate-700">
                    <strong className="text-slate-900">Customer Note:</strong> {req.reason}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Remaining Contract Months (Proration)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={remainingMonths}
                        onChange={(e) => setRemainingMonths(e.target.value)}
                        className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs focus:border-[#00397F] focus:outline-none"
                      />
                    </div>
                    <div className="rounded-lg bg-white border border-amber-200/80 px-3 py-2 flex flex-col justify-center">
                      <span className="text-[11px] text-slate-400">
                        Prorated Adjustment ({remainingMonths} mo remaining)
                      </span>
                      <span className="text-sm font-bold text-[#00397F]">
                        {reqProratedDiff >= 0 ? '+' : ''}₹{reqProratedDiff.toLocaleString('en-IN')} + GST
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Admin Review / Contract Adjustment Note
                    </label>
                    <input
                      type="text"
                      value={decisionNote}
                      onChange={(e) => setDecisionNote(e.target.value)}
                      placeholder="Optional note recorded in subscription adjustment log"
                      className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs focus:border-[#00397F] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onPanelChangeDecision?.(installation.id, true, decisionNote.trim());
                        setDecisionNote('');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve & Record Contract Adjustment</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onPanelChangeDecision?.(installation.id, false, decisionNote.trim());
                        setDecisionNote('');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject Request</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200/80 p-5 text-center text-xs text-slate-500">
                  No pending panel-count change requests for {installation.id}.
                </div>
              )}

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00397F]" />
                  Contract & Subscription Adjustment Records (
                  {(installation.contractAdjustments || []).length})
                </h3>
                {(installation.contractAdjustments || []).length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                    No contract or panel-count adjustments recorded yet.
                  </p>
                ) : (
                  installation.contractAdjustments.map((adj, idx) => (
                    <div
                      key={`${adj.id}-${idx}`}
                      className="bg-white rounded-xl border border-slate-200/80 p-3.5 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-800">
                          {adj.id} · {adj.subscriptionId || 'Contract Adjustment'}
                        </span>
                        <StatusBadge status={adj.decision} />
                      </div>
                      <p className="text-slate-700">
                        Panels: <strong>{adj.existingPanels}</strong> →{' '}
                        <strong>{adj.newPanels}</strong> · Price impact:{' '}
                        <strong className="text-[#00397F]">{adj.priceImpact}</strong>
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {adj.at} · {adj.actor} — {adj.note}
                      </p>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5" />
                  Audit Trail
                </h3>
                {(installation.auditLog || []).map((log, idx) => (
                  <div
                    key={`${log.at}-${idx}`}
                    className="bg-white rounded-xl border border-slate-200/80 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-600">{log.actor}</span>
                      <span>{log.at}</span>
                    </div>
                    <p className="text-slate-700 mt-1">{log.note}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {drawerTab === 'media' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Image className="w-3.5 h-3.5 text-[#00397F]" />
                  Installation Photos ({installation.photos.length})
                </h3>
                {installation.photos.length === 0 ? (
                  <p className="text-xs text-slate-500">No installation photos uploaded.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {installation.photos.map((photo, idx) => (
                      <a
                        key={`${photo.name}-${idx}`}
                        href={photo.url || '#'}
                        target={photo.url ? '_blank' : undefined}
                        rel={photo.url ? 'noreferrer' : undefined}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-blue-50/40 overflow-hidden flex flex-col text-xs transition-colors"
                      >
                        {photo.url ? (
                          <img
                            src={photo.url}
                            alt={photo.caption || photo.name}
                            className="w-full h-36 object-cover bg-slate-100"
                          />
                        ) : (
                          <div className="w-full h-24 bg-blue-50 text-[#00397F] flex items-center justify-center">
                            <Image className="w-6 h-6" />
                          </div>
                        )}
                        <div className="p-2.5 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800 truncate">{photo.name}</p>
                            <p className="text-[11px] text-slate-400">
                              {photo.caption || 'Array photo'}
                            </p>
                          </div>
                          {photo.url && (
                            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          )}
                        </div>
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-sky-600" />
                  Supporting Documents ({installation.documents.length})
                </h3>
                {installation.documents.length === 0 ? (
                  <p className="text-xs text-slate-500">No supporting documents uploaded.</p>
                ) : (
                  <div className="space-y-2">
                    {installation.documents.map((doc, idx) => (
                      <a
                        key={`${doc.name}-${idx}`}
                        href={doc.url || '#'}
                        target={doc.url ? '_blank' : undefined}
                        rel={doc.url ? 'noreferrer' : undefined}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-blue-50/40 p-3 flex items-center justify-between gap-2 text-xs transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800 truncate">{doc.name}</p>
                            <p className="text-[11px] text-slate-400">
                              {doc.type || 'Uploaded Document'}
                            </p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00397F] bg-blue-50 px-2 py-0.5 rounded shrink-0">
                          {doc.url ? 'Open' : 'Verified'}
                          {doc.url && <ExternalLink className="w-3 h-3" />}
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </SideModel>
  );
};

export default ViewSite;