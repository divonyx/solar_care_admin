import { useState } from 'react';
import {
  Camera, CheckCircle2,
  Loader2, ShieldAlert, X
} from 'lucide-react';
import Model from '../../../UI/Model';
import { DEFAULT_CHECKLIST_ITEMS } from './serviceHelpers';
import { useTranslation } from '../../../../i18n/languageContextValue';

const inputCls = (hasError) =>
  `w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 border-slate-200 focus:border-[#00397F] focus:ring-[#00397F]/15}`;

const CompleteServiceModal = ({ isOpen, service, submitting = false, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [checklist, setChecklist] = useState(() =>
    DEFAULT_CHECKLIST_ITEMS.map((c) => ({ item: c.item, status: c.status, options: c.options }))
  );
  const [inspectionNotes, setInspectionNotes] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [partsRequired, setPartsRequired] = useState('');
  const [safetyFlag, setSafetyFlag] = useState(false);
  const [beforePhotos, setBeforePhotos] = useState([]);
  const [afterPhotos, setAfterPhotos] = useState([]);
  const [errors, setErrors] = useState({});

  if (!service) return null;

  const handleFilesChange = (event, setter) => {
    const files = Array.from(event.target.files || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;
    setter((prev) => [...prev, ...files]);
    event.target.value = '';
  };

  const removeFile = (setter, index) => {
    setter((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!inspectionNotes.trim()) {
      nextErrors.inspection_notes = t('bookings.completeModal.errNotesRequired');
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});

    const formData = new FormData();
    formData.append(
      'checklist',
      JSON.stringify(checklist.map(({ item, status }) => ({ item, status })))
    );
    formData.append('inspection_notes', inspectionNotes.trim());
    formData.append('recommendations', recommendations.trim());
    formData.append('parts_required', partsRequired.trim());
    formData.append('safety_flag', String(safetyFlag));
    beforePhotos.forEach((file) => formData.append('before_photos', file));
    afterPhotos.forEach((file) => formData.append('after_photos', file));

    try {
      await onSubmit?.(service.rawId, formData);
    } catch {
      // Toast handled by parent
    }
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={CheckCircle2}
      title={`${t('bookings.completeModal.title')} (${service.id})`}
      subtitle={`${service.customerName} · ${service.siteName} · ${service.panels} ${t('bookings.panelsShort')}`}
      size="lg"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {t('bookings.completeModal.serviceChecklist')}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {checklist.map((entry, idx) => (
              <div
                key={entry.item}
                className="flex items-center justify-between gap-2 bg-white rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                <span className="font-medium text-slate-700">{entry.item}</span>
                <select
                  value={entry.status}
                  onChange={(e) => {
                    const value = e.target.value;
                    setChecklist((prev) =>
                      prev.map((c, cIdx) => (cIdx === idx ? { ...c, status: value } : c))
                    );
                  }}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700 capitalize focus:border-[#00397F] focus:outline-none"
                >
                  {entry.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            {t('bookings.completeModal.inspectionNotes')}
          </label>
          <textarea
            rows={2}
            value={inspectionNotes}
            onChange={(e) => {
              setInspectionNotes(e.target.value);
              if (errors.inspection_notes) {
                setErrors((prev) => ({
                  ...prev,
                  inspection_notes: ''
                }));
              }
            }}
            placeholder={t('bookings.completeModal.inspectionNotesPlaceholder')}
            className={inputCls(errors.inspection_notes)}
          />
          {errors.inspection_notes && (
            <p className="mt-1 text-xs text-red-600">{errors.inspection_notes}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('bookings.completeModal.recommendations')}</label>
            <input
              type="text"
              value={recommendations}
              onChange={(e) => setRecommendations(e.target.value)}
              placeholder={t('bookings.completeModal.recommendationsPlaceholder')}
              className={inputCls(false)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('bookings.completeModal.partsRequired')}</label>
            <input
              type="text"
              value={partsRequired}
              onChange={(e) => setPartsRequired(e.target.value)}
              placeholder={t('bookings.completeModal.partsPlaceholder')}
              className={inputCls(false)}
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={safetyFlag}
            onChange={(e) => setSafetyFlag(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
          />
          <ShieldAlert className="w-4 h-4 text-rose-500" />
          <span>{t('bookings.completeModal.safetyFlagLabel')}</span>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            {
              label: t('bookings.completeModal.beforePhotos'),
              files: beforePhotos,
              setter: setBeforePhotos
            },
            {
              label: t('bookings.completeModal.afterPhotos'),
              files: afterPhotos,
              setter: setAfterPhotos
            },
          ].map(({ label, files, setter }) => (
            <div
              key={label}
              className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">
                  {label} ({files.length})
                </span>
                <label className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-[#00397F] cursor-pointer">
                  <Camera className="w-3.5 h-3.5" />
                  <span>{t('bookings.completeModal.add')}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleFilesChange(e, setter)}
                    className="hidden"
                  />
                </label>
              </div>
              {files.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {files.map((file, idx) => (
                    <span
                      key={`${file.name}-${idx}`}
                      className="inline-flex items-center gap-1 rounded bg-white border border-slate-200 px-2 py-0.5 text-[11px] text-slate-700 max-w-full"
                    >
                      <span className="truncate max-w-[130px]">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => removeFile(setter, idx)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        aria-label={`Remove ${file.name}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
          >
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] disabled:opacity-60 px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{submitting ? t('bookings.completeModal.submitting') : t('bookings.completeModal.markCompleted')}</span>
          </button>
        </div>
      </form>
    </Model>
  );
};

export default CompleteServiceModal;