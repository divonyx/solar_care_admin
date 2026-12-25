import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import {
  Camera, Eye,
  EyeOff, Globe,
  Loader2, Lock,
  Mail, CheckCircle2,
  Phone, Save, User,
} from 'lucide-react';
import Card from '../../UI/Card';
import PageHeader from '../../UI/PageHeader';
import { changePassword, fetchProfile, updateProfile } from '../../Redux/Slice/authSlice';
import { LANGUAGE_LABELS, resolveProfileImageUrl } from '../../../utils/auth';

const getInitials = (name = 'A') =>
  String(name)
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'A';

const formatDate = (iso) => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const Profile = () => {
  const dispatch = useDispatch();
  const { admin, profileLoading, updateLoading, passwordLoading } = useSelector((state) => state.auth);

  const [formState, setFormState] = useState({
    name: admin?.name || '',
    phone: admin?.phone || '',
    email: admin?.email || '',
    preferred_language: admin?.preferred_language || 'en',
  });
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [localPreview, setLocalPreview] = useState('');
  const [imageError, setImageError] = useState(false);

  const [profileErrors, setProfileErrors] = useState({});
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordApiError, setPasswordApiError] = useState('');

  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  useEffect(() => {
    if (!admin) return;
    setFormState({
      name: admin.name || '',
      phone: admin.phone || '',
      email: admin.email || '',
      preferred_language: admin.preferred_language || 'en',
    });
    setImageError(false);
  }, [admin]);

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const serverImageUrl = resolveProfileImageUrl(admin);
  const displayAvatarUrl = localPreview || (!imageError ? serverImageUrl : '');

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProfileErrors((prev) => ({
        ...prev,
        profile_image: 'Please select a valid image file.'
      }));
      return;
    }
    if (localPreview) URL.revokeObjectURL(localPreview);
    setProfileErrors((prev) => ({ ...prev, profile_image: '' }));
    setProfileImageFile(file);
    setLocalPreview(URL.createObjectURL(file));
    setImageError(false);
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    const errors = {};
    if (!formState.name.trim()) {
      errors.name = 'Full name is required.';
    }
    if (!formState.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (formState.phone.trim() && !/^\+?\d[\d\s-]{8,14}$/.test(formState.phone.trim())) {
      errors.phone = 'Please enter a valid phone number.';
    }

    if (Object.keys(errors).length > 0) {
      setProfileErrors(errors);
      return;
    }
    setProfileErrors({});

    const formData = new FormData();
    formData.append('name', formState.name.trim());
    formData.append('phone', formState.phone.trim());
    formData.append('email', formState.email.trim());
    formData.append('preferred_language', formState.preferred_language || 'en');
    if (profileImageFile) {
      formData.append('profile_image', profileImageFile);
    }

    try {
      const res = await dispatch(updateProfile(formData)).unwrap();
      setProfileImageFile(null);
      if (localPreview) {
        URL.revokeObjectURL(localPreview);
        setLocalPreview('');
      }
      setImageError(false);
      toast.success(res?.message || 'Profile updated successfully.');
    } catch (errMessage) {
      toast.error(typeof errMessage === 'string' ? errMessage : 'Failed to update profile.');
    }
  };

  const handleUpdatePassword = async (event) => {
    event.preventDefault();
    const errors = {};

    if (!passwordForm.current_password) {
      errors.current_password = 'Current password is required.';
    }
    if (!passwordForm.new_password) {
      errors.new_password = 'New password is required.';
    } else if (passwordForm.new_password.length < 8) {
      errors.new_password = 'New password must be at least 8 characters.';
    }
    if (!passwordForm.confirm_password) {
      errors.confirm_password = 'Confirm password is required.';
    } else if (passwordForm.new_password !== passwordForm.confirm_password) {
      errors.confirm_password = 'New password and confirm password do not match.';
    }

    setPasswordApiError('');
    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }
    setPasswordErrors({});

    try {
      const res = await dispatch(changePassword(passwordForm)).unwrap();
      setPasswordForm({
        current_password: '',
        new_password: '',
        confirm_password: '',
      });
      toast.success(res?.message || 'Password changed successfully.');
    } catch (errMessage) {
      const msg = typeof errMessage === 'string' ? errMessage : 'Failed to change password.';
      const lower = msg.toLowerCase();
      if (lower.includes('current')) {
        setPasswordErrors({ current_password: msg });
      } else if (lower.includes('confirm') || lower.includes('match')) {
        setPasswordErrors({ confirm_password: msg });
      } else if (lower.includes('new')) {
        setPasswordErrors({ new_password: msg });
      } else {
        setPasswordApiError(msg);
      }
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        icon={User}
        title="My Profile"
        subtitle="Manage your account details, profile photo, preferred language & password"
      />

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              <div className="w-20 h-20 rounded-full overflow-hidden bg-blue-50 ring-4 ring-blue-100/70 flex items-center justify-center">
                {displayAvatarUrl ? (
                  <img
                    src={displayAvatarUrl}
                    alt={formState.name || 'Admin'}
                    onError={() => setImageError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xl font-bold text-[#00397F]">
                    {getInitials(formState.name || admin?.name)}
                  </span>
                )}
              </div>
              <label
                title="Change profile photo"
                className="absolute -bottom-0.5 -right-0.5 w-8 h-8 rounded-full bg-[#00397F] hover:bg-[#002B61] text-white flex items-center justify-center shadow-md ring-2 ring-white cursor-pointer transition-colors"
              >
                <Camera className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
                  {admin?.name || formState.name || 'Admin'}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 truncate">
                {admin?.email || formState.email || '—'}
                {admin?.phone ? ` · ${admin.phone}` : ''}
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11.5px] text-slate-400">
                <span>
                  Language:{' '}
                  <strong className="text-slate-600">
                    {LANGUAGE_LABELS[admin?.preferred_language] || 'English'}
                  </strong>
                </span>
                <span>•</span>
                <span>Joined: {formatDate(admin?.created_at)}</span>
              </div>
            </div>
          </div>

          {profileLoading && (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 shrink-0">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Refreshing...
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={handleSaveProfile}
          noValidate
          className="xl:col-span-7"
        >
          <Card
            icon={User}
            title="Personal Information"
            subtitle="Update your name, contact details, preferred language & profile photo"
            action={
              <button
                type="submit"
                disabled={updateLoading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] disabled:opacity-60 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
              >
                {updateLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{updateLoading ? 'Saving...' : 'Save Changes'}</span>
              </button>
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1.5">Full Name *</label>
                <div className="relative flex items-center">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={formState.name}
                    onChange={(e) => {
                      setFormState((s) => ({
                        ...s,
                        name: e.target.value
                      }));
                      if (profileErrors.name)
                        setProfileErrors((prev) => ({
                          ...prev,
                          name: ''
                        }));
                    }}
                    placeholder="Super Admin"
                    className={`w-full rounded-lg border pl-9 pr-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 border-slate-200 focus:border-[#00397F] focus:ring-[#00397F]/15`}
                  />
                </div>
                {profileErrors.name && (
                  <p className="mt-1 text-xs text-red-600">{profileErrors.name}</p>
                )}
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1.5">Phone Number</label>
                <div className="relative flex items-center">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="tel"
                    value={formState.phone}
                    onChange={(e) => {
                      setFormState((s) => ({
                        ...s,
                        phone: e.target.value
                      }));
                      if (profileErrors.phone)
                        setProfileErrors((prev) => ({
                          ...prev,
                          phone: ''
                        }));
                    }}
                    placeholder="9876543210"
                    className={`w-full rounded-lg border pl-9 pr-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 border-slate-200 focus:border-[#00397F] focus:ring-[#00397F]/15`}
                  />
                </div>
                {profileErrors.phone && (
                  <p className="mt-1 text-xs text-red-600">{profileErrors.phone}</p>
                )}
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1.5">Email Address *</label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="email"
                    value={formState.email}
                    onChange={(e) => {
                      setFormState((s) => ({
                        ...s,
                        email: e.target.value
                      }));
                      if (profileErrors.email)
                        setProfileErrors((prev) => ({
                          ...prev,
                          email: ''
                        }));
                    }}
                    placeholder="admin@solarcare.in"
                    className={`w-full rounded-lg border pl-9 pr-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 border-slate-200 focus:border-[#00397F] focus:ring-[#00397F]/15`}
                  />
                </div>
                {profileErrors.email && (
                  <p className="mt-1 text-xs text-red-600">{profileErrors.email}</p>
                )}
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1.5">
                  Preferred Language
                </label>
                <div className="relative flex items-center">
                  <Globe className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <select
                    value={formState.preferred_language}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        preferred_language: e.target.value
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-800 focus:border-[#00397F] focus:outline-none focus:ring-2 focus:ring-[#00397F]/15"
                  >
                    <option value="en">English (en)</option>
                    <option value="hi">Hindi (hi)</option>
                    <option value="gu">Gujarati (gu)</option>
                  </select>
                </div>
              </div>

              <div className="sm:col-span-2 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="text-slate-500">
                  <p className="font-medium text-slate-700">Profile Photo</p>
                  <p className="text-[11.5px] text-slate-400 mt-0.5">
                    {profileImageFile
                      ? `Selected: ${profileImageFile.name}`
                      : 'JPG, PNG or WebP recommended.'}
                  </p>
                  {profileErrors.profile_image && (
                    <p className="mt-1 text-xs text-red-600">{profileErrors.profile_image}</p>
                  )}
                </div>
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer transition-colors">
                  <Camera className="w-3.5 h-3.5 text-[#00397F]" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </Card>
        </form>

        <form
          onSubmit={handleUpdatePassword}
          noValidate
          className="xl:col-span-5"
        >
          <Card
            icon={Lock}
            title="Change Password"
            subtitle="Keep your administrator account secure with a strong password"
          >
            <div className="space-y-3.5 text-xs">
              {[
                {
                  key: 'current_password',
                  toggleKey: 'current',
                  label: 'Current Password *',
                  placeholder: 'Enter current password',
                },
                {
                  key: 'new_password',
                  toggleKey: 'next',
                  label: 'New Password *',
                  placeholder: 'Minimum 8 characters',
                },
                {
                  key: 'confirm_password',
                  toggleKey: 'confirm',
                  label: 'Confirm New Password *',
                  placeholder: 'Repeat new password',
                },
              ].map((field) => {
                const visible = showPasswords[field.toggleKey];
                const fieldError = passwordErrors[field.key];
                return (
                  <div key={field.key}>
                    <label className="block font-medium text-slate-700 mb-1.5">{field.label}</label>
                    <div className="relative flex items-center">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                      <input
                        type={visible ? 'text' : 'password'}
                        value={passwordForm[field.key]}
                        onChange={(e) => {
                          setPasswordForm((p) => ({
                            ...p,
                            [field.key]: e.target.value
                          }));
                          if (fieldError) {
                            setPasswordErrors((prev) => ({
                              ...prev,
                              [field.key]: ''
                            }));
                          }
                          if (passwordApiError) setPasswordApiError('');
                        }}
                        placeholder={field.placeholder}
                        className={`w-full rounded-lg border pl-9 pr-10 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 border-slate-200 focus:border-[#00397F] focus:ring-[#00397F]/15`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowPasswords((s) => ({
                            ...s,
                            [field.toggleKey]: !s[field.toggleKey]
                          }))
                        }
                        aria-label={visible ? 'Hide password' : 'Show password'}
                        className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {fieldError && <p className="mt-1 text-xs text-red-600">{fieldError}</p>}
                  </div>
                );
              })}

              {passwordApiError && (
                <p role="alert" className="text-xs text-red-600">
                  {passwordApiError}
                </p>
              )}

              <button
                type="submit"
                disabled={passwordLoading}
                className="w-full mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] disabled:opacity-60 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
              >
                {passwordLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Update Password</span>
                  </>
                )}
              </button>
            </div>
          </Card>
        </form>
      </div>
    </div>
  );
};

export default Profile;