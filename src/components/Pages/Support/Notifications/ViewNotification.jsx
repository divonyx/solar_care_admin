import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  Clock,
  Info,
  Link2,
  Mail,
  MessageSquare,
  Smartphone,
  Trash2,
  User,
} from 'lucide-react';
import Loader from '../../../UI/Loader';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';
import { getNotificationById } from '../../../Redux/Services/notificationServices';
import { mapApiNotification } from './notificationHelpers';

const ViewNotification = ({ notification, onClose, onDelete }) => {
  const [freshNotification, setFreshNotification] = useState(notification);
  const [loading, setLoading] = useState(false);

  const rawId = notification?.rawId;

  useEffect(() => {
    if (!rawId) return;
    const controller = new AbortController();

    const loadDetail = async () => {
      setLoading(true);
      try {
        const res = await getNotificationById(rawId, controller.signal);
        if (!controller.signal.aborted && res?.data) {
          setFreshNotification(mapApiNotification(res.data));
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

  if (!notification) return null;

  const active = freshNotification || notification;

  const channelIconMap = {
    Push: Smartphone,
    SMS: MessageSquare,
    WhatsApp: MessageSquare,
    Email: Mail,
  };
  const ChannelIcon = channelIconMap[active.channel] || Bell;

  return (
    <SideModel
      isOpen={Boolean(notification)}
      onClose={onClose}
      size="lg"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200/80 text-[#00397F] flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {active.id} · {active.title}
              </h2>
              <StatusBadge status={active.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {active.type} · {active.channel} · Created {active.createdDate}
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
            <span>Delete</span>
          </button>
        )
      }
    >
      <div className="p-5 space-y-4 bg-[#F8FAFC] min-h-full">
        {loading && (
          <div className="bg-white rounded-xl border border-slate-200/80 px-3.5 py-2.5">
            <Loader variant="inline" size="sm" text="Refreshing notification details..." />
          </div>
        )}

        {active.statusRaw === 'failed' && active.failureReason && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-2.5 text-xs text-rose-900">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Delivery Failure Reason</p>
              <p className="mt-0.5 text-rose-800">{active.failureReason}</p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3 text-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Notification Metadata
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <span className="text-slate-400 block">Notification Title</span>
              <span className="font-semibold text-slate-800">{active.title}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Category</span>
              <span className="font-semibold text-slate-800">{active.type}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Customer / Recipient</span>
              <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#00397F]" />
                {active.customerName}
                {active.recipientTarget && active.recipientTarget !== '—'
                  ? ` (${active.recipientTarget})`
                  : ''}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Notification Channel</span>
              <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                <ChannelIcon className="w-3.5 h-3.5 text-sky-600" />
                {active.channel}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Related Record</span>
              <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-slate-400" />
                {active.relatedRef || 'System Alert'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Sent Time &amp; Delivery Status</span>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <StatusBadge status={active.status} />
                <span className="text-slate-500 inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {active.sentDate}
                </span>
              </div>
            </div>
            <div>
              <span className="text-slate-400 block">Read Status</span>
              <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5 mt-0.5">
                <CheckCheck className={`w-3.5 h-3.5 ${active.isRead ? 'text-[#00397F]' : 'text-slate-300'}`} />
                {active.isRead ? `Read${active.readAt ? ` · ${active.readAt}` : ''}` : 'Unread'}
              </span>
            </div>
            {active.scheduledAt && (
              <div>
                <span className="text-slate-400 block">Scheduled For</span>
                <span className="font-semibold text-slate-800">{active.scheduledAt}</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Message Content
          </h3>
          <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed bg-slate-50 rounded-lg border border-slate-200/70 p-3.5">
            {active.message}
          </p>
        </div>

        <div className="rounded-xl bg-slate-100 border border-slate-200 p-3.5 flex items-start gap-2 text-xs text-slate-600">
          <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <span>
            Delivery depends on configured notification channels in Settings and customer consent.
          </span>
        </div>
      </div>
    </SideModel>
  );
};

export default ViewNotification;
