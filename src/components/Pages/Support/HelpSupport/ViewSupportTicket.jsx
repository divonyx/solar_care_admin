import { useState } from 'react';
import { CheckCircle2, Clock, History, LifeBuoy, Send } from 'lucide-react';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';

const ViewSupportTicket = ({ ticket, onClose, onReply, onResolve }) => {
  const [replyText, setReplyText] = useState('');

  if (!ticket) return null;

  const handleReplySubmit = (event) => {
    event.preventDefault();
    if (!replyText.trim()) return;
    onReply?.(ticket.id, replyText.trim());
    setReplyText('');
  };

  return (
    <SideModel
      isOpen={Boolean(ticket)}
      onClose={onClose}
      size="lg"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200/80 text-[#00397F] flex items-center justify-center shrink-0">
            <LifeBuoy className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {ticket.id} · {ticket.subject}
              </h2>
              <StatusBadge status={ticket.priority} />
              <StatusBadge status={ticket.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {ticket.category} · Submitted {ticket.submittedDate}
            </p>
          </div>
        </div>
      }
      headerActions={
        ticket.status !== 'Resolved' &&
        ticket.status !== 'Closed' && (
          <button
            type="button"
            onClick={() => onResolve?.(ticket.id)}
            className="inline-flex items-center gap-1 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-2.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Mark Resolved</span>
          </button>
        )
      }
    >
      <div className="p-5 space-y-4 bg-[#F8FAFC] min-h-full">
        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Issue Description
          </h3>
          <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
            {ticket.description}
          </p>
        </div>

        {ticket.resolutionSummary && (
          <div className="rounded-xl border border-blue-200 bg-blue-50/75 p-4 text-xs space-y-1">
            <p className="font-bold text-[#00224D] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#00397F]" />
              Resolution Tracking
            </p>
            <p className="text-[#00397F]">{ticket.resolutionSummary}</p>
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-[#00397F]" />
            Support Ticket History ({ticket.history.length})
          </h3>
          <div className="space-y-2.5">
            {ticket.history.map((entry, idx) => (
              <div
                key={`${entry.at}-${idx}`}
                className={`rounded-lg border p-3 text-xs ${entry.role === 'Support Team'
                  ? 'bg-blue-50/50 border-blue-200/80'
                  : 'bg-slate-50 border-slate-200/80'}`}
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-bold text-slate-700">
                    {entry.sender} ({entry.role})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {entry.at}
                  </span>
                </div>
                <p className="text-slate-700 mt-1">{entry.message}</p>
              </div>
            ))}
          </div>

          {ticket.status !== 'Closed' && (
            <form onSubmit={handleReplySubmit} className="pt-2 border-t border-slate-100 space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Reply to Support
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write follow-up message or screenshot reference..."
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs sm:text-sm focus:border-[#00397F] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Reply</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </SideModel>
  );
};

export default ViewSupportTicket;