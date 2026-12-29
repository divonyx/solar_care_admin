import { useState } from 'react';
import {
  AlertTriangle, Building2,
  CheckCircle2, ClipboardCheck,
  FileEdit, FilePlus2,
  History, Images,
  Receipt, ShieldAlert,
  User, UserCog, Wrench,
} from 'lucide-react';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';
import { useTranslation } from '../../../../i18n/languageContextValue';


const ViewServiceReport = ({
  report,
  initialTab = 'report',
  onClose,
  onApprove,
  onFlagSafety,
  onRequestCorrection,
  onCreateFollowUp,
  onRequestQuotation,
}) => {
  const { t } = useTranslation();
  const [drawerTab, setDrawerTab] = useState(initialTab);
  const [photoCompareSplit, setPhotoCompareSplit] = useState(50);

  if (!report) return null;

  return (
    <SideModel
      isOpen={Boolean(report)}
      onClose={onClose}
      size="xl"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200/80 text-[#00397F] flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {report.id} · {report.customerName}
              </h2>
              <StatusBadge status={report.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {t('serviceReports.view.serviceLabel')} {report.serviceId} · {report.propertyName} · {t('serviceReports.view.submittedLabel')} {report.submissionDate}
            </p>
          </div>
        </div>
      }
      headerActions={
        <div className="flex items-center gap-1.5">
          {report.status !== 'Approved' && (
            <button
              type="button"
              onClick={() => onApprove?.(report)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-2.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t('serviceReports.view.approve')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onRequestCorrection?.(report)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <FileEdit className="w-3.5 h-3.5" />
            <span>{t('serviceReports.view.correction')}</span>
          </button>
        </div>
      }
    >
      <div className="flex flex-col h-full">
        <div className="px-5 pt-2 border-b border-slate-200 flex items-center gap-5 overflow-x-auto bg-white shrink-0">
          {[
            {
              key: 'report',
              label: t('serviceReports.view.tabReport')
            },
            {
              key: 'photos',
              label: t('serviceReports.view.tabPhotos')
            },
            {
              key: 'audit',
              label: `${t('serviceReports.view.tabAudit')} (${(report.auditLog || []).length})`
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
          {drawerTab === 'report' && (
            <>
              {(report.safetyFlag || report.quotationRequired) && (
                <div className="rounded-xl border border-amber-300 bg-amber-50/90 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-start gap-2 text-amber-900">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    <div>
                      <span className="font-bold block">
                        {report.safetyFlag
                          ? t('serviceReports.view.safetyFlagTitle')
                          : t('serviceReports.view.quoteRequiredTitle')}
                      </span>
                      <span className="text-amber-800">{report.followUpRequirement}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onCreateFollowUp?.(report)}
                      className="rounded-lg bg-amber-600 hover:bg-amber-700 px-2.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      {t('serviceReports.view.createFollowUpJob')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestQuotation?.(report)}
                      className="rounded-lg border border-amber-400 bg-white hover:bg-amber-100 px-2.5 py-1.5 text-xs font-semibold text-amber-900 cursor-pointer"
                    >
                      {t('serviceReports.view.requestQuote')}
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 space-y-1">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-[#00397F]" />
                    {t('serviceReports.view.customerDetails')}
                  </h3>
                  <p className="font-bold text-slate-900">{report.customerName}</p>
                  <p className="text-slate-500">{report.customerMobile}</p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 space-y-1">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-sky-600" />
                    {t('serviceReports.view.propertyDetails')}
                  </h3>
                  <p className="font-bold text-slate-900">{report.propertyName}</p>
                  <p className="text-slate-500">
                    {report.panels} {t('serviceReports.panelsShort')} · {report.category}
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 space-y-1">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <UserCog className="w-3.5 h-3.5 text-amber-600" />
                    {t('serviceReports.view.technicianInfo')}
                  </h3>
                  <p className="font-bold text-slate-900">{report.technicianName}</p>
                  <p className="text-slate-500">
                    {t('serviceReports.view.serviceLabel')}: {report.serviceDate} · {t('serviceReports.view.submittedLabel')}: {report.submissionDate}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <ClipboardCheck className="w-3.5 h-3.5 text-[#00397F]" />
                  {t('serviceReports.view.checklistTitle')}
                </h3>
                <div className="divide-y divide-slate-100">
                  {report.checklist.map((item) => (
                    <div
                      key={item.item}
                      className="py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-slate-800">{item.item}</p>
                        {item.note && <p className="text-slate-500 text-[11px]">{item.note}</p>}
                      </div>
                      <StatusBadge
                        status={
                          item.status === 'Pass' || item.status === 'Confirmed' ? 'Completed'
                            : item.status === 'Issue' ? 'Overdue' : 'Pending'
                        }
                        label={item.status}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {t('serviceReports.view.panelObservations')}
                  </h3>
                  <p className="text-slate-700 leading-relaxed">{report.panelObservations}</p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {t('serviceReports.view.inverterObservations')}
                  </h3>
                  <p className="text-slate-700 leading-relaxed">{report.inverterObservations}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5 text-sky-600" />
                    {t('serviceReports.view.technicianNotes')}
                  </h3>
                  <p className="text-slate-700 leading-relaxed">{report.technicianNotes}</p>
                  <p className="text-[11px] font-semibold text-[#00397F] pt-1">
                    {report.labourType}
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    {t('serviceReports.view.recommendationsFollowUp')}
                  </h3>
                  <p className="text-slate-700 leading-relaxed">{report.recommendations}</p>
                  <p className="text-[11px] font-semibold text-slate-600 pt-1">
                    {t('serviceReports.view.followUpLabel')}: {report.followUpRequirement || t('serviceReports.view.noneRequired')}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-[#00397F]" />
                  <div>
                    <p className="font-bold text-slate-800">
                      {t('serviceReports.view.customerAck')}
                    </p>
                    <p className="text-slate-500">{report.customerAcknowledgement}</p>
                  </div>
                </div>
                <StatusBadge
                  status={
                    report.customerAcknowledgement.includes('Pending') ||
                      report.customerAcknowledgement.includes('Unavailable') ? 'Scheduled' : 'Verified'
                  }
                  label={
                    report.customerAcknowledgement.includes('Pending') ? 'Pending'
                      : report.customerAcknowledgement.includes('Unavailable') ? 'Unavailable' : 'Confirmed'
                  }
                />
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 flex flex-wrap gap-2">
                {!report.safetyFlag && (
                  <button
                    type="button"
                    onClick={() => onFlagSafety?.(report)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>{t('serviceReports.view.flagSafetyIssue')}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onCreateFollowUp?.(report)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 text-xs font-semibold text-sky-800 cursor-pointer"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  <span>{t('serviceReports.view.createFollowUpJob')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRequestQuotation?.(report)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800 cursor-pointer"
                >
                  <Receipt className="w-3.5 h-3.5" />
                  <span>{t('serviceReports.view.requestQuotation')}</span>
                </button>
              </div>
            </>
          )}

          {drawerTab === 'photos' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Images className="w-3.5 h-3.5 text-[#00397F]" />
                    {t('serviceReports.view.beforeAfterCompare')}
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    {t('serviceReports.view.dragSlider')} ({photoCompareSplit}% {t('serviceReports.view.cleanSuffix')})
                  </span>
                </div>

                <div className="relative w-full h-52 rounded-xl overflow-hidden border border-slate-200 select-none">
                  <svg
                    viewBox="0 0 600 240"
                    className="absolute inset-0 w-full h-full object-cover"
                    preserveAspectRatio="xMidYMid slice"
                    aria-label="Before cleaning solar panel array"
                  >
                    <rect width="600" height="240" fill="#78716C" />
                    <rect
                      x="24"
                      y="24"
                      width="552"
                      height="192"
                      rx="8"
                      fill="#57534E"
                      stroke="#A8A29E"
                      strokeWidth="3"
                    />
                    <path
                      d="M134 24v192M244 24v192M354 24v192M464 24v192M24 88h552M24 152h552"
                      stroke="#D6D3D1"
                      strokeOpacity="0.4"
                      strokeWidth="2"
                    />
                    <circle cx="110" cy="70" r="26" fill="#D6D3D1" opacity="0.35" />
                    <circle cx="290" cy="120" r="38" fill="#E7E5E4" opacity="0.3" />
                    <circle cx="470" cy="85" r="28" fill="#D6D3D1" opacity="0.35" />
                    <circle cx="210" cy="175" r="24" fill="#A8A29E" opacity="0.45" />
                  </svg>

                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - photoCompareSplit}% 0 0)` }}
                  >
                    <svg
                      viewBox="0 0 600 240"
                      className="w-full h-full object-cover"
                      preserveAspectRatio="xMidYMid slice"
                      aria-label="After cleaning solar panel array"
                    >
                      <defs>
                        <linearGradient id="cleanPanelReport" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#0369A1" />
                          <stop offset="50%" stopColor="#0284C7" />
                          <stop offset="100%" stopColor="#0EA5E9" />
                        </linearGradient>
                      </defs>
                      <rect width="600" height="240" fill="#0C4A6E" />
                      <rect
                        x="24"
                        y="24"
                        width="552"
                        height="192"
                        rx="8"
                        fill="url(#cleanPanelReport)"
                        stroke="#E0F2FE"
                        strokeWidth="3"
                      />
                      <path
                        d="M134 24v192M244 24v192M354 24v192M464 24v192M24 88h552M24 152h552"
                        stroke="#BAE6FD"
                        strokeOpacity="0.65"
                        strokeWidth="2"
                      />
                      <path d="M70 40 L170 200" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="24" />
                      <path d="M320 40 L420 200" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="18" />
                    </svg>
                  </div>

                  <span className="absolute top-3 left-3 rounded-full bg-emerald-600/90 text-white text-[11px] font-bold px-2.5 py-0.5">
                    {t('serviceReports.view.afterBadge')}
                  </span>
                  <span className="absolute top-3 right-3 rounded-full bg-slate-900/80 text-white text-[11px] font-bold px-2.5 py-0.5">
                    {t('serviceReports.view.beforeBadge')}
                  </span>
                  <div
                    className="absolute inset-y-0 w-0.5 bg-white shadow"
                    style={{ left: `${photoCompareSplit}%` }}
                  />
                </div>

                <input
                  type="range"
                  min={0}
                  max={100}
                  value={photoCompareSplit}
                  onChange={(e) => setPhotoCompareSplit(Number(e.target.value))}
                  aria-label="Before and after comparison slider"
                  className="w-full accent-[#00397F] cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
                  <span className="text-xs font-bold text-slate-800 block">
                    {t('serviceReports.view.beforePhotosTitle')} ({report.beforePhotos.length})
                  </span>
                  {report.beforePhotos.map((photo) => (
                    <div
                      key={photo.label}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs flex items-center justify-between"
                    >
                      <span className="font-medium text-slate-700">{photo.label}</span>
                      <span className="text-[11px] text-slate-400">{photo.time}</span>
                    </div>
                  ))}
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
                  <span className="text-xs font-bold text-slate-800 block">
                    {t('serviceReports.view.afterPhotosTitle')} ({report.afterPhotos.length})
                  </span>
                  {report.afterPhotos.map((photo) => (
                    <div
                      key={photo.label}
                      className="rounded-lg border border-blue-200 bg-blue-50/60 px-3 py-2 text-xs flex items-center justify-between"
                    >
                      <span className="font-medium text-[#00224D]">{photo.label}</span>
                      <span className="text-[11px] text-[#00397F]">{photo.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {drawerTab === 'audit' && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" />
                {t('serviceReports.view.auditTitle')}
              </h3>
              {(report.auditLog || []).length === 0 ? (
                <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                  {t('serviceReports.view.noAuditLogs')}
                </p>
              ) : (
                report.auditLog.map((log, idx) => (
                  <div
                    key={`${log.at}-${idx}`}
                    className="bg-white rounded-xl border border-slate-200/80 p-3.5 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-600">{log.actor}</span>
                      <span>{log.at}</span>
                    </div>
                    <p className="text-slate-700">{log.note}</p>
                    {log.originalValue && (
                      <p className="text-[11px] text-slate-500 bg-slate-50 rounded p-2 mt-1 border border-slate-200/60">
                        <strong className="text-slate-700">{t('serviceReports.view.preservedOriginal')}:</strong>{' '}
                        {log.originalValue}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </SideModel>
  );
};

export default ViewServiceReport;