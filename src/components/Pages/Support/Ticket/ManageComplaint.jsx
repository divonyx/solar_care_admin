import { useState } from 'react';
import { MessageSquareWarning } from 'lucide-react';
import Model from '../../../UI/Model';

const COMPLAINT_STATUSES = [
  'Submitted',
  'Acknowledged',
  'Under Review',
  'Technician Visit Required',
  'Resolved',
  'Rejected',
  'Reopened',
];

const STAFF_OPTIONS = [
  'Unassigned',
  'Operations Manager',
  'Support Lead (Ankit)',
  'Karan Patel (Tech)',
  'Rohan Desai (Tech)',
  'Mahesh Joshi (Tech)',
  'Suresh Parmar (Tech)',
];

const ManageComplaint = ({ isOpen, onClose, complaint, onSave }) => {
  const [formState, setFormState] = useState(() => ({
    assignedStaff: complaint?.assignedStaff || 'Unassigned',
    priority: complaint?.priority || 'Medium',
    status: complaint?.status || 'Submitted',
    adminResponse: '',
    internalNote: '',
    resolutionNotes: complaint?.resolutionNotes || '',
  }));
  const [formError, setFormError] = useState('');

  if (!complaint) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    if (formState.status === 'Resolved' && !formState.resolutionNotes.trim()) {
      setFormError('Resolution notes are required when marking a complaint as Resolved.');
      return;
    }

    onSave?.(complaint.id, {
      assignedStaff: formState.assignedStaff,
      priority: formState.priority,
      status: formState.status,
      adminResponse: formState.adminResponse.trim(),
      internalNote: formState.internalNote.trim(),
      resolutionNotes: formState.resolutionNotes.trim(),
    });
    onClose?.();
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={MessageSquareWarning}
      title={`Update Ticket (${complaint.id})`}
      subtitle={`${complaint.customerName} · ${complaint.category}`}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {formError && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Assign Staff / Technician
            </label>
            <select
              value={formState.assignedStaff}
              onChange={(e) => setFormState((s) => ({ ...s, assignedStaff: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              {STAFF_OPTIONS.map((staff) => (
                <option key={staff} value={staff}>
                  {staff}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Priority</label>
            <select
              value={formState.priority}
              onChange={(e) => setFormState((s) => ({ ...s, priority: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Complaint Status
            </label>
            <select
              value={formState.status}
              onChange={(e) => setFormState((s) => ({ ...s, status: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:border-[#00397F] focus:outline-none"
            >
              {COMPLAINT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Admin Response (Visible to Customer)
          </label>
          <textarea
            rows={2}
            value={formState.adminResponse}
            onChange={(e) => setFormState((s) => ({ ...s, adminResponse: e.target.value }))}
            placeholder="Write an update or response to send to the customer..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs sm:text-sm focus:border-[#00397F] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Internal Staff Note (Hidden from Customer)
          </label>
          <input
            type="text"
            value={formState.internalNote}
            onChange={(e) => setFormState((s) => ({ ...s, internalNote: e.target.value }))}
            placeholder="Internal investigation or escalation note"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00397F] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Resolution Notes {formState.status === 'Resolved' && <span className="text-rose-500">*</span>}
          </label>
          <textarea
            rows={2}
            value={formState.resolutionNotes}
            onChange={(e) => setFormState((s) => ({ ...s, resolutionNotes: e.target.value }))}
            placeholder="Document root cause and final resolution..."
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
            Save Ticket Update
          </button>
        </div>
      </form>
    </Model>
  );
};

export default ManageComplaint;