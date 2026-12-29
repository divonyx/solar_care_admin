import { resolveProfileImageUrl } from '../../../../utils/auth';

export const WEEK_DAYS = [
  {
    key: 'mon',
    label: 'Mon'
  },
  {
    key: 'tue',
    label: 'Tue'
  },
  {
    key: 'wed',
    label: 'Wed'
  },
  {
    key: 'thu',
    label: 'Thu'
  },
  {
    key: 'fri',
    label: 'Fri'
  },
  {
    key: 'sat',
    label: 'Sat'
  },
  {
    key: 'sun',
    label: 'Sun'
  },
];

export const SKILL_PRESETS = [
  {
    value: 'residential_cleaning',
    label: 'Residential Cleaning'
  },
  {
    value: 'industrial_cleaning',
    label: 'Industrial Cleaning'
  },
  {
    value: 'inverter_check',
    label: 'Inverter Check'
  },
  {
    value: 'panel_inspection',
    label: 'Panel Inspection'
  },
  {
    value: 'roof_safety',
    label: 'Roof Safety PPE'
  },
];

export const TECHNICIAN_STATUS_OPTIONS = [
  {
    value: 'active',
    label: 'Active'
  },
  {
    value: 'inactive',
    label: 'Inactive'
  },
  {
    value: 'on_leave',
    label: 'On Leave'
  },
];

const STATUS_LABELS = {
  active: 'Active',
  inactive: 'Inactive',
  on_leave: 'On Leave',
};

export const formatTechnicianStatus = (status) => {
  if (!status) return 'Active';
  const key = String(status).toLowerCase();
  return STATUS_LABELS[key] || String(status).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
};

export const formatSkillLabel = (skill) => {
  if (!skill) return '';
  const preset = SKILL_PRESETS.find((s) => s.value === skill);
  if (preset) return preset.label;
  return String(skill)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

export const formatWorkingHours = (wh) => {
  if (!wh || typeof wh !== 'object') return '—';
  const timeRange = [wh.start, wh.end].filter(Boolean).join(' – ');
  const days = Array.isArray(wh.days)
    ? wh.days
      .map((d) => WEEK_DAYS.find((w) => w.key === String(d).toLowerCase())?.label || d)
      .join(', ')
    : '';
  if (timeRange && days) return `${timeRange} (${days})`;
  return timeRange || days || '—';
};

export const mapApiTechnician = (item) => {
  const workload = item.workload || {};
  const workingHoursObj =
    item.working_hours && typeof item.working_hours === 'object'
      ? {
        start: item.working_hours.start || '09:00',
        end: item.working_hours.end || '18:00',
        days: Array.isArray(item.working_hours.days)
          ? item.working_hours.days
          : ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
      }
      : {
        start: '09:00',
        end: '18:00',
        days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
      };

  return {
    rawId: item.id,
    id: item.technician_code || `TECH-${String(item.id).padStart(3, '0')}`,
    technicianCode: item.technician_code || `TECH-${String(item.id).padStart(3, '0')}`,
    name: item.name || '—',
    phone: item.phone || '',
    mobile: item.phone || '—',
    email: item.email || '',
    avatarUrl: resolveProfileImageUrl(item),
    serviceZones: Array.isArray(item.service_zones) ? item.service_zones : [],
    skills: Array.isArray(item.skills) ? item.skills : [],
    workingHoursObj,
    workingHours: formatWorkingHours(workingHoursObj),
    dailyCapacity: Number(item.daily_capacity ?? 5),
    address: item.address || '',
    notes: item.notes || '',
    statusRaw: item.status || 'active',
    status: formatTechnicianStatus(item.status),
    workload: {
      totalAssignments: Number(workload.total_assignments ?? 0),
      activeJobs: Number(workload.active_jobs ?? 0),
      completedJobs: Number(workload.completed_jobs ?? 0),
      cancelledJobs: Number(workload.cancelled_jobs ?? 0),
      reassignedJobs: Number(workload.reassigned_jobs ?? 0),
      completionRate: Number(workload.completion_rate ?? 0),
      avgRating: workload.avg_rating,
      ratingCount: Number(workload.rating_count ?? 0),
    },
    assignments: Array.isArray(item.assignments) ? item.assignments : [],
    createdAt: item.created_at || '',
    updatedAt: item.updated_at || '',
    avatarTone: 'bg-blue-100 text-[#00397F]',
  };
};