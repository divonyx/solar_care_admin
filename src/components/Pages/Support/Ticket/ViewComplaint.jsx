import { useState } from 'react';
import {
  AlertOctagon,
  Building2, CheckCircle2,
  Clock, Edit3, Image,
  Lock, MessageSquare,
  MessageSquareWarning,
  Phone, RotateCcw,
  Send, User, UserCog,
  Video,
} from 'lucide-react';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';


const ViewComplaint = ({
  complaint,
  onClose,
  onEdit,
  onQuickAction,
  onPostMessage,
}) => {
  const [drawerTab, setDrawerTab] = useState('details');
  const [messageType, setMessageType] = useState('response');
  const [messageText, setMessageText] = useState('');

  if (!complaint) return null;

  const handleSendMessage = (event) => {
    event.preventDefault();
    if (!messageText.trim()) return;
    onPostMessage?.(complaint.id, {
      kind: messageType,
      text: messageText.trim(),
    });
    setMessageText('');
  };

  return (
    <SideModel
      isOpen={Boolean(complaint)}
      onClose={onClose}
      size="xl"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-200/80 text-rose-600 flex items-center justify-center shrink-0">
            <MessageSquareWarning className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {complaint.id} · {complaint.category}
              </h2>
              <StatusBadge status={complaint.priority} />
              <StatusBadge status={complaint.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {complaint.customerName} · Booking {complaint.relatedBooking} · Submitted{' '}
              {complaint.submittedAt}
            </p>
          </div>
        </div>
      }
      headerActions={
        <button
          type="button"
          onClick={() => onEdit?.(complaint)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Assign / Update</span>
        </button>
      }
    >
      <div className="flex flex-col h-full">
        <div className="px-5 pt-2 border-b border-slate-200 flex items-center gap-5 overflow-x-auto bg-white shrink-0">
          {[
            {
              key: 'details',
              label: 'Ticket Details & Evidence'
            },
            {
              key: 'timeline',
              label: `Timeline & Conversation (${complaint.conversation.length})`,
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
          {drawerTab === 'details' && (
            <>
              <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 flex flex-wrap items-center gap-2">
                {complaint.status === 'Submitted' && (
                  <button
                    type="button"
                    onClick={() => onQuickAction?.('acknowledge', complaint)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Acknowledge Complaint</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onEdit?.(complaint)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <UserCog className="w-3.5 h-3.5 text-[#00397F]" />
                  <span>Assign Staff / Change Priority</span>
                </button>
                {complaint.status !== 'Resolved' && complaint.status !== 'Rejected' && (
                  <>
                    <button
                      type="button"
                      onClick={() => onQuickAction?.('escalate', complaint)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                    >
                      <AlertOctagon className="w-3.5 h-3.5" />
                      <span>Escalate Complaint</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickAction?.('resolve', complaint)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Resolve Complaint</span>
                    </button>
                  </>
                )}
                {complaint.status === 'Resolved' && (
                  <button
                    type="button"
                    onClick={() => onQuickAction?.('reopen', complaint)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reopen Complaint</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#00397F]" />
                    Customer Information
                  </h3>
                  <p className="font-bold text-slate-900 text-sm">{complaint.customerName}</p>
                  <p className="text-slate-600 inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#00397F]" />
                    {complaint.customerMobile}
                  </p>
                  <p className="text-slate-500">
                    Preferred Contact: <strong className="text-slate-700">{complaint.preferredContactTime}</strong>
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-sky-600" />
                    Related Service Details
                  </h3>
                  <p className="font-bold text-slate-900 text-sm">{complaint.propertyName}</p>
                  <p className="text-slate-600">
                    Installation: <strong>{complaint.installationId || 'INST-Linked'}</strong> ·
                    Subscription: <strong>{complaint.subscriptionId}</strong>
                  </p>
                  <p className="text-slate-600">
                    Service Visit: <strong>{complaint.relatedService || '—'}</strong> · Booking:{' '}
                    <strong>{complaint.relatedBooking}</strong>
                  </p>
                  <p className="text-slate-500">
                    Assigned Staff: <strong className="text-slate-800">{complaint.assignedStaff}</strong>
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Complaint Description
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  {complaint.description}
                </p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Uploaded Photos & Videos ({complaint.attachments.length})
                </h3>
                {complaint.attachments.length === 0 ? (
                  <p className="text-slate-400">No photos or videos attached by the customer.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {complaint.attachments.map((att, idx) => (
                      <div
                        key={`${att.name}-${idx}`}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-center gap-2.5"
                      >
                        <span className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                          {att.kind === 'video' ? (
                            <Video className="w-4 h-4 text-violet-600" />
                          ) : (
                            <Image className="w-4 h-4 text-sky-600" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 truncate">{att.name}</p>
                          <p className="text-[11px] text-slate-400 capitalize">
                            {att.kind} attachment · Verified
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {complaint.resolutionNotes && (
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 space-y-1 text-xs">
                  <p className="font-bold text-[#00224D]">Resolution Notes</p>
                  <p className="text-[#00397F]">{complaint.resolutionNotes}</p>
                </div>
              )}
            </>
          )}

          {drawerTab === 'timeline' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#00397F]" />
                  Complaint Status Timeline
                </h3>
                <ol className="relative border-l-2 border-blue-200 ml-2.5 space-y-3.5 pl-5">
                  {complaint.timeline.map((step, idx) => (
                    <li key={`${step.status}-${idx}`} className="relative">
                      <span className="absolute -left-[27px] top-0.5 w-3.5 h-3.5 rounded-full bg-[#00397F] ring-4 ring-white" />
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-800">{step.status}</span>
                        <span className="text-slate-400">{step.at}</span>
                      </div>
                      {step.note && <p className="text-[11.5px] text-slate-500 mt-0.5">{step.note}</p>}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-sky-600" />
                  Conversation & Internal Notes
                </h3>

                <div className="space-y-2.5">
                  {complaint.conversation.map((entry, idx) => {
                    const isInternal = entry.kind === 'internal';
                    return (
                      <div
                        key={`${entry.at}-${idx}`}
                        className={`rounded-xl border p-3 text-xs ${isInternal
                          ? 'bg-amber-50/70 border-amber-200'
                          : entry.senderRole === 'Customer'
                            ? 'bg-slate-50 border-slate-200'
                            : 'bg-blue-50/60 border-blue-200'}`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-bold text-slate-800 inline-flex items-center gap-1">
                            {isInternal && <Lock className="w-3 h-3 text-amber-700" />}
                            {entry.sender} ({isInternal ? 'Internal Note' : entry.senderRole})
                          </span>
                          <span className="text-slate-400">{entry.at}</span>
                        </div>
                        <p className="text-slate-700 mt-1">{entry.text}</p>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleSendMessage}
                  className="pt-3 border-t border-slate-100 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMessageType('response')}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${messageType === 'response'
                        ? 'bg-[#00397F] text-white'
                        : 'bg-slate-100 text-slate-600'}`}
                    >
                      Admin Response (Customer)
                    </button>
                    <button
                      type="button"
                      onClick={() => setMessageType('internal')}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${messageType === 'internal'
                        ? 'bg-amber-600 text-white'
                        : 'bg-slate-100 text-slate-600'}`}
                    >
                      Internal Staff Note
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder={
                        messageType === 'internal'
                          ? 'Add internal note (only visible to staff)...'
                          : 'Reply to customer...'
                      }
                      className="flex-1 min-w-0 rounded-lg border border-slate-200 px-3 py-2 text-xs sm:text-sm focus:border-[#00397F] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Post</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </SideModel>
  );
};

export default ViewComplaint;