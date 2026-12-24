import {
  AlertTriangle,
  Bell,
  Clock,
  Info,
  Link2,
  Mail,
  MessageSquare,
  RefreshCw,
  Smartphone,
  User,
} from 'lucide-react';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';


const ViewNotification = ({ notification, onClose, onRetry }) => {
  if (!notification) return null;

  const channelIconMap = {
    Push: Smartphone,
    SMS: MessageSquare,
    WhatsApp: MessageSquare,
    Email: Mail,
  };
  const ChannelIcon = channelIconMap[notification.channel] || Bell;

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
                {notification.id} · {notification.title}
              </h2>
              <StatusBadge status={notification.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {notification.type} · {notification.channel} · Created {notification.createdDate}
            </p>
          </div>
        </div>
      }
      headerActions={
        notification.status === 'Failed' && (
          <button
            type="button"
            onClick={() => onRetry?.(notification.id)}
            className="inline-flex items-center gap-1 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Delivery</span>
          </button>
        )
      }
    >
      <div className="p-5 space-y-4 bg-[#F8FAFC] min-h-full">
        {notification.status === 'Failed' && notification.failureReason && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-2.5 text-xs text-rose-900">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Delivery Failure Reason</p>
              <p className="mt-0.5 text-rose-800">{notification.failureReason}</p>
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
              <span className="font-semibold text-slate-800">{notification.title}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Category</span>
              <span className="font-semibold text-slate-800">{notification.type}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Customer / Recipient</span>
              <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#00397F]" />
                {notification.customerName} ({notification.recipientTarget})
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Notification Channel</span>
              <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                <ChannelIcon className="w-3.5 h-3.5 text-sky-600" />
                {notification.channel}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Related Record</span>
              <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-slate-400" />
                {notification.relatedRef || 'System Alert'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Sent Time & Delivery Status</span>
              <div className="flex items-center gap-2 mt-0.5">
                <StatusBadge status={notification.status} />
                <span className="text-slate-500 inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {notification.sentDate}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Message Content
          </h3>
          <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed bg-slate-50 rounded-lg border border-slate-200/70 p-3.5">
            {notification.message}
          </p>
        </div>

        <div className="rounded-xl bg-slate-100 border border-slate-200 p-3.5 flex items-start gap-2 text-xs text-slate-600">
          <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <span>
            Delivery depends on configured provider status (FCM / SMS / WhatsApp / Email) and
            customer notification consent settings.
          </span>
        </div>
      </div>
    </SideModel>
  );
};

export default ViewNotification;