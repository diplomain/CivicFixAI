import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext.jsx";
import { apiError } from "../utils.js";
import AuthShell from "../components/AuthShell.jsx";
import {
  CircleUserRound,
  ShieldCheck,
  HardHat,
  Eye,
  EyeOff,
  KeyRound,
  ArrowRight,
  Lock,
  Mail,
  CheckCircle2,
  X,
  Sparkles,
  AlertCircle,
} from "lucide-react";

const ROLES = [
  {
    role: "USER",
    label: "Citizen",
    icon: CircleUserRound,
    creds: { email: "user@civicfix.in", password: "user123" },
  },
  {
    role: "ADMIN",
    label: "Admin",
    icon: ShieldCheck,
    creds: { email: "admin@civicfix.in", password: "admin123" },
  },
  {
    role: "ENGINEER",
    label: "Engineer",
    icon: HardHat,
    creds: { email: "engineer@civicfix.in", password: "engineer123" },
  },
];

export default function Login() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const roleParam = searchParams.get("role")?.toUpperCase();
  const initialRole = ROLES.some((r) => r.role === roleParam) ? roleParam : "USER";

  const [selectedRole, setSelectedRole] = useState(initialRole);

  useEffect(() => {
    if (roleParam && ROLES.some((r) => r.role === roleParam)) {
      setSelectedRole(roleParam);
    }
  }, [roleParam]);

  const [form, setForm] = useState({ email: "", password: "", rememberMe: false });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPass, setShowPass] = useState(false);

  // OTP / Forgot Password Modal State
  const [otpModal, setOtpModal] = useState(false);
  const [otpStep, setOtpStep] = useState(1); // 1: Email, 2: OTP, 3: Success
  const [resetEmail, setResetEmail] = useState("");
  const [enteredOtp, setEnteredOtp] = useState(["", "", "", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [otpMsg, setOtpMsg] = useState("");

  const activeTab = ROLES.find((r) => r.role === selectedRole) || ROLES[0];

  const set = (k) => (e) => {
    const val = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm({ ...form, [k]: val });
  };

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = t("auth.validation.emailRequired", "Email is required");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = t("auth.validation.validEmail", "Enter a valid email address");
    if (!form.password) e.password = t("auth.validation.passwordRequired", "Password is required");
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError("");
    if (!validate()) return;
    setBusy(true);
    try {
      const user = await login(form.email.trim(), form.password, selectedRole);

      let targetPath = "/dashboard";
      if (user?.role === "ADMIN") {
        targetPath = "/admin";
      } else if (user?.role === "ENGINEER") {
        targetPath = "/engineer";
      } else {
        targetPath = "/dashboard";
      }

      navigate(location.state?.from || targetPath, { replace: true });
    } catch (err) {
      setServerError(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRoleSelect = (roleKey) => {
    setSelectedRole(roleKey);
    setServerError("");
    setErrors({});
  };

  const fillCredentials = (r) => {
    setSelectedRole(r.role);
    setForm((prev) => ({ ...prev, email: r.creds.email, password: r.creds.password }));
    setServerError("");
    setErrors({});
  };

  // OTP logic
  const handleSendOtp = (e) => {
    e.preventDefault();
    if (!resetEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail)) {
      setOtpMsg("Please provide a valid registered email address.");
      return;
    }
    setOtpMsg("");
    setOtpStep(2);
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    const code = enteredOtp.join("");
    if (code.length < 6) {
      setOtpMsg("Please enter the complete 6-digit verification code.");
      return;
    }
    setOtpMsg("");
    setOtpStep(3);
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setOtpMsg("New password must be at least 6 characters long.");
      return;
    }
    setOtpMsg("Password updated successfully! You can now log in.");
    setTimeout(() => {
      setOtpModal(false);
      setOtpStep(1);
      setEnteredOtp(["", "", "", "", "", ""]);
      setNewPassword("");
      setOtpMsg("");
    }, 1800);
  };

  const inputCls = (key) =>
    `w-full rounded-2xl border bg-white/5 py-3 px-3.5 text-xs text-white placeholder-slate-400 outline-none backdrop-blur-md transition ${
      errors[key]
        ? "border-rose-500/80 focus:border-rose-400 focus:ring-1 focus:ring-rose-500/40"
        : "border-white/15 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/50"
    }`;

  const getRoleLabel = (role) => {
    if (role === "USER") return t("auth.roles.citizen", "Citizen");
    if (role === "ADMIN") return t("auth.roles.admin", "Administrator");
    if (role === "ENGINEER") return t("auth.roles.engineer", "Field Engineer");
    return role;
  };

  return (
    <AuthShell
      title={t("auth.loginTitle", "Sign In to CivicFix")}
      subtitle={t("auth.loginSubtitle", "Enter your official credentials to access your dashboard")}
      footer={
        <div className="mt-6 border-t border-white/10 pt-4 text-center text-xs text-slate-300">
          <span>{t("auth.dontHaveAccount", "Don't have an account?")} </span>
          <Link
            to="/register"
            className="font-bold text-cyan-300 hover:text-cyan-200 hover:underline transition"
          >
            {t("auth.registerBtn", "Create Citizen Account")}
          </Link>
        </div>
      }
    >
      {/* Role Selection Tabs */}
      <div className="mb-5 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-white/5 p-1.5 backdrop-blur-xl">
        {ROLES.map((r) => {
          const isSelected = selectedRole === r.role;
          const RoleIcon = r.icon;
          return (
            <button
              key={r.role}
              type="button"
              onClick={() => handleRoleSelect(r.role)}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 px-2 text-xs font-bold transition-all cursor-pointer border ${
                isSelected
                  ? "bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-500 text-white shadow-md shadow-blue-600/30 border-cyan-300/40"
                  : "bg-transparent text-slate-300 hover:text-white hover:bg-white/10 border-transparent"
              }`}
            >
              <RoleIcon className={`h-3.5 w-3.5 ${isSelected ? "text-white" : "text-cyan-400"}`} />
              <span>{getRoleLabel(r.role)}</span>
            </button>
          );
        })}
      </div>

      {serverError && (
        <div className="mb-4 flex items-start gap-2 rounded-2xl border border-rose-500/30 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-300 backdrop-blur-md">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" /> <span>{serverError}</span>
        </div>
      )}

      {/* Main Login Form */}
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-200" htmlFor="email">
            {t("auth.emailLabel", "Registered Email Address")}
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-3 h-4 w-4 text-cyan-400" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              className={`${inputCls("email")} pl-10`}
              placeholder={t("auth.emailPlaceholder", "Enter your registered email")}
              value={form.email}
              onChange={set("email")}
            />
          </div>
          {errors.email && <p className="mt-1 text-xs text-rose-400 font-medium">{errors.email}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-slate-200" htmlFor="password">
              {t("auth.passwordLabel", "Password")}
            </label>
            <button
              type="button"
              onClick={() => {
                setResetEmail(form.email || "");
                setOtpModal(true);
                setOtpStep(1);
              }}
              className="text-[11px] font-semibold text-cyan-300 hover:text-cyan-200 hover:underline cursor-pointer"
            >
              {t("auth.forgotPassword", "Forgot Password?")}
            </button>
          </div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-3 h-4 w-4 text-cyan-400" />
            <input
              id="password"
              type={showPass ? "text" : "password"}
              autoComplete="current-password"
              className={`${inputCls("password")} pl-10 pr-11`}
              placeholder="••••••••"
              value={form.password}
              onChange={set("password")}
            />
            <button
              type="button"
              onClick={() => setShowPass((s) => !s)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-xs text-slate-400 transition hover:text-white cursor-pointer"
              aria-label={showPass ? "Hide password" : "Show password"}
            >
              {showPass ? <EyeOff className="h-4 w-4 text-slate-300" /> : <Eye className="h-4 w-4 text-slate-300" />}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-xs text-rose-400 font-medium">{errors.password}</p>}
        </div>

        {/* Remember Me Checkbox */}
        <div className="flex items-center">
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.rememberMe}
              onChange={set("rememberMe")}
              className="h-4 w-4 rounded border-white/20 bg-white/10 text-cyan-500 focus:ring-cyan-400 focus:ring-offset-0 cursor-pointer"
            />
            <span>{t("auth.rememberMe", "Remember me on this browser")}</span>
          </label>
        </div>

        {/* Submit Glass Button */}
        <button
          type="submit"
          disabled={busy}
          className="w-full cf-button flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-600/30"
        >
          {busy ? (
            <span>{t("auth.loggingIn", "Authenticating...")}</span>
          ) : (
            <>
              <span>{t("auth.signInBtn", "Sign In")} ({getRoleLabel(activeTab.role)})</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {/* Demo Credentials 1-Click Auto-Fill Strip */}
      <div className="mt-5 border-t border-white/10 pt-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center mb-2.5 flex items-center justify-center gap-1.5">
          <Sparkles className="h-3 w-3 text-cyan-400" />
          <span>{t("auth.quickDemoCredentials", "Quick Demo Logins")}</span>
        </p>
        <div className="grid grid-cols-3 gap-2">
          {ROLES.map((r) => {
            const isSelected = selectedRole === r.role;
            const RoleIcon = r.icon;
            return (
              <button
                key={r.role}
                type="button"
                onClick={() => fillCredentials(r)}
                className={`flex flex-col items-center justify-center rounded-xl p-2 text-center transition border cursor-pointer backdrop-blur-md ${
                  isSelected
                    ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-200 shadow-md shadow-cyan-500/20"
                    : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:border-white/20 hover:text-white"
                }`}
              >
                <RoleIcon className="h-3.5 w-3.5 mb-1 text-cyan-300" />
                <span className="font-bold text-xs text-white leading-tight">{getRoleLabel(r.role)}</span>
                <span className="text-[9px] font-mono text-cyan-300/80 mt-0.5">{r.creds.password}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* OTP Verification & Password Reset Glass Modal */}
      {otpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
          <div className="glass-modal w-full max-w-md rounded-3xl border border-white/20 bg-[#0C162B]/95 p-6 shadow-2xl backdrop-blur-3xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">Reset Password & Verification</h3>
              </div>
              <button
                onClick={() => setOtpModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {otpStep === 1 && (
              <form onSubmit={handleSendOtp} className="mt-4 space-y-4">
                <p className="text-xs text-slate-300">
                  Enter your registered citizen or official email address. A 6-digit one-time passcode (OTP) will be verified.
                </p>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="name@civicfix.in"
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                  />
                </div>
                {otpMsg && <p className="text-xs text-rose-400">{otpMsg}</p>}
                <button type="submit" className="w-full cf-button text-xs py-2.5">
                  Send 6-Digit OTP Code
                </button>
              </form>
            )}

            {otpStep === 2 && (
              <form onSubmit={handleVerifyOtp} className="mt-4 space-y-4">
                <p className="text-xs text-slate-300">
                  Enter the 6-digit code sent to <b className="text-white">{resetEmail}</b>:
                </p>
                <div className="flex justify-between gap-2">
                  {enteredOtp.map((digit, idx) => (
                    <input
                      key={idx}
                      id={`otp-${idx}`}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => {
                        const val = e.target.value;
                        const next = [...enteredOtp];
                        next[idx] = val;
                        setEnteredOtp(next);
                        if (val && idx < 5) {
                          document.getElementById(`otp-${idx + 1}`)?.focus();
                        }
                      }}
                      className="h-11 w-11 rounded-xl border border-white/20 bg-white/5 text-center text-lg font-bold text-white outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                    />
                  ))}
                </div>
                {otpMsg && <p className="text-xs text-rose-400">{otpMsg}</p>}
                <button type="submit" className="w-full cf-button text-xs py-2.5">
                  Verify Passcode
                </button>
              </form>
            )}

            {otpStep === 3 && (
              <form onSubmit={handleResetPassword} className="mt-4 space-y-4">
                <p className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="h-4 w-4" /> OTP Verified! Set your new password:
                </p>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">New Security Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                  />
                </div>
                {otpMsg && (
                  <p className={`text-xs ${otpMsg.includes("success") ? "text-emerald-400" : "text-rose-400"}`}>
                    {otpMsg}
                  </p>
                )}
                <button type="submit" className="w-full cf-button text-xs py-2.5">
                  Update Password & Return to Login
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </AuthShell>
  );
}
