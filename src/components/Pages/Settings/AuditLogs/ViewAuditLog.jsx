import { Clock, Globe, History, Layers, ShieldCheck, User } from 'lucide-react';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';

/**
 * Audit Log Event Details Drawer (SideModel) showing actor metadata and Before/After changes.
 */
const ViewAuditLog = ({ log, onClose }) => {
  if (!log) return null;

  return (
    <SideModel
      isOpen={Boolean(log)}
      onClose={onClose}
      size="lg"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200/80 text-[#00397F] flex items-center justify-center shrink-0">
            <History className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {log.id} · {log.action}
              </h2>
              <StatusBadge status={log.severity} label={log.category} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {log.module} · {log.timestamp}
            </p>
          </div>
        </div>
      }
    >
      <div className="p-5 space-y-4 bg-[#F8FAFC] min-h-full text-xs">
        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Event Metadata
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-start gap-2">
              <User className="w-4 h-4 text-[#00397F] shrink-0 mt-0.5" />
              <div>
                <span className="text-slate-400 block">Actor &amp; Role</span>
                <span className="font-semibold text-slate-800">
                  {log.actor} ({log.actorRole})
                </span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Layers className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-slate-400 block">Module &amp; Target Record</span>
                <span className="font-semibold text-slate-800">
                  {log.module} · {log.targetId}
                </span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-slate-400 block">Timestamp</span>
                <span className="font-semibold text-slate-800">{log.timestamp}</span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Globe className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-slate-400 block">Source IP / Origin</span>
                <span className="font-mono font-semibold text-slate-700">{log.ipAddress}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Activity Summary
          </h3>
          <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">{log.summary}</p>
        </div>

        {(log.beforeValue || log.afterValue) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                Previous Value (Preserved)
              </span>
              <p className="rounded-lg bg-slate-50 border border-slate-200/70 p-2.5 text-slate-600 font-mono text-[11px]">
                {log.beforeValue || '—'}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-blue-200/80 p-4 space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#00397F] block">
                New Value
              </span>
              <p className="rounded-lg bg-blue-50/60 border border-blue-200/70 p-2.5 text-[#00224D] font-mono text-[11px]">
                {log.afterValue || '—'}
              </p>
            </div>
          </div>
        )}

        <div className="rounded-xl bg-slate-100 border border-slate-200 p-3.5 flex items-start gap-2 text-slate-600">
          <ShieldCheck className="w-4 h-4 text-[#00397F] shrink-0 mt-0.5" />
          <span>Audit records are append-only and retained for compliance verification.</span>
        </div>
      </div>
    </SideModel>
  );
};

export default ViewAuditLog;
