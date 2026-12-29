import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  Check, CheckCheck,
  ExternalLink,
  FileText, Loader2,
  Lock, Paperclip,
  MessageSquare,
  Send, Trash2, X,
} from 'lucide-react';
import ConfirmModel from '../../../UI/ConfirmModel';
import Loader from '../../../UI/Loader';
import {
  deleteComplaintMessage,
  getComplaintMessages,
  markComplaintMessagesRead,
  sendComplaintMessage,
} from '../../../Redux/Services/complaintServices';
import { resolveMediaUrl, resolveProfileImageUrl } from '../../../../utils/auth';
import { formatDateTime } from './complaintHelpers';
import { useTranslation } from '../../../../i18n/languageContextValue';

const isImageFile = (pathOrUrl = '') =>
  /\.(png|jpe?g|webp|gif|bmp|svg)(\?.*)?$/i.test(String(pathOrUrl));

const getFilename = (pathOrUrl, fallback = 'attachment') => {
  if (!pathOrUrl) return fallback;
  const parts = String(pathOrUrl).split('/');
  return parts[parts.length - 1] || fallback;
};

const getInitials = (name = 'U') =>
  String(name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'U';

const buildMessageAttachments = (msg) => {
  const paths = Array.isArray(msg?.attachments) ? msg.attachments : [];
  const urls = Array.isArray(msg?.attachment_urls) ? msg.attachment_urls : [];
  const source = paths.length > 0 ? paths : urls;
  return source.map((entry, idx) => {
    const raw = entry || urls[idx];
    return {
      name: getFilename(raw, `Attachment ${idx + 1}`),
      url: resolveMediaUrl(raw),
      isImage: isImageFile(raw),
    };
  });
};

const SenderAvatar = ({ sender, isAdmin }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const avatarUrl = resolveProfileImageUrl(sender);
  const name = sender?.name || (isAdmin ? 'Admin' : 'Customer');

  if (avatarUrl && !imgFailed) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        onError={() => setImgFailed(true)}
        className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200 shrink-0"
      />
    );
  }

  return (
    <span
      className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${isAdmin ? 'bg-[#00397F] text-white' : 'bg-slate-200 text-slate-700'}`}
    >
      {getInitials(name)}
    </span>
  );
};

const ComplaintChat = ({
  complaintId,
  initialMessages = null,
  initialUnreadCount = 0,
  onMessagesChange,
  onUnreadChange,
}) => {
  const { t } = useTranslation();
  const [messages, setMessages] = useState(() =>
    Array.isArray(initialMessages) ? initialMessages : []
  );
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [loading, setLoading] = useState(() => !Array.isArray(initialMessages));
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [messageText, setMessageText] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [files, setFiles] = useState([]);
  const [fieldError, setFieldError] = useState('');
  const [sending, setSending] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef(null);
  const bottomRef = useRef(null);
  const markedReadForRef = useRef(null);
  const messagesRef = useRef(messages);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const syncMessages = (nextList) => {
    setMessages(nextList);
    onMessagesChange?.(nextList);
  };

  const syncUnread = (nextUnread) => {
    setUnreadCount(nextUnread);
    onUnreadChange?.(nextUnread);
  };

  const loadMessages = async ({ silent = false, signal } = {}) => {
    if (!complaintId) return;
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMsg('');
    try {
      const res = await getComplaintMessages(complaintId, signal);
      const list = Array.isArray(res?.data) ? res.data : [];
      syncMessages(list);
      syncUnread(Number(res?.unread_count ?? 0));
    } catch (err) {
      if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
        return;
      }
      const msg = err.response?.data?.message || err.message || t('complaints.chat.errLoad');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  };

  useEffect(() => {
    if (Array.isArray(initialMessages) || !complaintId) return;
    const controller = new AbortController();

    const fetchInitialMessages = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getComplaintMessages(complaintId, controller.signal);
        if (controller.signal.aborted) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        syncMessages(list);
        syncUnread(Number(res?.unread_count ?? 0));
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        const msg = err.response?.data?.message || err.message || t('complaints.chat.errLoad');
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchInitialMessages();
    return () => controller.abort();
  }, [complaintId]);

  useEffect(() => {
    if (!complaintId || loading || unreadCount <= 0) return;
    if (markedReadForRef.current === `${complaintId}-${unreadCount}`) return;
    markedReadForRef.current = `${complaintId}-${unreadCount}`;

    const markRead = async () => {
      try {
        await markComplaintMessagesRead(complaintId);
        const readAt = new Date().toISOString();
        const updated = messagesRef.current.map((m) =>
          m.sender_role !== 'admin' && !m.is_read
            ? { ...m, is_read: true, read_at: readAt }
            : m
        );
        syncMessages(updated);
        syncUnread(0);
      } catch {
        markedReadForRef.current = null;
      }
    };

    markRead();
  }, [complaintId, loading, unreadCount]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  const handleFilePick = (e) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length > 0) {
      setFiles((prev) => [...prev, ...picked]);
      if (fieldError) setFieldError('');
    }
    e.target.value = '';
  };

  const handleRemoveFile = (index) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = messageText.trim();
    if (!trimmed && files.length === 0) {
      setFieldError(t('complaints.chat.errEmptySend'));
      return;
    }

    setFieldError('');
    setSending(true);
    try {
      const formData = new FormData();
      formData.append('message', trimmed);
      formData.append('is_internal', String(isInternal));
      files.forEach((file) => {
        formData.append('attachments', file);
      });

      const res = await sendComplaintMessage(complaintId, formData);
      if (res?.data) {
        syncMessages([...messages, res.data]);
      } else {
        await loadMessages({ silent: true });
      }
      setMessageText('');
      setFiles([]);
      toast.success(res?.message || t('complaints.chat.msgSent'));
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('complaints.chat.errSend');
      setFieldError(msg);
      toast.error(msg);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteComplaintMessage(complaintId, deleteTarget.id);
      syncMessages(messages.filter((m) => m.id !== deleteTarget.id));
      toast.success(res?.message || t('complaints.chat.msgDeleted'));
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('complaints.chat.errDelete');
      toast.error(msg);
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 flex flex-col min-h-[420px] max-h-[calc(100vh-230px)] overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <MessageSquare className="w-4 h-4 text-[#00397F] shrink-0" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 truncate">
            {t('complaints.chat.title')}
          </h3>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mx-4 mt-3 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700"
        >
          {errorMsg}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#F8FAFC]">
        {loading ? (
          <Loader size="md" text={t('complaints.chat.loading')} />
        ) : messages.length === 0 ? (
          <div className="h-full min-h-[180px] flex flex-col items-center justify-center text-center text-xs text-slate-400 gap-1.5">
            <MessageSquare className="w-7 h-7 text-slate-300" />
            <p className="font-semibold text-slate-500">{t('complaints.chat.emptyTitle')}</p>
            <p>{t('complaints.chat.emptySubtitle')}</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isAdmin = msg.sender_role === 'admin';
            const internal = Boolean(msg.is_internal);
            const attachments = buildMessageAttachments(msg);
            const bubbleCls = internal
              ? 'bg-amber-50 border border-amber-200 text-amber-950'
              : isAdmin
                ? 'bg-[#00397F] text-white'
                : 'bg-white border border-slate-200 text-slate-800';

            return (
              <div
                key={msg.id}
                className={`flex items-end gap-2 ${isAdmin ? 'justify-end' : 'justify-start'}`}
              >
                {!isAdmin && <SenderAvatar sender={msg.sender} isAdmin={false} />}

                <div
                  className={`group max-w-[82%] sm:max-w-[74%] flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-1.5 mb-1 px-0.5 text-[10.5px] text-slate-400">
                    <span className="font-semibold text-slate-600">
                      {msg.sender?.name ||
                        (isAdmin ? t('complaints.chat.adminName') : t('complaints.chat.customerName'))}
                    </span>
                    {internal && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 text-amber-800 px-1.5 py-0.5 text-[9.5px] font-bold">
                        <Lock className="w-2.5 h-2.5" />
                        {t('complaints.chat.internal')}
                      </span>
                    )}
                    <span>{formatDateTime(msg.created_at)}</span>
                  </div>

                  <div className={`flex items-center gap-1.5 ${isAdmin ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] shadow-xs ${bubbleCls}`}>
                      {msg.message && (
                        <p className="whitespace-pre-wrap break-words leading-relaxed">
                          {msg.message}
                        </p>
                      )}

                      {attachments.length > 0 && (
                        <div className={`grid gap-2 ${msg.message ? 'mt-2' : ''} ${attachments.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                          {attachments.map((att, idx) =>
                            att.isImage && att.url ? (
                              <a
                                key={`${att.name}-${idx}`}
                                href={att.url}
                                target="_blank"
                                rel="noreferrer"
                                className="block rounded-lg overflow-hidden border border-black/10 bg-black/5"
                              >
                                <img
                                  src={att.url}
                                  alt={att.name}
                                  className="max-h-40 w-full object-cover"
                                />
                              </a>
                            ) : (
                              <a
                                key={`${att.name}-${idx}`}
                                href={att.url || '#'}
                                target="_blank"
                                rel="noreferrer"
                                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium border ${isAdmin && !internal
                                  ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'}`}
                              >
                                <FileText className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate max-w-[160px]">{att.name}</span>
                                <ExternalLink className="w-3 h-3 shrink-0 opacity-75" />
                              </a>
                            )
                          )}
                        </div>
                      )}
                    </div>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(msg)}
                        title={t('complaints.chat.deleteMessageTitle')}
                        aria-label={t('complaints.chat.deleteMessageTitle')}
                        className="p-1.5 rounded-lg text-slate-300 hover:text-rose-600 hover:bg-rose-50 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {isAdmin && !internal && (
                    <span className="mt-0.5 px-1 inline-flex items-center gap-1 text-[10px] text-slate-400">
                      {msg.is_read ? (
                        <>
                          <CheckCheck className="w-3 h-3 text-[#00397F]" />
                          <span>{t('complaints.chat.read')}</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3 h-3" />
                          <span>{t('complaints.chat.sent')}</span>
                        </>
                      )}
                    </span>
                  )}
                </div>

                {isAdmin && <SenderAvatar sender={msg.sender} isAdmin />}
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSend}
        noValidate
        className="border-t border-slate-200 bg-white p-3 space-y-2.5 shrink-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-[#00397F] cursor-pointer"
          >
            <Paperclip className="w-3.5 h-3.5" />
            <span>{t('complaints.chat.attachFile')}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.pdf,.doc,.docx"
            onChange={handleFilePick}
            className="hidden"
          />
        </div>

        {files.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {files.map((file, idx) => (
              <span
                key={`${file.name}-${idx}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-[11px] font-medium text-[#00397F]"
              >
                <FileText className="w-3 h-3 shrink-0" />
                <span className="truncate max-w-[160px]">{file.name}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveFile(idx)}
                  aria-label={`${t('complaints.chat.removeFile')} ${file.name}`}
                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex items-end gap-2">
          <textarea
            rows={2}
            value={messageText}
            onChange={(e) => {
              setMessageText(e.target.value);
              if (fieldError) setFieldError('');
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              isInternal
                ? t('complaints.chat.placeholderInternal')
                : t('complaints.chat.placeholderReply')
            }
            className={`flex-1 min-w-0 resize-none rounded-xl border px-3 py-2 text-xs sm:text-sm focus:outline-none ${fieldError
              ? 'border-red-500 focus:border-red-500'
              : isInternal
                ? 'border-amber-200 bg-amber-50/30 focus:border-amber-500'
                : 'border-slate-200 focus:border-[#00397F]'}`}
          />
          <button
            type="submit"
            disabled={sending}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-60 cursor-pointer shrink-0 transition-colors ${isInternal ? 'bg-amber-600 hover:bg-amber-700' : 'bg-[#00397F] hover:bg-[#002B61]'}`}
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{t('complaints.chat.send')}</span>
          </button>
        </div>
        {fieldError && <p className="text-xs text-red-600">{fieldError}</p>}
      </form>

      {deleteTarget && (
        <ConfirmModel
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
          loading={deleting}
          variant="danger"
          title={t('complaints.chat.deleteModalTitle')}
          description={t('complaints.chat.deleteModalDesc')}
          confirmLabel={t('complaints.chat.deleteModalConfirm')}
        />
      )}
    </div>
  );
};

export default ComplaintChat;