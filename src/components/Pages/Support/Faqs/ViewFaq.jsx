import { useEffect, useState } from 'react';
import axios from 'axios';
import { HelpCircle } from 'lucide-react';
import Loader from '../../../UI/Loader';
import SideModel from '../../../UI/SideModel';
import StatusBadge from '../../../UI/StatusBadge';
import { getFaqById } from '../../../Redux/Services/faqServices';
import { useTranslation } from '../../../../i18n/languageContextValue';

const formatDateTime = (iso) => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const ViewFaq = ({
  faq,
  onClose,
}) => {
  const { t } = useTranslation();
  const [freshFaq, setFreshFaq] = useState(faq);
  const [loading, setLoading] = useState(false);

  const faqId = faq?.id;

  useEffect(() => {
    if (!faqId) return;
    const controller = new AbortController();

    const loadDetail = async () => {
      setLoading(true);
      try {
        const res = await getFaqById(faqId, controller.signal);
        if (!controller.signal.aborted && res?.data) {
          setFreshFaq(res.data);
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
  }, [faqId]);

  if (!faq) return null;

  const active = freshFaq || faq;
  const isActive = Boolean(active.is_active);

  return (
    <SideModel
      isOpen={Boolean(faq)}
      onClose={onClose}
      size="lg"
      noPadding
      headerContent={
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200/80 text-[#00397F] flex items-center justify-center shrink-0">
            <HelpCircle className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {t('faqs.view.title')}
              </h2>
              <StatusBadge status={isActive ? 'Active' : 'Inactive'} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {t('faqs.view.updated')} {formatDateTime(active.updated_at || active.created_at)}
            </p>
          </div>
        </div>
      }
    >
      <div className="p-5 space-y-4 bg-[#F8FAFC] min-h-full text-xs">
        {loading && (
          <div className="bg-white rounded-xl border border-slate-200/80 px-3.5 py-2.5">
            <Loader variant="inline" size="sm" text={t('faqs.view.refreshing')} />
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {t('faqs.view.question')}
          </h3>
          <p className="text-sm font-bold text-slate-900 leading-relaxed">{active.question}</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {t('faqs.view.answer')}
          </h3>
          <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed whitespace-pre-wrap">
            {active.answer}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <span className="text-slate-400 block">{t('faqs.view.createdAt')}</span>
            <span className="font-semibold text-slate-800">
              {formatDateTime(active.created_at)}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">{t('faqs.view.lastUpdated')}</span>
            <span className="font-semibold text-slate-800">
              {formatDateTime(active.updated_at)}
            </span>
          </div>
        </div>
      </div>
    </SideModel>
  );
};

export default ViewFaq;