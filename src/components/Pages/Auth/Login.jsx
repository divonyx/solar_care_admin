import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { clearError, loginAdmin } from '../../Redux/Slice/authSlice';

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
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('admin123@gmail.com');
  const [password, setPassword] = useState('123456789');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError('');
    dispatch(clearError());

    const errors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Please enter your password.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});

    try {
      const result = await dispatch(
        loginAdmin({ email: trimmedEmail, password, rememberMe })
      ).unwrap();

      if (result?.success) {
        toast.success(result.message || 'Login successful');
        navigate('/', { replace: true });
      }
    } catch (errMessage) {
      const msg = typeof errMessage === 'string' ? errMessage : 'Login failed. Please try again.';
      const lower = msg.toLowerCase();
      if (lower.includes('email') && !lower.includes('password')) {
        setFieldErrors({ email: msg });
      } else if (lower.includes('password') && !lower.includes('email')) {
        setFieldErrors({ password: msg });
      } else {
        setApiError(msg);
      }
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F4F7FA] text-slate-800">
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
            Manage solar care subscriptions, visits &amp; technicians in one place.
          </h1>
          <p className="mt-4 text-sm xl:text-[15px] text-blue-100/80 leading-relaxed">
            Centralized operations portal for residential &amp; industrial solar panel maintenance —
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
                  Residential ₹50/panel &amp; Industrial ₹30/panel with 12 monthly visit occurrences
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
                  Dedicated permissions for Administrator, Operations Manager &amp; Finance / Support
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
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Sign In</h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Sign in with your administrator email and password
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-5 space-y-4"
            noValidate
          >
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5"
              >
                Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email)
                      setFieldErrors((prev) => ({
                        ...prev,
                        email: ''
                      }));
                    if (apiError) setApiError('');
                    if (error) dispatch(clearError());
                  }}
                  placeholder="admin@solarcare.in"
                  className={`w-full rounded-xl border bg-slate-50/50 py-2.5 pl-10 pr-3.5 text-sm text-slate-800 placeholder:text-slate-400 border-slate-200 focus:border-[#00397F] focus:ring-[#00397F]/15`}
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password)
                      setFieldErrors((prev) => ({
                        ...prev,
                        password: ''
                      }));
                    if (apiError) setApiError('');
                    if (error) dispatch(clearError());
                  }}
                  placeholder="Enter your password"
                  className={`w-full rounded-xl border bg-slate-50/50 py-2.5 pl-10 pr-10 text-sm text-slate-800 placeholder:text-slate-400 border-slate-200 focus:border-[#00397F] focus:ring-[#00397F]/15`}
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
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
              )}
            </div>

            {apiError && (
              <p role="alert" className="text-xs text-red-600">
                {apiError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#00397F] hover:bg-[#002B61] disabled:opacity-60 text-white font-semibold text-sm py-2.5 px-4 shadow-xs transition-colors cursor-pointer"
            >
              {loading ? (
                <span>Signing in...</span>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;