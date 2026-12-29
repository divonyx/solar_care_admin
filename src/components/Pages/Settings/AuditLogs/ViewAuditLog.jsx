import { useEffect, useState } from 'react';
import axios from 'axios';
import { History, Trash2 } from 'lucide-react';
import Loader from '../../../UI/Loader';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';
import { getAuditLogById } from '../../../Redux/Services/auditlogServices';
import { mapApiAuditLog } from './auditLogHelpers';
import { useTranslation } from '../../../../i18n/languageContextValue';

const formatPayload = (val) => {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string') return val;
  try {
    return JSON.stringify(val, null, 2);
  } catch {
    return String(val);
  }
};

const ViewAuditLog = ({ log, onClose, onDelete }) => {
  const { t } = useTranslation();
  const [freshLog, setFreshLog] = useState(log);
  const [loading, setLoading] = useState(false);

  const rawId = log?.rawId;

  useEffect(() => {
    if (!rawId) return;
    const controller = new AbortController();

    const loadDetail = async () => {
      setLoading(true);
      try {
        const res = await getAuditLogById(rawId, controller.signal);
        if (res?.data) {
          setFreshLog(mapApiAuditLog(res.data));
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
  }, [rawId]);

  if (!log) return null;

  const active = freshLog || log;
  const oldText = formatPayload(active.oldValue);
  const newText = formatPayload(active.newValue);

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
                {active.id} · {active.action}
              </h2>
              <StatusBadge status={active.severity} label={active.actionRaw || active.action} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {active.targetId} · {active.timestamp}
            </p>
          </div>
        </div>
      }
      headerActions={
        onDelete && (
          <button
            type="button"
            onClick={() => onDelete(active)}
            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t('auditLogs.view.delete')}</span>
          </button>
        )
      }
    >
      <div className="p-5 space-y-4 bg-[#F8FAFC] min-h-full text-xs">
        {loading && (
          <div className="bg-white rounded-xl border border-slate-200/80 px-3.5 py-2.5">
            <Loader variant="inline" size="sm" text={t('auditLogs.view.loading')} />
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {t('auditLogs.view.metadataTitle')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-start gap-2">
              <div className="min-w-0">
                <span className="text-slate-400 block">{t('auditLogs.view.actorRole')}</span>
                <span className="font-semibold text-slate-800 block">
                  {active.actorName} ({active.actorRole})
                </span>
                {(active.actorEmail || active.actorPhone) && (
                  <span className="text-[11px] text-slate-500 truncate block">
                    {[active.actorEmail, active.actorPhone].filter(Boolean).join(' · ')}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div>
                <span className="text-slate-400 block">{t('auditLogs.view.entityRecordId')}</span>
                <span className="font-semibold text-slate-800">{active.targetId}</span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div>
                <span className="text-slate-400 block">{t('auditLogs.view.timestamp')}</span>
                <span className="font-semibold text-slate-800">{active.timestamp}</span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div>
                <span className="text-slate-400 block">{t('auditLogs.view.sourceIp')}</span>
                <span className="font-mono font-semibold text-slate-700">{active.ipAddress}</span>
              </div>
            </div>
            <div className="sm:col-span-2 flex items-start gap-2 pt-2 border-t border-slate-100">
              <div className="min-w-0">
                <span className="text-slate-400 block">{t('auditLogs.view.userAgent')}</span>
                <span className="font-mono text-[11px] text-slate-600 break-all">
                  {active.userAgent}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {t('auditLogs.view.descriptionTitle')}
          </h3>
          <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
            {active.description}
          </p>
        </div>

        {(oldText || newText) && (
          <div className="grid grid-cols-1 gap-3">
            {oldText && (
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  {t('auditLogs.view.oldValueTitle')}
                </span>
                <pre className="rounded-lg bg-slate-50 border border-slate-200/70 p-3 text-slate-700 font-mono text-[11px] overflow-x-auto max-h-64 overflow-y-auto whitespace-pre-wrap break-words">
                  {oldText}
                </pre>
              </div>
            )}
            {newText && (
              <div className="bg-white rounded-xl border border-blue-200/80 p-4 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#00397F] block">
                  {t('auditLogs.view.newValueTitle')}
                </span>
                <pre className="rounded-lg bg-blue-50/60 border border-blue-200/70 p-3 text-[#00224D] font-mono text-[11px] overflow-x-auto max-h-80 overflow-y-auto whitespace-pre-wrap break-words">
                  {newText}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </SideModel>
  );
};

export default ViewAuditLog;