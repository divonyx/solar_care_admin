import { useEffect, useState } from 'react';
import { Camera, Loader2, UserCog, UserPlus } from 'lucide-react';
import Model from '../../../UI/Model';
import {
  SKILL_PRESETS,
  TECHNICIAN_STATUS_OPTIONS,
  WEEK_DAYS,
} from './technicianHelpers';
import { useTranslation } from '../../../../i18n/languageContextValue';

const EMPTY_FORM = {
  name: '',
  phone: '',
  email: '',
  service_zones: 'Surat-West, Vesu, Adajan',
  skills: ['residential_cleaning', 'inverter_check'],
  customSkill: '',
  work_start: '09:00',
  work_end: '18:00',
  work_days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
  daily_capacity: 5,
  address: '',
  notes: '',
  status: 'active',
};

const inputCls = () =>
  `w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 border-slate-200 focus:border-[#00397F] focus:ring-[#00397F]/15`;

const AddTechnician = ({
  isOpen,
  onClose,
  technician = null,
  submitting = false,
  onSave
}) => {
  const { t } = useTranslation();
  const isEdit = Boolean(technician);

  const [formState, setFormState] = useState(() =>
    technician
      ? {
        name: technician.name || '',
        phone: technician.phone || '',
        email: technician.email || '',
        service_zones: Array.isArray(technician.serviceZones)
          ? technician.serviceZones.join(', ')
          : '',
        skills: Array.isArray(technician.skills) ? technician.skills : [],
        customSkill: '',
        work_start: technician.workingHoursObj?.start || '09:00',
        work_end: technician.workingHoursObj?.end || '18:00',
        work_days: Array.isArray(technician.workingHoursObj?.days)
          ? technician.workingHoursObj.days
          : ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
        daily_capacity: technician.dailyCapacity ?? 5,
        address: technician.address || '',
        notes: technician.notes || '',
        status: technician.statusRaw || 'active',
      }
      : EMPTY_FORM
  );
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [localPreview, setLocalPreview] = useState('');
  const [imageError, setImageError] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const clearFieldError = (key) => {
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, profile_image: t('technicians.form.errValidImage') }));
      return;
    }
    if (localPreview) URL.revokeObjectURL(localPreview);
    setProfileImageFile(file);
    setLocalPreview(URL.createObjectURL(file));
    setImageError(false);
    clearFieldError('profile_image');
  };

  const toggleSkill = (skillValue) => {
    setFormState((s) => ({
      ...s,
      skills: s.skills.includes(skillValue)
        ? s.skills.filter((k) => k !== skillValue)
        : [...s.skills, skillValue],
    }));
    clearFieldError('skills');
  };

  const addCustomSkill = () => {
    const cleaned = formState.customSkill.trim().toLowerCase().replace(/\s+/g, '_');
    if (!cleaned) return;
    setFormState((s) => ({
      ...s,
      skills: s.skills.includes(cleaned) ? s.skills : [...s.skills, cleaned],
      customSkill: '',
    }));
    clearFieldError('skills');
  };

  const toggleDay = (dayKey) => {
    setFormState((s) => ({
      ...s,
      work_days: s.work_days.includes(dayKey)
        ? s.work_days.filter((d) => d !== dayKey)
        : [...s.work_days, dayKey],
    }));
    clearFieldError('work_days');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};

    const zones = formState.service_zones
      .split(',')
      .map((z) => z.trim())
      .filter(Boolean);

    if (!formState.name.trim()) {
      nextErrors.name = t('technicians.form.errNameRequired');
    }
    if (!formState.phone.trim()) {
      nextErrors.phone = t('technicians.form.errPhoneRequired');
    } else if (formState.phone.replace(/\D/g, '').length < 10) {
      nextErrors.phone = t('technicians.form.errPhoneInvalid');
    }
    if (
      formState.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())
    ) {
      nextErrors.email = t('technicians.form.errEmailInvalid');
    }
    if (zones.length === 0) {
      nextErrors.service_zones = t('technicians.form.errZonesRequired');
    }
    if (formState.skills.length === 0) {
      nextErrors.skills = t('technicians.form.errSkillsRequired');
    }
    if (formState.work_days.length === 0) {
      nextErrors.work_days = t('technicians.form.errDaysRequired');
    }
    if (!Number(formState.daily_capacity) || Number(formState.daily_capacity) < 1) {
      nextErrors.daily_capacity = t('technicians.form.errCapacityMin');
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});

    const formData = new FormData();
    formData.append('name', formState.name.trim());
    formData.append('phone', formState.phone.trim());
    if (formState.email.trim()) formData.append('email', formState.email.trim());
    formData.append('service_zones', JSON.stringify(zones));
    formData.append('skills', JSON.stringify(formState.skills));
    formData.append(
      'working_hours',
      JSON.stringify({
        start: formState.work_start || '09:00',
        end: formState.work_end || '18:00',
        days: formState.work_days,
      })
    );
    formData.append('daily_capacity', String(Math.max(1, Number(formState.daily_capacity) || 5)));
    if (formState.address.trim()) formData.append('address', formState.address.trim());
    if (formState.notes.trim()) formData.append('notes', formState.notes.trim());
    formData.append('status', formState.status || 'active');
    if (profileImageFile) {
      formData.append('profile_image', profileImageFile);
    }

    try {
      await onSave?.(formData, technician?.rawId || null);
    } catch {
      // Toast handled by parent
    }
  };

  const displayAvatar = localPreview || (!imageError ? technician?.avatarUrl : '');
  const initials =
    String(formState.name || 'T')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'T';

  return (
    <Model
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={isEdit ? UserCog : UserPlus}
      title={isEdit ? `${t('technicians.form.editTitle')} (${technician.id})` : t('technicians.form.addTitle')}
      subtitle={t('technicians.form.subtitle')}
      size="lg"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        <div className="flex flex-wrap items-center gap-3.5 rounded-xl bg-slate-50 border border-slate-200/80 p-3">
          <div className="w-14 h-14 rounded-full overflow-hidden bg-blue-100 text-[#00397F] flex items-center justify-center font-bold text-base shrink-0 ring-2 ring-white">
            {displayAvatar ? (
              <img
                src={displayAvatar}
                alt={formState.name || 'Technician'}
                onError={() => setImageError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-800">{t('technicians.form.profilePhoto')}</p>
            <p className="text-[11px] text-slate-500 truncate">
              {profileImageFile ? profileImageFile.name : t('technicians.form.photoHint')}
            </p>
            {errors.profile_image && (
              <p className="mt-1 text-xs text-red-600">{errors.profile_image}</p>
            )}
          </div>
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer shrink-0">
            <Camera className="w-3.5 h-3.5 text-[#00397F]" />
            <span>{displayAvatar ? t('technicians.form.change') : t('technicians.form.upload')}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('technicians.form.nameLabel')}
            </label>
            <input
              type="text"
              value={formState.name}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  name: e.target.value
                }));
                clearFieldError('name');
              }}
              placeholder={t('technicians.form.namePlaceholder')}
              className={inputCls(errors.name)}
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('technicians.form.phoneLabel')}
            </label>
            <input
              type="tel"
              value={formState.phone}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  phone: e.target.value
                }));
                clearFieldError('phone');
              }}
              placeholder="9876500001"
              className={inputCls(errors.phone)}
            />
            {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('technicians.form.emailLabel')}</label>
            <input
              type="email"
              value={formState.email}
              onChange={(e) => {
                setFormState((s) => ({
                  ...s,
                  email: e.target.value
                }));
                clearFieldError('email');
              }}
              placeholder="ramesh@solarcare.com"
              className={inputCls(errors.email)}
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('technicians.form.statusLabel')}</label>
            <select
              value={formState.status}
              onChange={(e) => setFormState((s) => ({
                ...s,
                status: e.target.value
              }))}
              className={`${inputCls(false)} bg-white`}
            >
              {TECHNICIAN_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {t(`technicians.statusOptions.${opt.value}`, opt.label)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            {t('technicians.form.zonesLabel')}
          </label>
          <input
            type="text"
            value={formState.service_zones}
            onChange={(e) => {
              setFormState((s) => ({
                ...s,
                service_zones: e.target.value
              }));
              clearFieldError('service_zones');
            }}
            placeholder="Surat-West, Vesu, Adajan"
            className={inputCls(errors.service_zones)}
          />
          {errors.service_zones && (
            <p className="mt-1 text-xs text-red-600">{errors.service_zones}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-slate-700">{t('technicians.form.skillsLabel')}</label>
          <div className="flex flex-wrap gap-1.5">
            {SKILL_PRESETS.map((skill) => {
              const selected = formState.skills.includes(skill.value);
              return (
                <button
                  key={skill.value}
                  type="button"
                  onClick={() => toggleSkill(skill.value)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${selected
                    ? 'bg-[#00397F] text-white border-[#00397F]'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}`}
                >
                  {t(`technicians.skillLabels.${skill.value}`, skill.label)}
                </button>
              );
            })}
            {formState.skills
              .filter((k) => !SKILL_PRESETS.some((p) => p.value === k))
              .map((custom) => (
                <button
                  key={custom}
                  type="button"
                  onClick={() => toggleSkill(custom)}
                  className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#00397F] text-white border border-[#00397F] cursor-pointer"
                  title={t('technicians.form.clickToRemove')}
                >
                  {custom.replace(/_/g, ' ')} ×
                </button>
              ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={formState.customSkill}
              onChange={(e) => setFormState((s) => ({
                ...s,
                customSkill: e.target.value
              }))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomSkill();
                }
              }}
              placeholder={t('technicians.form.customSkillPlaceholder')}
              className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-[#00397F] focus:outline-none"
            />
            <button
              type="button"
              onClick={addCustomSkill}
              className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              {t('technicians.form.add')}
            </button>
          </div>
          {errors.skills && <p className="text-xs text-red-600">{errors.skills}</p>}
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {t('technicians.form.shiftStart')}
              </label>
              <input
                type="time"
                value={formState.work_start}
                onChange={(e) => setFormState((s) => ({
                  ...s,
                  work_start: e.target.value
                }))}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#00397F] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">{t('technicians.form.shiftEnd')}</label>
              <input
                type="time"
                value={formState.work_end}
                onChange={(e) => setFormState((s) => ({
                  ...s,
                  work_end: e.target.value
                }))}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#00397F] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {t('technicians.form.dailyCapacity')}
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={formState.daily_capacity}
                onChange={(e) => {
                  setFormState((s) => ({
                    ...s,
                    daily_capacity: e.target.value
                  }));
                  clearFieldError('daily_capacity');
                }}
                className={`w-full rounded-lg border bg-white px-2.5 py-1.5 text-xs focus:outline-none ${errors.daily_capacity
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-slate-200 focus:border-[#00397F]'}`}
              />
              {errors.daily_capacity && (
                <p className="mt-1 text-xs text-red-600">{errors.daily_capacity}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1.5">
              {t('technicians.form.workingDays')}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {WEEK_DAYS.map((day) => {
                const selected = formState.work_days.includes(day.key);
                return (
                  <button
                    key={day.key}
                    type="button"
                    onClick={() => toggleDay(day.key)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${selected
                      ? 'bg-[#00397F] text-white border-[#00397F]'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}`}
                  >
                    {t(`calendar.days.${day.label}`, day.label)}
                  </button>
                );
              })}
            </div>
            {errors.work_days && (
              <p className="mt-1 text-xs text-red-600">{errors.work_days}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('technicians.form.address')}</label>
            <input
              type="text"
              value={formState.address}
              onChange={(e) => setFormState((s) => ({
                ...s,
                address: e.target.value
              }))}
              placeholder="Adajan, Surat"
              className={inputCls(false)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">{t('technicians.form.notes')}</label>
            <input
              type="text"
              value={formState.notes}
              onChange={(e) => setFormState((s) => ({
                ...s,
                notes: e.target.value
              }))}
              placeholder={t('technicians.form.notesPlaceholder')}
              className={inputCls(false)}
            />
          </div>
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
            <span>
              {submitting ? t('technicians.form.saving') : isEdit ? t('technicians.form.saveChanges') : t('technicians.addTechnician')}
            </span>
          </button>
        </div>
      </form>
    </Model>
  );
};

export default AddTechnician;