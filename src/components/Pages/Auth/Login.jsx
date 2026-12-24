import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle, ArrowRight,
  CheckCircle2, Eye,
  EyeOff, KeyRound,
  Lock, Mail, Phone,
  ShieldCheck, Sparkles,
  Sun,
} from 'lucide-react';

const DEMO_ROLES = [
  {
    key: 'admin',
    label: 'Administrator',
    email: 'admin@solarcare.in',
    phone: '9876500001',
    note: 'Full system access',
  },
  {
    key: 'ops',
    label: 'Operations Manager',
    email: 'ops@solarcare.in',
    phone: '9876500002',
    note: 'Calendar, jobs & technicians',
  },
  {
    key: 'finance',
    label: 'Finance / Support',
    email: 'support@solarcare.in',
    phone: '9876500003',
    note: 'Payments, invoices & complaints',
  },
  {
    key: 'supervisor',
    label: 'Supervisor',
    email: 'bhavesh.c@solarcare.in',
    phone: '9876500004',
    note: 'Service reports & field dispatch',
  },
];

function SolarCareBrandMark() {
  return (
    <svg
      className="w-11 h-11 shrink-0"
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round">
        <path d="M24 3v4" />
        <path d="M13 7l2.5 2.5" />
        <path d="M35 7l-2.5 2.5" />
        <path d="M7.5 15.5l3.5 1.2" />
        <path d="M40.5 15.5l-3.5 1.2" />
      </g>
      <path d="M14 21a10 10 0 0 1 20 0H14Z" fill="#FBBF24" />
      <path
        d="M5 34c5-7 13-10 21-8 7 1.8 12 1 17-2-2.5 9-10 16-20 16-8.5 0-15-2.5-18-6Z"
        fill="#22C55E"
        opacity="0.92"
      />
      <path d="M8 22h14l-2.2 12H5.8L8 22Z" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="1.2" />
      <path d="M15 22l-2.2 12M7 26h13.8M6.4 30h13.8" stroke="#E0F2FE" strokeWidth="1" />
      <path d="M25.5 22H40l2.2 12H27.7l-2.2-12Z" fill="#0284C7" stroke="#E0F2FE" strokeWidth="1.2" />
      <path d="M32.8 22 35 34M26.2 26h14.4M27 30h14.4" stroke="#E0F2FE" strokeWidth="1" />
    </svg>
  );
}

const Login = () => {
  const navigate = useNavigate();

  const [authMode, setAuthMode] = useState('password');
  const [selectedRole, setSelectedRole] = useState('admin');
  const [identifier, setIdentifier] = useState('admin@solarcare.in');
  const [password, setPassword] = useState('SolarCare@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [mobile, setMobile] = useState('9876500001');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [resendSeconds, setResendSeconds] = useState(0);

  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (resendSeconds <= 0) return undefined;
    const timer = setTimeout(() => setResendSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendSeconds]);

  const handleSelectDemoRole = (role) => {
    setSelectedRole(role.key);
    setIdentifier(role.email);
    setMobile(role.phone);
    setError('');
    setInfoMessage(`Selected ${role.label} demo credentials.`);
  };

  const handleSendOtp = () => {
    setError('');
    setInfoMessage('');
    const digits = mobile.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setOtpSent(true);
    setOtp('123456');
    setResendSeconds(30);
    setInfoMessage(`Verification OTP sent to +91 ${digits.slice(-10)}. (Demo OTP: 123456)`);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setInfoMessage('');

    if (authMode === 'password') {
      if (!identifier.trim()) {
        setError('Please enter your email or mobile number.');
        return;
      }
      if (password.trim().length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
    } else {
      const digits = mobile.replace(/\D/g, '');
      if (digits.length < 10) {
        setError('Please enter a valid 10-digit mobile number.');
        return;
      }
      if (!otpSent) {
        handleSendOtp();
        return;
      }
      if (otp.trim().length !== 6) {
        setError('Please enter the 6-digit OTP.');
        return;
      }
    }

    setIsSubmitting(true);
    const activeRole = DEMO_ROLES.find((r) => r.key === selectedRole) || DEMO_ROLES[0];
    try {
      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem(
        'solarcare_admin_session',
        JSON.stringify({
          role: activeRole.label,
          identifier: authMode === 'password' ? identifier.trim() : `+91 ${mobile}`,
          loggedInAt: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage errors in restricted browser contexts
    }

    setTimeout(() => {
      setIsSubmitting(false);
      navigate('/');
    }, 300);
  };

  return (
    <div className="min-h-screen flex bg-[#F4F7FA] text-slate-800">
      {/* Left Hero Panel (Desktop) */}
      <div className="hidden lg:flex lg:w-[46%] xl:w-[48%] bg-[#00397F] text-white p-10 xl:p-14 flex-col justify-between relative overflow-hidden">
        <div
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-400/15 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-28 -left-20 w-80 h-80 rounded-full bg-[#FACC15]/10 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center gap-3">
          <SolarCareBrandMark />
          <div>
            <div className="text-2xl font-bold tracking-tight text-white leading-none">
              Solar Care
            </div>
            <p className="mt-1 text-xs text-blue-100/80 tracking-wide">
              Clean Energy, Bright Future
            </p>
          </div>
        </div>

        <div className="relative z-10 my-auto py-10 max-w-lg">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-medium text-blue-200">
            <Sun className="w-3.5 h-3.5 text-[#FACC15]" />
            Surat Operations Control Center
          </span>

          <h1 className="mt-5 text-3xl xl:text-4xl font-bold tracking-tight text-white leading-tight">
            Manage solar care subscriptions, visits & technicians in one place.
          </h1>
          <p className="mt-4 text-sm xl:text-[15px] text-blue-100/80 leading-relaxed">
            Centralized operations portal for residential & industrial solar panel maintenance —
            track annual plans, 12-month cleaning schedules, technician photo reports, and
            customer complaints.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-3.5">
            <div className="flex items-start gap-3 rounded-xl bg-white/[0.06] border border-white/10 p-3.5">
              <span className="p-2 rounded-lg bg-white/15 text-blue-200 shrink-0">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">Configurable Plan Pricing</p>
                <p className="text-xs text-blue-100/75 mt-0.5">
                  Residential ₹50/panel & Industrial ₹30/panel with 12 monthly visit occurrences
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-white/[0.06] border border-white/10 p-3.5">
              <span className="p-2 rounded-lg bg-[#FACC15]/20 text-[#FACC15] shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">Role-Based Admin Security</p>
                <p className="text-xs text-blue-100/75 mt-0.5">
                  Dedicated permissions for Administrator, Operations Manager & Finance / Support
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-blue-100/65 border-t border-white/10 pt-5">
          <span>Initial Launch Market: Surat, Gujarat</span>
          <span>Solar Care Admin v1.0</span>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-4 sm:p-8">
        <div className="lg:hidden mb-6 flex items-center gap-2.5">
          <div className="p-1.5 rounded-xl bg-[#00397F]">
            <SolarCareBrandMark />
          </div>
          <div>
            <div className="text-xl font-bold text-[#00397F] leading-none">Solar Care</div>
            <p className="text-[11px] text-slate-500 mt-0.5">Clean Energy, Bright Future</p>
          </div>
        </div>

        <div className="w-full max-w-[440px] bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-8">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Admin Sign In</h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Sign in with your operations account to continue
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => {
                setAuthMode('password');
                setError('');
                setInfoMessage('');
              }}
              className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${authMode === 'password'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              Password Login
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('otp');
                setError('');
                setInfoMessage('');
              }}
              className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${authMode === 'otp'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              Mobile OTP
            </button>
          </div>

          <div className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Role Access Preset
            </p>
            <div className="flex flex-wrap gap-1.5">
              {DEMO_ROLES.map((role) => {
                const active = selectedRole === role.key;
                return (
                  <button
                    key={role.key}
                    type="button"
                    onClick={() => handleSelectDemoRole(role)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${active
                      ? 'bg-blue-50 border-blue-300 text-[#00397F]'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                  >
                    {role.label}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs sm:text-sm text-rose-700"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {infoMessage && !error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-blue-50 border border-blue-200 px-3.5 py-2.5 text-xs text-[#00397F]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#00397F]" />
              <span>{infoMessage}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-5 space-y-4"
            noValidate
          >
            {authMode === 'password' ? (
              <>
                <div>
                  <label
                    htmlFor="login-identifier"
                    className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Email or Mobile Number
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                    <input
                      id="login-identifier"
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="admin@solarcare.in"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none focus:ring-2 focus:ring-[#00397F]/15"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="login-password"
                      className="block text-xs sm:text-sm font-medium text-slate-700"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setInfoMessage(
                          'Contact your Solar Care Administrator or use Mobile OTP to recover access.'
                        );
                      }}
                      className="text-xs font-medium text-[#00397F] hover:text-[#002B61] cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative flex items-center">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-10 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none focus:ring-2 focus:ring-[#00397F]/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#00397F] focus:ring-[#00397F]"
                  />
                  Keep me signed in on this device
                </label>
              </>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="login-mobile"
                    className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Registered Mobile Number
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex items-center flex-1 min-w-0">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                      <input
                        id="login-mobile"
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="9876500001"
                        className="w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none focus:ring-2 focus:ring-[#00397F]/15"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={resendSeconds > 0}
                      onClick={handleSendOtp}
                      className="shrink-0 rounded-xl border border-[#00397F]/30 bg-blue-50 hover:bg-blue-100 disabled:opacity-50 px-3 py-2.5 text-xs font-semibold text-[#00397F] transition-colors cursor-pointer"
                    >
                      {resendSeconds > 0 ? `${resendSeconds}s` : otpSent ? 'Resend' : 'Send OTP'}
                    </button>
                  </div>
                </div>

                {otpSent && (
                  <div>
                    <label
                      htmlFor="login-otp"
                      className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5"
                    >
                      6-Digit Verification OTP
                    </label>
                    <div className="relative flex items-center">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                      <input
                        id="login-otp"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="Enter 6-digit OTP"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-3.5 text-sm tracking-[0.2em] font-semibold text-slate-800 placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none focus:ring-2 focus:ring-[#00397F]/15"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#00397F] hover:bg-[#002B61] disabled:opacity-60 text-white font-semibold text-sm py-2.5 px-4 shadow-xs transition-colors cursor-pointer"
            >
              <span>
                {isSubmitting
                  ? 'Signing in...'
                  : authMode === 'otp' && !otpSent
                    ? 'Send OTP'
                    : 'Sign In to Dashboard'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-5 text-center text-[11.5px] text-slate-400">
            Protected role-based access · Audit logging enabled
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;