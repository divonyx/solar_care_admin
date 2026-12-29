import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  CheckCircle2, Edit3,
  Eye, HelpCircle,
  Plus, Search,
  Trash2, XCircle,
} from 'lucide-react';
import ActionMenu from '../../../UI/ActionMenu';
import ConfirmModel from '../../../UI/ConfirmModel';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import {
  createFaq,
  deleteFaq,
  getFaqs,
  updateFaq,
  updateFaqStatus,
} from '../../../Redux/Services/faqServices';
import AddEditFaqModal from './AddEditFaqModal';
import ViewFaq from './ViewFaq';
import { useTranslation } from '../../../../i18n/languageContextValue';

const formatDate = (iso) => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const Faqs = () => {
  const { t } = useTranslation();
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
    total_pages: 1,
  });
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedFaqId, setSelectedFaqId] = useState(null);
  const [modalState, setModalState] = useState({ isOpen: false, faq: null });
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    type: null,
    faq: null,
  });

  const refreshFaqs = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const loadFaqs = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getFaqs(
          { page: currentPage, limit: pageSize },
          controller.signal
        );
        if (controller.signal.aborted) return;

        const rows = Array.isArray(res?.data) ? res.data : [];
        setFaqs(rows);

        if (res?.pagination) {
          setPagination({
            total: Number(res.pagination.total ?? rows.length),
            page: Number(res.pagination.page ?? currentPage),
            limit: Number(res.pagination.limit ?? pageSize),
            total_pages: Number(res.pagination.total_pages ?? 1),
          });
        } else {
          setPagination({
            total: rows.length,
            page: currentPage,
            limit: pageSize,
            total_pages: 1,
          });
        }
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        const msg = err.response?.data?.message || err.message || t('faqs.toasts.errLoad');
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadFaqs();
    return () => controller.abort();
  }, [currentPage, pageSize, refreshKey, t]);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return faqs.filter((item) => {
      if (statusFilter === 'Active' && !item.is_active) return false;
      if (statusFilter === 'Inactive' && item.is_active) return false;
      if (q) {
        return (
          String(item.question || '').toLowerCase().includes(q) ||
          String(item.answer || '').toLowerCase().includes(q) ||
          String(item.id || '').includes(q)
        );
      }
      return true;
    });
  }, [faqs, searchQuery, statusFilter]);

  const selectedFaq = useMemo(
    () => faqs.find((f) => f.id === selectedFaqId) || null,
    [faqs, selectedFaqId]
  );

  const stats = useMemo(() => {
    const total = pagination.total || faqs.length;
    const active = faqs.filter((f) => Boolean(f.is_active)).length;
    const inactive = faqs.filter((f) => !f.is_active).length;
    return { total, active, inactive };
  }, [faqs, pagination.total]);

  const handleSaveFaq = async ({ id, payload }) => {
    setSubmitting(true);
    try {
      if (id) {
        const res = await updateFaq(id, payload);
        toast.success(res?.message || t('faqs.toasts.msgUpdated'));
      } else {
        const res = await createFaq(payload);
        toast.success(res?.message || t('faqs.toasts.msgCreated'));
      }
      setModalState({ isOpen: false, faq: null });
      refreshFaqs();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('faqs.toasts.errSave');
      toast.error(msg);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmAction = async () => {
    const { type, faq } = confirmState;
    if (!faq) return;

    setSubmitting(true);
    try {
      if (type === 'delete') {
        const res = await deleteFaq(faq.id);
        toast.success(res?.message || t('faqs.toasts.msgDeleted'));
        if (selectedFaqId === faq.id) setSelectedFaqId(null);
      } else if (type === 'status') {
        const nextActive = !faq.is_active;
        const res = await updateFaqStatus(faq.id, nextActive);
        toast.success(
          res?.message ||
            (nextActive ? t('faqs.toasts.msgMarkedActive') : t('faqs.toasts.msgMarkedInactive'))
        );
      }
      refreshFaqs();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || t('faqs.toasts.errAction');
      toast.error(msg);
    } finally {
      setSubmitting(false);
      setConfirmState({ isOpen: false, type: null, faq: null });
    }
  };

  const columns = [
    {
      key: 'id',
      header: t('faqs.columns.id'),
      render: (row) => (
        <span className="font-bold text-slate-700 whitespace-nowrap">FAQ-{row.id}</span>
      ),
    },
    {
      key: 'question',
      header: t('faqs.columns.question'),
      render: (row) => (
        <div className="min-w-[220px] max-w-[340px] font-semibold text-slate-800">
          {row.question}
        </div>
      ),
    },
    {
      key: 'answer',
      header: t('faqs.columns.answer'),
      render: (row) => (
        <div className="min-w-[240px] max-w-[420px] text-xs text-slate-600 line-clamp-2">
          {row.answer}
        </div>
      ),
    },
    {
      key: 'updated_at',
      header: t('faqs.columns.updated'),
      render: (row) => (
        <span className="text-xs text-slate-500 whitespace-nowrap">
          {formatDate(row.updated_at || row.created_at)}
        </span>
      ),
    },
    {
      key: 'is_active',
      header: t('faqs.columns.status'),
      render: (row) => <StatusBadge status={row.is_active ? 'Active' : 'Inactive'} />,
    },
    {
      key: 'actions',
      header: t('faqs.columns.actions'),
      align: 'center',
      render: (row) => (
        <ActionMenu
          label={`${t('faqs.actions.actionsFor')} ${row.id}`}
          menuWidthClass="min-w-[190px]"
          items={[
            {
              label: t('faqs.actions.view'),
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedFaqId(row.id),
            },
            {
              label: t('faqs.actions.edit'),
              icon: Edit3,
              tone: 'info',
              onClick: () => setModalState({
                isOpen: true,
                faq: row
              }),
            },
            {
              label: row.is_active ? t('faqs.actions.markInactive') : t('faqs.actions.markActive'),
              icon: row.is_active ? XCircle : CheckCircle2,
              tone: row.is_active ? 'warning' : 'success',
              divider: true,
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  type: 'status',
                  faq: row
                }),
            },
            {
              label: t('faqs.actions.delete'),
              icon: Trash2,
              tone: 'danger',
              onClick: () =>
                setConfirmState({
                  isOpen: true,
                  type: 'delete',
                  faq: row
                }),
            },
          ]}
        />
      ),
    },
  ];

  const isDelete = confirmState.type === 'delete';

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('faqs.title')}
        subtitle={t('faqs.subtitle')}
        actions={
          <button
            type="button"
            onClick={() => setModalState({
              isOpen: true,
              faq: null
            })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('faqs.addFaq')}</span>
          </button>
        }
      />

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs sm:text-sm text-rose-700"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title={t('faqs.stats.total')}
          value={stats.total}
          icon={HelpCircle}
        />
        <StatCard
          title={t('faqs.stats.active')}
          value={stats.active}
          icon={CheckCircle2}
        />
        <StatCard
          title={t('faqs.stats.inactive')}
          value={stats.inactive}
          icon={XCircle}
        />
      </div>

      <DataTable
        columns={columns}
        data={filteredFaqs}
        loading={loading}
        loadingText={t('faqs.loading')}
        minTableWidth="min-w-[920px]"
        emptyMessage={t('faqs.empty')}
        onRowClick={(row) => setSelectedFaqId(row.id)}
        toolbar={
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex items-center flex-1 min-w-0 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('faqs.searchPlaceholder')}
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="inline-flex p-1 rounded-lg bg-slate-100 gap-1">
              {['All', 'Active', 'Inactive'].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setStatusFilter(filter)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${statusFilter === filter
                    ? 'bg-[#00397F] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'}`}
                >
                  {t(`faqs.filters.${filter}`, filter)}
                </button>
              ))}
            </div>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: pagination.total,
          itemLabel: t('faqs.itemLabel'),
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedFaq && (
        <ViewFaq
          key={`${selectedFaq.id}-${refreshKey}`}
          faq={selectedFaq}
          onClose={() => setSelectedFaqId(null)}
          onEdit={(item) => setModalState({
            isOpen: true,
            faq: item
          })}
          onToggleStatus={(item) =>
            setConfirmState({
              isOpen: true,
              type: 'status',
              faq: item
            })
          }
          onDelete={(item) =>
            setConfirmState({
              isOpen: true,
              type: 'delete',
              faq: item
            })
          }
        />
      )}

      {modalState.isOpen && (
        <AddEditFaqModal
          key={modalState.faq?.id || 'create-faq'}
          isOpen={modalState.isOpen}
          faq={modalState.faq}
          submitting={submitting}
          onClose={() => setModalState({
            isOpen: false,
            faq: null
          })}
          onSubmit={handleSaveFaq}
        />
      )}

      {confirmState.isOpen && (
        <ConfirmModel
          isOpen={confirmState.isOpen}
          onClose={() => setConfirmState({
            isOpen: false,
            type: null,
            faq: null
          })}
          onConfirm={handleConfirmAction}
          loading={submitting}
          variant={
            isDelete
              ? 'danger'
              : confirmState.faq?.is_active
                ? 'warning'
                : 'success'
          }
          title={
            isDelete
              ? t('faqs.confirm.deleteTitle')
              : confirmState.faq?.is_active
                ? t('faqs.confirm.markInactiveTitle')
                : t('faqs.confirm.markActiveTitle')
          }
          description={
            confirmState.faq
              ? isDelete
                ? t('faqs.confirm.deleteDesc')
                  .replace('{id}', confirmState.faq.id)
                  .replace('{question}', confirmState.faq.question)
                : (confirmState.faq.is_active
                  ? t('faqs.confirm.hideDesc')
                  : t('faqs.confirm.showDesc')
                ).replace('{id}', confirmState.faq.id)
              : ''
          }
          confirmLabel={
            isDelete
              ? t('faqs.confirm.deleteBtn')
              : confirmState.faq?.is_active
                ? t('faqs.confirm.markInactiveBtn')
                : t('faqs.confirm.markActiveBtn')
          }
        />
      )}
    </div>
  );
};

export default Faqs;