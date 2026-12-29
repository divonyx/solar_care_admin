import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Building2, CheckCircle2,
  Clock, ExternalLink,
  Image, Loader2,
  Lock, MessageSquare,
  MessageSquareWarning,
  Phone, RotateCcw,
  Send, Trash2,
  User, Video,
} from 'lucide-react';
import Loader from '../../../UI/Loader';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';
import {
  getComplaintById,
  getComplaintMessages,
} from '../../../Redux/Services/complaintServices';
import ComplaintChat from './ComplaintChat';
import { mapApiComplaint } from './complaintHelpers';
import { useTranslation } from '../../../../i18n/languageContextValue';

const ViewComplaint = ({
  complaint,
  submitting = false,
  onClose,
  onEdit,
  onQuickAction,
  onPostMessage,
}) => {
  const { t } = useTranslation();
  const [drawerTab, setDrawerTab] = useState('details');
  const [freshComplaint, setFreshComplaint] = useState(complaint);
  const [chatMessages, setChatMessages] = useState(null);
  const [chatUnreadCount, setChatUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [messageType, setMessageType] = useState('response');
  const [messageText, setMessageText] = useState('');
  const [messageError, setMessageError] = useState('');

  const rawId = complaint?.rawId;

  useEffect(() => {
    if (!rawId) return;
    const controller = new AbortController();

    const loadDetail = async () => {
      setLoading(true);
      try {
        const [detailRes, messagesRes] = await Promise.allSettled([
          getComplaintById(rawId, controller.signal),
          getComplaintMessages(rawId, controller.signal),
        ]);

        if (controller.signal.aborted) return;

        if (detailRes.status === 'fulfilled' && detailRes.value?.data) {
          setFreshComplaint(mapApiComplaint(detailRes.value.data));
        }
        if (messagesRes.status === 'fulfilled') {
          setChatMessages(
            Array.isArray(messagesRes.value?.data) ? messagesRes.value.data : []
          );
          setChatUnreadCount(Number(messagesRes.value?.unread_count ?? 0));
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

  if (!complaint) return null;

  const active = freshComplaint || complaint;

  const handleSendMessage = async (event) => {
    event.preventDefault();
    if (!messageText.trim()) {
      setMessageError(t('complaints.view.errEmptyMessage'));
      return;
    }
    setMessageError('');
    try {
      await onPostMessage?.(active.rawId, {
        kind: messageType,
        text: messageText.trim(),
      });
      setMessageText('');
    } catch {
      // Toast handled by parent
    }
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
                {active.id} · {t(`complaints.categoryOptions.${active.categoryRaw}`, active.category)}
              </h2>
              <StatusBadge status={active.priority} />
              <StatusBadge status={active.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {active.customerName} · {active.subscriptionId} · {t('complaints.view.submitted')} {active.submittedAt}
            </p>
          </div>
        </div>
      }
    >
      <div className="flex flex-col h-full">
        <div className="px-5 pt-2 border-b border-slate-200 flex items-center gap-5 overflow-x-auto bg-white shrink-0">
          {[
            {
              key: 'details',
              label: t('complaints.view.tabDetails'),
            },
            {
              key: 'chat',
              label: `${t('complaints.view.tabChat')} (${Array.isArray(chatMessages) ? chatMessages.length : 0})`,
              badge: chatUnreadCount,
            }
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setDrawerTab(tab.key)}
              className={`py-2.5 text-xs sm:text-[13px] font-semibold border-b-2 whitespace-nowrap inline-flex items-center gap-1.5 transition-colors cursor-pointer ${drawerTab === tab.key
                ? 'border-[#00397F] text-[#00397F]'
                : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              <span>{tab.label}</span>
              {tab.badge > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F8FAFC]">
          {loading && (
            <div className="bg-white rounded-xl border border-slate-200/80 px-3.5 py-2.5">
              <Loader variant="inline" size="sm" text={t('complaints.view.refreshing')} />
            </div>
          )}

          {drawerTab === 'details' && (
            <>
              <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 flex flex-wrap items-center gap-2">
                {active.statusRaw === 'submitted' && (
                  <button
                    type="button"
                    onClick={() => onQuickAction?.('acknowledge', active)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t('complaints.view.acknowledge')}</span>
                  </button>
                )}
                {active.statusRaw !== 'resolved' && active.statusRaw !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => onQuickAction?.('resolve', active)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t('complaints.view.resolve')}</span>
                  </button>
                )}
                {active.statusRaw === 'resolved' && (
                  <button
                    type="button"
                    onClick={() => onQuickAction?.('reopen', active)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t('complaints.view.reopen')}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onQuickAction?.('delete', active)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t('complaints.view.delete')}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#00397F]" />
                    {t('complaints.view.customerInfo')}
                  </h3>
                  <p className="font-bold text-slate-900 text-sm">{active.customerName}</p>
                  <p className="text-slate-600 inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#00397F]" />
                    {active.customerMobile}
                  </p>
                  <p className="text-slate-500">
                    {t('complaints.view.preferredContact')}{' '}
                    <strong className="text-slate-700">{active.preferredContactTime}</strong>
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-sky-600" />
                    {t('complaints.view.propertySubscription')}
                  </h3>
                  <p className="font-bold text-slate-900 text-sm">{active.propertyName}</p>
                  <p className="text-slate-600">
                    {t('complaints.view.installation')}{' '}
                    <strong>{active.installationName || active.installationId}</strong>
                  </p>
                  <p className="text-slate-600">
                    {t('complaints.view.subscription')} <strong>{active.subscriptionId}</strong>
                    {active.planName ? ` · ${active.planName}` : ''}
                  </p>
                  <p className="text-slate-500">
                    {t('complaints.view.assignedTo')}{' '}
                    <strong className="text-slate-800">
                      {active.assignedTo ? active.assignedStaff : t('complaints.unassigned')}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-1.5 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {active.subject}
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  {active.description || t('complaints.view.noDescription')}
                </p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {t('complaints.view.uploadedAttachments')} ({active.attachments.length})
                </h3>
                {active.attachments.length === 0 ? (
                  <p className="text-slate-400">{t('complaints.view.noAttachments')}</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {active.attachments.map((att, idx) => (
                      <a
                        key={`${att.name}-${idx}`}
                        href={att.url || '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-xl border border-slate-200 bg-slate-50 hover:border-[#00397F] overflow-hidden flex flex-col transition-colors"
                      >
                        {att.kind === 'photo' && att.url ? (
                          <img
                            src={att.url}
                            alt={att.name}
                            className="w-full h-36 object-cover bg-slate-100"
                          />
                        ) : (
                          <div className="w-full h-24 bg-slate-100 flex items-center justify-center">
                            {att.kind === 'video' ? (
                              <Video className="w-6 h-6 text-violet-600" />
                            ) : (
                              <Image className="w-6 h-6 text-sky-600" />
                            )}
                          </div>
                        )}
                        <div className="p-2.5 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800 truncate">{att.name}</p>
                            <p className="text-[11px] text-slate-400 capitalize">
                              {att.kind === 'video'
                                ? t('complaints.view.videoAttachment')
                                : t('complaints.view.photoAttachment')}
                            </p>
                          </div>
                          {att.url && <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                        </div>
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {(active.supportResponse || active.internalNotes) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {active.supportResponse && (
                    <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 space-y-1">
                      <p className="font-bold text-[#00224D]">
                        {t('complaints.view.supportResponseCustomer')}
                      </p>
                      <p className="text-[#00397F]">{active.supportResponse}</p>
                    </div>
                  )}
                  {active.internalNotes && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-1">
                      <p className="font-bold text-amber-900 inline-flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        {t('complaints.view.internalNotes')}
                      </p>
                      <p className="text-amber-800">{active.internalNotes}</p>
                    </div>
                  )}
                </div>
              )}

              {(active.resolutionReason || active.resolutionNotes) && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-1 text-xs">
                  <p className="font-bold text-emerald-900">
                    {t('complaints.view.resolution')}
                    {active.resolutionReason ? `: ${active.resolutionReason}` : ''}
                  </p>
                  {active.resolutionNotes && (
                    <p className="text-emerald-800">{active.resolutionNotes}</p>
                  )}
                  {active.resolvedAt && (
                    <p className="text-[11px] text-emerald-700/80">
                      {t('complaints.view.resolvedOn')} {active.resolvedAt}
                    </p>
                  )}
                </div>
              )}
            </>
          )}

          {drawerTab === 'chat' && (
            <ComplaintChat
              key={active.rawId}
              complaintId={active.rawId}
              initialMessages={chatMessages}
              initialUnreadCount={chatUnreadCount}
              onMessagesChange={setChatMessages}
              onUnreadChange={setChatUnreadCount}
            />
          )}

          {drawerTab === 'timeline' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#00397F]" />
                  {t('complaints.view.timelineTitle')}
                </h3>
                {active.timeline.length === 0 ? (
                  <p className="text-xs text-slate-400">{t('complaints.view.noTimelineEvents')}</p>
                ) : (
                  <ol className="relative border-l-2 border-blue-200 ml-2.5 space-y-3.5 pl-5">
                    {active.timeline.map((step, idx) => (
                      <li key={`${step.status}-${idx}`} className="relative">
                        <span className="absolute -left-[27px] top-0.5 w-3.5 h-3.5 rounded-full bg-[#00397F] ring-4 ring-white" />
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-slate-800">{step.status}</span>
                          <span className="text-slate-400">{step.at}</span>
                        </div>
                        {step.note && (
                          <p className="text-[11.5px] text-slate-600 mt-0.5">{step.note}</p>
                        )}
                        {(step.byName || step.byRole) && (
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {t('complaints.view.by')} {step.byName || step.byRole}
                            {step.byName && step.byRole ? ` (${step.byRole})` : ''}
                          </p>
                        )}
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-sky-600" />
                  {t('complaints.view.postResponseTitle')}
                </h3>

                <form
                  onSubmit={handleSendMessage}
                  noValidate
                  className="space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMessageType('response')}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${messageType === 'response'
                        ? 'bg-[#00397F] text-white'
                        : 'bg-slate-100 text-slate-600'}`}
                    >
                      {t('complaints.view.btnSupportResponse')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMessageType('internal')}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${messageType === 'internal'
                        ? 'bg-amber-600 text-white'
                        : 'bg-slate-100 text-slate-600'}`}
                    >
                      {t('complaints.view.btnInternalNote')}
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => {
                        setMessageText(e.target.value);
                        if (messageError) setMessageError('');
                      }}
                      placeholder={
                        messageType === 'internal'
                          ? t('complaints.view.placeholderInternal')
                          : t('complaints.view.placeholderReply')
                      }
                      className={`flex-1 min-w-0 rounded-lg border px-3 py-2 text-xs sm:text-sm focus:outline-none ${messageError
                        ? 'border-red-500 focus:border-red-500'
                        : 'border-slate-200 focus:border-[#00397F]'}`}
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#00397F] hover:bg-[#002B61] disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer shrink-0"
                    >
                      {submitting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      <span>{t('complaints.view.btnPost')}</span>
                    </button>
                  </div>
                  {messageError && <p className="text-xs text-red-600">{messageError}</p>}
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