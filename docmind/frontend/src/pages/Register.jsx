import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Check, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { AuthShell } from "../components/AuthShell";
import { Button } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

function requirement(password) {
  return {
    length: password.length >= 8,
    letter: /[A-Za-z]/.test(password),
    number: /\d/.test(password),
  };
}

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (user) return <Navigate to="/dashboard" replace />;

  const rules = requirement(form.password);
  const valid = rules.length && rules.letter && rules.number;

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!valid) {
      setError("Use at least 8 characters with one letter and one number.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      toast.success("Your DocMind workspace is ready.");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Could not create your account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Create your workspace"
      subtitle="Free to start. Upload a document and make your first SmartPage in minutes."
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="register-name">
            Full name
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="register-name"
              autoComplete="name"
              required
              minLength={2}
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="Aarav Sharma"
              className="field pl-10"
              disabled={busy}
            />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="register-email">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              placeholder="you@company.com"
              className="field pl-10"
              disabled={busy}
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="register-password">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                value={form.password}
                onChange={(event) => update("password", event.target.value)}
                placeholder="At least 8 characters"
                className="field pl-10 pr-10"
                disabled={busy}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-700 dark:hover:text-white"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
          <div>
            <label className="label" htmlFor="register-confirm">
              Confirm password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="register-confirm"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                value={form.confirm}
                onChange={(event) => update("confirm", event.target.value)}
                placeholder="Repeat password"
                className="field pl-10"
                disabled={busy}
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 px-3.5 py-3 dark:bg-white/[0.04]">
          <p className="mb-2 text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Password requirements
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {[
              { label: "8+ characters", ok: rules.length },
              { label: "One letter", ok: rules.letter },
              { label: "One number", ok: rules.number },
            ].map((rule) => (
              <span
                key={rule.label}
                className={`flex items-center gap-1.5 text-[11.5px] font-medium ${
                  rule.ok
                    ? "text-emerald-600 dark:text-emerald-300"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                <Check
                  className={`h-3 w-3 ${rule.ok ? "opacity-100" : "opacity-30"}`}
                  strokeWidth={3}
                />
                {rule.label}
              </span>
            ))}
          </div>
        </div>

        {error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </div>
        ) : null}

        <Button type="submit" className="w-full" loading={busy} size="lg">
          Create account
        </Button>
        <p className="text-center text-[11px] leading-relaxed muted">
          By continuing you agree to keep your account credentials secure. DocMind never
          sends your documents anywhere except your configured AI provider.
        </p>
      </form>

      <p className="mt-6 text-center text-[13px] muted">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
