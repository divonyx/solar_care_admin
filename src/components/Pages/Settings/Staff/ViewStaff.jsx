import {
  CheckCircle2,
  Clock,
  Edit3,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';

/**
 * Staff Member Details & Permissions Drawer (SideModel).
 */
const ViewStaff = ({ staff, rolePermissions = [], onClose, onEdit }) => {
  if (!staff) return null;

  const initials = String(staff.name || 'S')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const roleMeta = rolePermissions.find((r) => r.role === staff.role);

  return (
    <SideModel
      isOpen={Boolean(staff)}
      onClose={onClose}
      size="lg"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-full bg-blue-100 text-[#00397F] flex items-center justify-center text-sm font-bold shrink-0">
            {initials}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {staff.name}
              </h2>
              <StatusBadge status={staff.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {staff.id} · {staff.role} · {staff.department}
            </p>
          </div>
        </div>
      }
      headerActions={
        <button
          type="button"
          onClick={() => onEdit?.(staff)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Edit Staff</span>
        </button>
      }
    >
      <div className="p-5 space-y-4 bg-[#F8FAFC] min-h-full text-xs">
        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-[#00397F]" />
            Staff Account Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-start gap-2">
              <Mail className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-slate-400 block">Email</span>
                <span className="font-semibold text-slate-800">{staff.email}</span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Phone className="w-4 h-4 text-[#00397F] shrink-0 mt-0.5" />
              <div>
                <span className="text-slate-400 block">Mobile</span>
                <span className="font-semibold text-slate-800">{staff.mobile}</span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-slate-400 block">Zone Scope</span>
                <span className="font-semibold text-slate-800">{staff.assignedZone}</span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-slate-400 block">Last Active</span>
                <span className="font-semibold text-slate-800">{staff.lastActive}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00397F]" />
              Role & Module Access ({staff.role})
            </h3>
            <span
              className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                staff.twoFactorEnabled
                  ? 'bg-blue-50 text-[#00397F]'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              {staff.twoFactorEnabled ? '2FA Enabled' : '2FA Off'}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {(roleMeta?.modules || ['Dashboard', 'Customer Management']).map((mod) => (
              <span
                key={mod}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1 font-medium text-slate-700"
              >
                <CheckCircle2 className="w-3 h-3 text-[#00397F]" />
                {mod}
              </span>
            ))}
          </div>
        </div>
      </div>
    </SideModel>
  );
};

export default ViewStaff;
