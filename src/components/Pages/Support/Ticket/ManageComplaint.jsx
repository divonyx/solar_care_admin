import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { Loader2, MessageSquareWarning } from 'lucide-react';
import Model from '../../../UI/Model';
import { getTechnicians } from '../../../Redux/Services/technicianServices';
import {
  COMPLAINT_PRIORITY_OPTIONS,
  COMPLAINT_STATUS_OPTIONS,
} from './complaintHelpers';

const inputCls = () =>
  `w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 border-slate-200 focus:border-[#00397F] focus:ring-[#00397F]/15}`;

const ManageComplaint = ({
  isOpen,
  onClose,
  complaint,
  submitting = false,
  onSave
}) => {
  const admin = useSelector((state) => state.auth.admin);
  const [technicians, setTechnicians] = useState([]);

  const [formState, setFormState] = useState(() => ({
    assigned_to:
      complaint?.assignedTo !== null && complaint?.assignedTo !== undefined
        ? String(complaint.assignedTo)
        : '',
    priority: complaint?.priorityRaw || 'medium',
    status: complaint?.statusRaw || 'submitted',
    support_response: complaint?.supportResponse || '',
    internal_notes: complaint?.internalNotes || '',
    resolution_reason: complaint?.resolutionReason || '',
    resolution_notes: complaint?.resolutionNotes || '',
  }));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    getTechnicians({ page: 1, limit: 100 }, controller.signal)
      .then((res) => {
        if (Array.isArray(res?.data)) setTechnicians(res.data);
      })
      .catch((err) => {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
      });
    return () => controller.abort();
  }, [isOpen]);

  if (!complaint) return null;

  const clearError = (key) => {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (formState.status === 'resolved' && !formState.resolution_reason.trim()) {
      nextErrors.resolution_reason = 'Resolution reason is required when marking Resolved.';
    }
    if (formState.status === 'resolved' && !formState.resolution_notes.trim()) {
      nextErrors.resolution_notes = 'Resolution notes are required when marking Resolved.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});

    const payload = {
      status: formState.status,
      priority: formState.priority,
      assigned_to: formState.assigned_to ? Number(formState.assigned_to) : null,
      support_response: formState.support_response.trim() || null,
      internal_notes: formState.internal_notes.trim() || null,
      resolution_reason: formState.resolution_reason.trim() || null,
      resolution_notes: formState.resolution_notes.trim() || null,
    };

    try {
      await onSave?.(complaint.rawId, payload);
    } catch {
      // Toast handled by parent
    }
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
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-3.5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Assign To
            </label>
            <select
              value={formState.assigned_to}
              onChange={(e) => setFormState((s) => ({
                ...s,
                assigned_to: e.target.value
              }))}
              className={`${inputCls(false)} bg-white`}
            >
              <option value="">Unassigned</option>
              {admin?.id && (
                <option value={String(admin.id)}>
                  {admin.name || 'Super Admin'} (Admin #{admin.id})
                </option>
              )}
              {technicians
                .filter((t) => Number(t.id) !== Number(admin?.id))
                .map((tech) => (
                  <option key={tech.id} value={String(tech.id)}>
                    {tech.name} ({tech.technician_code || `TECH-${tech.id}`})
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
              className={`${inputCls(false)} bg-white`}
            >
              {COMPLAINT_PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Complaint Status
            </label>
            <select
              value={formState.status}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  status: e.target.value
                }));
                clearError('resolution_reason');
                clearError('resolution_notes');
              }}
              className={`${inputCls(false)} bg-white`}
            >
              {COMPLAINT_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Support Response (Visible to Customer)
          </label>
          <textarea
            rows={2}
            value={formState.support_response}
            onChange={(e) => setFormState((s) => ({
              ...s,
              support_response: e.target.value
            }))}
            placeholder="Write an update or response visible to the customer..."
            className={inputCls(false)}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Internal Staff Notes (Hidden from Customer)
          </label>
          <input
            type="text"
            value={formState.internal_notes}
            onChange={(e) => setFormState((s) => ({
              ...s,
              internal_notes: e.target.value
            }))}
            placeholder="e.g. Assigned senior team for follow-up."
            className={inputCls(false)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Resolution Reason {formState.status === 'resolved' && <span className="text-red-500">*</span>}
            </label>
            <input
              type="text"
              value={formState.resolution_reason}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  resolution_reason: e.target.value
                }));
                clearError('resolution_reason');
              }}
              placeholder="e.g. Service quality corrected"
              className={inputCls(errors.resolution_reason)}
            />
            {errors.resolution_reason && (
              <p className="mt-1 text-xs text-red-600">{errors.resolution_reason}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Resolution Notes {formState.status === 'resolved' && <span className="text-red-500">*</span>}
            </label>
            <input
              type="text"
              value={formState.resolution_notes}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  resolution_notes: e.target.value
                }));
                clearError('resolution_notes');
              }}
              placeholder="e.g. Panels re-cleaned and dried properly."
              className={inputCls(errors.resolution_notes)}
            />
            {errors.resolution_notes && (
              <p className="mt-1 text-xs text-red-600">{errors.resolution_notes}</p>
            )}
          </div>
        </div>

        <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] disabled:opacity-60 px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{submitting ? 'Saving...' : 'Save Ticket Update'}</span>
          </button>
        </div>
      </form>
    </Model>
  );
};

export default ManageComplaint;