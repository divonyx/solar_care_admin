import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  CalendarClock,
  Clock, Lock,
  Mail, MapPin,
  Phone, Star,
  User, Award,
} from 'lucide-react';
import Loader from '../../../UI/Loader';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';
import { getTechnicianById } from '../../../Redux/Services/technicianServices';
import { formatSkillLabel, mapApiTechnician } from './technicianHelpers';
import { useTranslation } from '../../../../i18n/languageContextValue';

const ViewTechnician = ({
  technician,
  initialTab = 'profile',
  onClose
}) => {
  const { t } = useTranslation();
  const [drawerTab, setDrawerTab] = useState(initialTab);
  const [freshTech, setFreshTech] = useState(technician);
  const [loading, setLoading] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const techRawId = technician?.rawId;

  useEffect(() => {
    if (!techRawId) return;
    const controller = new AbortController();

    const loadDetail = async () => {
      setLoading(true);
      try {
        const res = await getTechnicianById(techRawId, controller.signal);
        if (res?.data) {
          setFreshTech(mapApiTechnician(res.data));
          setImgFailed(false);
        }
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadDetail();
    return () => controller.abort();
  }, [techRawId]);

  if (!technician) return null;

  const activeTech = freshTech || technician;
  const workload = activeTech.workload || {};
  const assignments = Array.isArray(activeTech.assignments) ? activeTech.assignments : [];

  const initials = String(activeTech.name || 'T')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <SideModel
      isOpen={Boolean(technician)}
      onClose={onClose}
      size="xl"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            {activeTech.avatarUrl && !imgFailed ? (
              <img
                src={activeTech.avatarUrl}
                alt={activeTech.name}
                onError={() => setImgFailed(true)}
                className="w-12 h-12 rounded-full object-cover ring-1 ring-slate-200"
              />
            ) : (
              <span
                className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold ${activeTech.avatarTone || 'bg-blue-100 text-[#00397F]'}`}
              >
                {initials}
              </span>
            )}
            <span
              className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full ring-2 ring-white ${activeTech.statusRaw === 'active'
                ? 'bg-emerald-500'
                : activeTech.statusRaw === 'on_leave'
                  ? 'bg-amber-500'
                  : 'bg-slate-400'}`}
            />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {activeTech.name}
              </h2>
              <StatusBadge status={activeTech.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {activeTech.id} · {activeTech.serviceZones.join(', ') || t('technicians.view.noZones')} ·{' '}
              {workload.activeJobs ?? 0}/{activeTech.dailyCapacity} {t('technicians.view.capacitySuffix')}
            </p>
          </div>
        </div>
      }
    >
      <div className="flex flex-col h-full">
        <div className="px-5 pt-2 border-b border-slate-200 flex items-center gap-5 overflow-x-auto bg-white shrink-0">
          {[
            {
              key: 'profile',
              label: t('technicians.view.tabProfile')
            },
            {
              key: 'jobs',
              label: `${t('technicians.view.tabJobs')} (${assignments.length})`
            },
            {
              key: 'performance',
              label: t('technicians.view.tabPerformance')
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
          {loading && (
            <div className="bg-white rounded-xl border border-slate-200/80 px-3.5 py-2.5">
              <Loader variant="inline" size="sm" text={t('technicians.view.refreshingDetails')} />
            </div>
          )}

          {drawerTab === 'profile' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#00397F]" />
                  {t('technicians.view.personalInfo')}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block">{t('technicians.view.technicianCode')}</span>
                    <span className="font-semibold text-slate-800">{activeTech.id}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{t('technicians.view.fullName')}</span>
                    <span className="font-semibold text-slate-800">{activeTech.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{t('technicians.view.phoneNumber')}</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#00397F]" />
                      {activeTech.mobile}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{t('technicians.view.email')}</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-sky-600" />
                      {activeTech.email || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{t('technicians.view.address')}</span>
                    <span className="font-semibold text-slate-800">
                      {activeTech.address || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{t('technicians.view.accountStatus')}</span>
                    <div className="mt-0.5">
                      <StatusBadge status={activeTech.status} />
                    </div>
                  </div>
                </div>
                {activeTech.notes && (
                  <div className="pt-2 border-t border-slate-100 text-xs">
                    <span className="text-slate-400 block">{t('technicians.view.notes')}</span>
                    <p className="text-slate-700 mt-0.5">{activeTech.notes}</p>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-600" />
                  {t('technicians.view.zonesSkillsHours')}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 block">{t('technicians.view.workingHours')}</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {activeTech.workingHours}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{t('technicians.view.dailyJobCapacity')}</span>
                    <span className="font-semibold text-slate-800 mt-0.5 block">
                      {workload.activeJobs ?? 0} {t('technicians.view.activeWord')} / {activeTech.dailyCapacity} {t('technicians.view.maxPerDay')}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-slate-400 block mb-1.5">{t('technicians.view.serviceZones')}</span>
                  {activeTech.serviceZones.length === 0 ? (
                    <span className="text-slate-400">{t('technicians.view.noZonesAssigned')}</span>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {activeTech.serviceZones.map((zone) => (
                        <span
                          key={zone}
                          className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium"
                        >
                          {zone}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-slate-400 block mb-1.5">{t('technicians.view.skills')}</span>
                  {activeTech.skills.length === 0 ? (
                    <span className="text-slate-400">{t('technicians.view.noSkillsListed')}</span>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {activeTech.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#00397F] border border-blue-200/70 text-[11px] font-medium"
                        >
                          {t(`technicians.skillLabels.${skill}`, formatSkillLabel(skill))}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-slate-100 border border-slate-200 p-3.5 flex items-start gap-2.5 text-xs text-slate-600">
                <Lock className="w-4 h-4 shrink-0 mt-0.5 text-slate-500" />
                <span>{t('technicians.view.dataIsolationNote')}</span>
              </div>
            </div>
          )}

          {drawerTab === 'jobs' && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <CalendarClock className="w-3.5 h-3.5 text-sky-600" />
                {t('technicians.view.jobAssignments')} ({assignments.length})
              </h3>
              {assignments.length === 0 ? (
                <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                  {t('technicians.view.noAssignments')}
                </p>
              ) : (
                assignments.map((job, idx) => (
                  <div
                    key={job.id || idx}
                    className="bg-white rounded-xl border border-slate-200/80 p-3.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-800">
                        {job.job_number || job.id || `Job #${idx + 1}`}
                        {job.customer_name ? ` · ${job.customer_name}` : ''}
                      </p>
                      <p className="text-slate-500 mt-0.5">
                        {[job.scheduled_date, job.slot, job.notes].filter(Boolean).join(' · ') ||
                          t('technicians.view.assignedVisitFallback')}
                      </p>
                    </div>
                    {job.status && <StatusBadge status={job.status} />}
                  </div>
                ))
              )}
            </div>
          )}

          {drawerTab === 'performance' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white rounded-xl border border-slate-200/80 p-3.5">
                  <span className="text-[11px] text-slate-400 block">{t('technicians.view.totalAssignments')}</span>
                  <span className="text-lg font-bold text-slate-900">
                    {workload.totalAssignments ?? 0}
                  </span>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 p-3.5">
                  <span className="text-[11px] text-slate-400 block">{t('technicians.view.completedJobs')}</span>
                  <span className="text-lg font-bold text-[#00397F]">
                    {workload.completedJobs ?? 0}
                  </span>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 p-3.5">
                  <span className="text-[11px] text-slate-400 block">{t('technicians.view.completionRate')}</span>
                  <span className="text-lg font-bold text-slate-900">
                    {workload.completionRate ?? 0}%
                  </span>
                </div>
                {/* <div className="bg-white rounded-xl border border-slate-200/80 p-3.5">
                  <span className="text-[11px] text-slate-400 block">{t('technicians.view.avgRating')}</span>
                  <span className="text-lg font-bold text-amber-600 inline-flex items-center gap-1">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                    {workload.avgRating !== null && workload.avgRating !== undefined
                      ? Number(workload.avgRating).toFixed(1)
                      : 'N/A'}
                  </span>
                </div> */}
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-[#00397F]" />
                  {t('technicians.view.workloadBreakdown')}
                </h3>
                <div className="flex justify-between text-slate-600">
                  <span>{t('technicians.view.activeJobs')}</span>
                  <strong className="text-slate-900">{workload.activeJobs ?? 0}</strong>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{t('technicians.view.cancelledJobs')}</span>
                  <strong className="text-slate-900">{workload.cancelledJobs ?? 0}</strong>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{t('technicians.view.reassignedJobs')}</span>
                  <strong className="text-slate-900">{workload.reassignedJobs ?? 0}</strong>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{t('technicians.view.ratingCount')}</span>
                  <strong className="text-slate-900">{workload.ratingCount ?? 0}</strong>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </SideModel>
  );
};

export default ViewTechnician;