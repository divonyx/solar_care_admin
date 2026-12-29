import { useState } from 'react';
import { HelpCircle, Loader2, Save } from 'lucide-react';
import Model from '../../../UI/Model';

const inputCls = () => `w-full rounded-lg border px-3 py-2 text-sm focus:outline-none border-slate-200 focus:border-[#00397F]`;

const AddEditFaqModal = ({
  isOpen,
  faq = null,
  submitting = false,
  onClose,
  onSubmit,
}) => {
  const isEdit = Boolean(faq?.id);

  const [formState, setFormState] = useState(() => ({
    question: faq?.question || '',
    answer: faq?.answer || '',
    is_active: faq?.is_active !== undefined ? Boolean(faq.is_active) : true,
  }));
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!formState.question.trim()) {
      nextErrors.question = 'Question is required.';
    }
    if (!formState.answer.trim()) {
      nextErrors.answer = 'Answer is required.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    try {
      await onSubmit?.({
        id: faq?.id || null,
        payload: {
          question: formState.question.trim(),
          answer: formState.answer.trim(),
          is_active: Boolean(formState.is_active),
        },
      });
    } catch {
      // Toast handled by parent
    }
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={HelpCircle}
      title={isEdit ? `Edit FAQ #${faq.id}` : 'Add New FAQ'}
      subtitle={
        isEdit
          ? 'Update question, answer & visibility status'
          : 'Create a frequently asked question for the Customer App'
      }
      size="md"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 text-xs"
      >
        <div>
          <label className="block font-medium text-slate-700 mb-1">
            Question <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formState.question}
            onChange={(e) => {
              setFormState((prev) => ({
                ...prev,
                question: e.target.value
              }));
              if (errors.question)
                setErrors((prev) => ({
                  ...prev,
                  question: ''
                }));
            }}
            placeholder="e.g. Can I reschedule my monthly cleaning slot?"
            className={inputCls(errors.question)}
          />
          {errors.question && <p className="text-xs text-red-600 mt-1">{errors.question}</p>}
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-1">
            Answer <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={4}
            value={formState.answer}
            onChange={(e) => {
              setFormState((prev) => ({
                ...prev,
                answer: e.target.value
              }));
              if (errors.answer)
                setErrors((prev) => ({
                  ...prev,
                  answer: ''
                }));
            }}
            placeholder="Enter a clear, helpful answer for customers..."
            className={inputCls(errors.answer)}
          />
          {errors.answer && <p className="text-xs text-red-600 mt-1">{errors.answer}</p>}
        </div>

        <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(formState.is_active)}
            onChange={(e) => setFormState((prev) => ({ ...prev, is_active: e.target.checked }))}
            className="rounded border-slate-300 text-[#00397F] focus:ring-[#00397F]"
          />
          <span>Active (visible in Customer App)</span>
        </label>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 font-medium text-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] disabled:opacity-60 px-4 py-2 font-semibold text-white cursor-pointer"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{submitting ? 'Saving...' : isEdit ? 'Update FAQ' : 'Create FAQ'}</span>
          </button>
        </div>
      </form>
    </Model>
  );
};

export default AddEditFaqModal;