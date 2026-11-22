import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext.jsx";
import { apiError, WARDS } from "../utils.js";
import AuthShell from "../components/AuthShell.jsx";
import { User, Mail, Lock, Phone, MapPin, Eye, EyeOff, ShieldCheck, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";

function getPasswordStrength(pass) {
  if (!pass) return { score: 0, label: "", color: "bg-slate-700", percent: 0 };
  let score = 0;
  if (pass.length >= 6) score += 1;
  if (pass.length >= 8) score += 1;
  if (/[0-9]/.test(pass)) score += 1;
  if (/[^A-Za-z0-9]/.test(pass) || /[A-Z]/.test(pass)) score += 1;

  if (pass.length < 6) {
    return { score: 1, label: "Too short (min 6 chars)", color: "bg-rose-500", percent: 25 };
  }
  if (score <= 2) {
    return { score: 2, label: "Fair", color: "bg-amber-500", percent: 50 };
  }
  if (score === 3) {
    return { score: 3, label: "Good", color: "bg-blue-500", percent: 75 };
  }
  return { score: 4, label: "Strong & Secure", color: "bg-emerald-500", percent: 100 };
}

export default function Register() {
  const { t, i18n } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    phone: "",
    ward: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const strength = getPasswordStrength(form.password);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = t("auth.validation.nameRequired", "Full name must be at least 2 characters");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = t("auth.validation.validEmail", "Enter a valid email address");
    if (form.password.length < 6) e.password = t("auth.validation.minPassword", "Password must be at least 6 characters");
    if (form.confirm !== form.password) e.confirm = t("auth.validation.passwordsMatch", "Passwords do not match");
    if (form.phone && !/^[+\d][\d\s-]{7,14}$/.test(form.phone)) e.phone = t("auth.validation.validPhone", "Enter a valid phone number");
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError("");
    if (!validate()) return;
    setBusy(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: "USER",
        phone: form.phone.trim() || undefined,
        ward: form.ward || undefined,
        preferredLanguage: i18n.language || "en",
      });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setServerError(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  const inputCls = (k) =>
    `w-full rounded-2xl border bg-white/5 px-3.5 py-2.5 text-xs text-white placeholder-slate-400 outline-none backdrop-blur-md transition ${
      errors[k]
        ? "border-rose-500/80 focus:border-rose-400 focus:ring-1 focus:ring-rose-500/40"
        : "border-white/15 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/50"
    }`;

  return (
    <AuthShell
      title={t("auth.registerTitle", "Create Citizen Account")}
      subtitle={t("auth.registerSubtitle", "Join the smart city civic action registry to report, track, and resolve neighborhood issues")}
      footer={
        <p className="mt-6 text-center text-xs text-slate-300">
          {t("auth.alreadyRegistered", "Already registered?")}{" "}
          <Link to="/login" className="font-bold text-cyan-400 hover:underline">
            {t("auth.loginLink", "Log in to portal →")}
          </Link>
        </p>
      }
    >
      {serverError && (
        <div className="mb-4 flex items-start gap-2 rounded-2xl border border-rose-500/30 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-300 backdrop-blur-md">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" /> <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-200" htmlFor="rname">
            {t("auth.fullNameLabel", "Full Name")} *
          </label>
          <div className="relative">
            <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              id="rname"
              className={`${inputCls("name")} pl-9.5`}
              placeholder={t("auth.fullNamePlaceholder", "e.g. Priya Sharma")}
              value={form.name}
              onChange={set("name")}
            />
          </div>
          {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-200" htmlFor="remail">
            {t("auth.emailLabel", "Email Address")} *
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              id="remail"
              type="email"
              className={`${inputCls("email")} pl-9.5`}
              placeholder={t("auth.emailPlaceholder", "you@domain.com")}
              value={form.email}
              onChange={set("email")}
            />
          </div>
          {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email}</p>}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-200" htmlFor="rpass">
              {t("auth.passwordLabel", "Password")} *
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                id="rpass"
                type={showPass ? "text" : "password"}
                className={`${inputCls("password")} pl-9.5`}
                placeholder={t("auth.passwordPlaceholder", "Min 6 chars")}
                value={form.password}
                onChange={set("password")}
              />
            </div>
            {errors.password && <p className="mt-1 text-xs text-rose-500">{errors.password}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-200" htmlFor="rconfirm">
              {t("auth.confirmPasswordLabel", "Confirm Password")} *
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                id="rconfirm"
                type={showPass ? "text" : "password"}
                className={`${inputCls("confirm")} pl-9.5`}
                placeholder={t("auth.confirmPasswordPlaceholder", "Re-type password")}
                value={form.confirm}
                onChange={set("confirm")}
              />
            </div>
            {errors.confirm && <p className="mt-1 text-xs text-rose-500">{errors.confirm}</p>}
          </div>
        </div>

        {/* Password Strength Indicator */}
        {form.password && (
          <div>
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Security Strength:</span>
              <span className="font-semibold text-slate-200">{strength.label}</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full transition-all duration-300 ${strength.color}`}
                style={{ width: `${strength.percent}%` }}
              />
            </div>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-200" htmlFor="rphone">
              {t("auth.phoneLabel", "Phone Number (Optional)")}
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                id="rphone"
                className={`${inputCls("phone")} pl-9.5`}
                placeholder={t("auth.phonePlaceholder", "+91 98xxxxxx")}
                value={form.phone}
                onChange={set("phone")}
              />
            </div>
            {errors.phone && <p className="mt-1 text-xs text-rose-500">{errors.phone}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-200" htmlFor="rward">
              {t("auth.wardLabel", "Local Municipal Ward")}
            </label>
            <div className="relative">
              <select
                id="rward"
                className={inputCls("ward")}
                value={form.ward}
                onChange={set("ward")}
              >
                <option value="">{t("auth.selectWard", "Select Ward")}</option>
                {WARDS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="mt-2 w-full cf-button flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-600/30"
        >
          {busy ? (
            <span>{t("auth.creatingAccount", "Registering account…")}</span>
          ) : (
            <>
              <span>{t("auth.registerBtn", "Complete Citizen Registration")}</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
