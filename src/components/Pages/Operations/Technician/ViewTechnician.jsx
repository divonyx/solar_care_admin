import { useState } from 'react';
import {
  Award,
  CalendarClock,
  CheckCircle2,
  Clock,
  Edit3,
  Lock,
  Mail,
  MapPin,
  Phone,
  Star,
  User,
  Wrench,
} from 'lucide-react';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';


const ViewTechnician = ({ technician, initialTab = 'profile', onClose, onEdit }) => {
  const [drawerTab, setDrawerTab] = useState(initialTab);

  if (!technician) return null;

  const initials = String(technician.name || 'T')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const completionRate =
    technician.totalAssigned > 0
      ? Math.round((technician.completedJobs / technician.totalAssigned) * 100)
      : 100;

  return (
    <SideModel
      isOpen={Boolean(technician)}
      onClose={onClose}
      size="xl"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            <span
              className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold ${technician.avatarTone || 'bg-blue-100 text-[#00397F]'}`}
            >
              {initials}
            </span>
            <span
              className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full ring-2 ring-white ${technician.availability === 'Available'
                ? 'bg-emerald-500'
                : technician.availability === 'On Field'
                  ? 'bg-sky-500'
                  : 'bg-slate-400'}`}
            />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {technician.name}
              </h2>
              <StatusBadge status={technician.status} />
              <StatusBadge
                status={
                  technician.availability === 'Available'
                    ? 'Active'
                    : technician.availability === 'Busy' || technician.availability === 'On Field'
                      ? 'Pending Review'
                      : 'Low'
                }
                label={technician.availability}
              />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {technician.id} · Area: {technician.assignedArea} · {technician.todayLoad}/
              {technician.dailyCapacity} jobs today
            </p>
          </div>
        </div>
      }
      headerActions={
        <button
          type="button"
          onClick={() => onEdit?.(technician)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Edit / Area</span>
        </button>
      }
    >
      <div className="flex flex-col h-full">
        <div className="px-5 pt-2 border-b border-slate-200 flex items-center gap-5 overflow-x-auto bg-white shrink-0">
          {[
            {
              key: 'profile',
              label: 'Profile & Service Area'
            },
            {
              key: 'jobs',
              label: `Jobs & History (${technician.assignedBookings.length + technician.completedHistory.length})`,
            },
            {
              key: 'performance',
              label: 'Performance Summary'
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
          {drawerTab === 'profile' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#00397F]" />
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block">Technician ID</span>
                    <span className="font-semibold text-slate-800">{technician.id}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Full Name</span>
                    <span className="font-semibold text-slate-800">{technician.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Home Base</span>
                    <span className="font-semibold text-slate-800">
                      {technician.address || 'Surat, Gujarat'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Account Status</span>
                    <div className="mt-0.5">
                      <StatusBadge status={technician.status} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-sky-600" />
                  Contact Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="flex items-start gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#00397F] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-slate-400 block">Mobile Number</span>
                      <span className="font-semibold text-slate-800">{technician.mobile}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-slate-400 block">Email</span>
                      <span className="font-semibold text-slate-800">{technician.email}</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Emergency Contact</span>
                    <span className="font-semibold text-slate-800">
                      {technician.emergencyContact || 'Not listed'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-600" />
                  Service Area & Working Hours
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-slate-400 block">Assigned Area</span>
                    <span className="font-semibold text-slate-800">{technician.assignedArea}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Working Hours</span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {technician.workingHours}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Daily Job Capacity</span>
                    <span className="font-semibold text-slate-800">
                      {technician.todayLoad} / {technician.dailyCapacity} jobs
                    </span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-slate-400 block mb-1.5">Certified Skills</span>
                  <div className="flex flex-wrap gap-1.5">
                    {technician.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#00397F] border border-blue-200/70 text-[11px] font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-slate-100 border border-slate-200 p-3.5 flex items-start gap-2.5 text-xs text-slate-600">
                <Lock className="w-4 h-4 shrink-0 mt-0.5 text-slate-500" />
                <span>
                  Data isolation (PRD 5.5): Technician view is restricted strictly to assigned
                  customer sites and scheduled job instructions.
                </span>
              </div>
            </div>
          )}

          {drawerTab === 'jobs' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5 text-sky-600" />
                  Assigned Bookings ({technician.assignedBookings.length})
                </h3>
                {technician.assignedBookings.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                    No active bookings assigned right now.
                  </p>
                ) : (
                  technician.assignedBookings.map((job) => (
                    <div
                      key={job.id}
                      className="bg-white rounded-xl border border-slate-200/80 p-3.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-800">
                          {job.id} · {job.customerName}
                        </p>
                        <p className="text-slate-500 mt-0.5">
                          {job.siteName} · {job.date} ({job.slot}) · {job.panels} panels
                        </p>
                      </div>
                      <StatusBadge status={job.status} />
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#00397F]" />
                  Completed Services ({technician.completedHistory.length})
                </h3>
                {technician.completedHistory.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-white rounded-xl border border-slate-200/80 p-4">
                    No completed job history logged yet.
                  </p>
                ) : (
                  technician.completedHistory.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white rounded-xl border border-slate-200/80 p-3.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-800">
                          {item.id} · {item.customerName}
                        </p>
                        <p className="text-slate-500 mt-0.5">
                          {item.date} · {item.panels} panels · {item.notes}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                        {item.rating}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {drawerTab === 'performance' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white rounded-xl border border-slate-200/80 p-3.5">
                  <span className="text-[11px] text-slate-400 block">Total Assigned</span>
                  <span className="text-lg font-bold text-slate-900">
                    {technician.totalAssigned}
                  </span>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 p-3.5">
                  <span className="text-[11px] text-slate-400 block">Completed Jobs</span>
                  <span className="text-lg font-bold text-[#00397F]">
                    {technician.completedJobs}
                  </span>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 p-3.5">
                  <span className="text-[11px] text-slate-400 block">Completion Rate</span>
                  <span className="text-lg font-bold text-slate-900">{completionRate}%</span>
                </div>
                <div className="bg-white rounded-xl border border-slate-200/80 p-3.5">
                  <span className="text-[11px] text-slate-400 block">Customer Rating</span>
                  <span className="text-lg font-bold text-amber-600 inline-flex items-center gap-1">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                    {technician.rating}
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-[#00397F]" />
                  Travel, Attendance & Feedback Summary
                </h3>
                <div className="space-y-2 text-slate-600">
                  <div className="flex justify-between">
                    <span>On-Time Arrival Rate</span>
                    <strong className="text-slate-900">{technician.onTimeRate || '96%'}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Panels Cleaned</span>
                    <strong className="text-slate-900">
                      {(technician.panelsCleaned || 1840).toLocaleString('en-IN')} panels
                    </strong>
                  </div>
                  <div className="pt-2 border-t border-slate-100">
                    <span className="text-slate-400 block mb-1 flex items-center gap-1">
                      <Wrench className="w-3.5 h-3.5" /> Attendance & Travel Notes
                    </span>
                    <p className="text-slate-700">
                      {technician.attendanceNote ||
                        'Regular check-ins on field; zero unexcused missed visits this month.'}
                    </p>
                  </div>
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