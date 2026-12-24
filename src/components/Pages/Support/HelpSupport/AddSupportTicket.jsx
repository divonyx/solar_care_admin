import { useState } from 'react';
import { LifeBuoy } from 'lucide-react';
import Model from '../../../UI/Model';

const TICKET_CATEGORIES = [
  'System / Technical Issue',
  'Access & Permissions',
  'Billing / Invoice Sync',
  'Notification Gateway',
  'How-To / Admin Training',
];


const AddSupportTicket = ({ isOpen, onClose, onSave }) => {
  const [formState, setFormState] = useState({
    subject: '',
    category: 'System / Technical Issue',
    priority: 'Medium',
    description: '',
  });
  const [formError, setFormError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    if (!formState.subject.trim()) {
      setFormError('Ticket subject is required.');
      return;
    }
    if (!formState.description.trim()) {
      setFormError('Please describe the technical issue or admin question.');
      return;
    }

    onSave?.({
      subject: formState.subject.trim(),
      category: formState.category,
      priority: formState.priority,
      description: formState.description.trim(),
    });
    onClose?.();
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={LifeBuoy}
      title="Create Admin Support Ticket"
      subtitle="Submit a technical issue or system usage request to Solar Care Platform Support"
      size="md"
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-3.5"
      >
        {formError && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
            {formError}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Subject *</label>
          <input
            type="text"
            value={formState.subject}
            onChange={(e) => setFormState((s) => ({
              ...s,
              subject: e.target.value
            }))}
            placeholder="e.g. Unable to export monthly booking CSV"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
            <select
              value={formState.category}
              onChange={(e) => setFormState((s) => ({
                ...s,
                category: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              {TICKET_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Priority</label>
            <select
              value={formState.priority}
              onChange={(e) => setFormState((s) => ({
                ...s,
                priority: e.target.value
              }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Description *</label>
          <textarea
            rows={4}
            value={formState.description}
            onChange={(e) => setFormState((s) => ({
              ...s,
              description: e.target.value
            }))}
            placeholder="Describe what happened, the module name, and steps to reproduce..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs sm:text-sm focus:border-[#00397F] focus:outline-none"
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#00397F] hover:bg-[#002B61] px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
          >
            Submit Support Ticket
          </button>
        </div>
      </form>
    </Model>
  );
};

export default AddSupportTicket;