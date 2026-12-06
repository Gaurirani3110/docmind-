import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles } from "lucide-react";
import { AuthShell } from "../components/AuthShell";
import { Button } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Login() {
  const { user, login, demoLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);
  const [error, setError] = useState("");

  if (user) return <Navigate to="/dashboard" replace />;

  const destination = location.state?.from || "/dashboard";

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login({ email: form.email.trim(), password: form.password });
      toast.success("Welcome back to DocMind.");
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  async function useDemo() {
    setDemoBusy(true);
    setError("");
    try {
      await demoLogin();
      toast.success("Demo workspace loaded.");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "The demo account is not available.");
    } finally {
      setDemoBusy(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your document workspace, or explore the demo account."
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="login-email">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              placeholder="you@company.com"
              className="field pl-10"
              disabled={busy || demoBusy}
            />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="label" htmlFor="login-password">
              Password
            </label>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={form.password}
              onChange={(event) => update("password", event.target.value)}
              placeholder="Your password"
              className="field pl-10 pr-11"
              disabled={busy || demoBusy}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-700 dark:hover:text-white"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </div>
        ) : null}

        <Button type="submit" className="w-full" loading={busy} disabled={demoBusy} size="lg">
          Sign in
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
        <span className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
          or explore first
        </span>
        <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
      </div>

      <div className="rounded-2xl border border-brand-200/70 bg-brand-50/60 p-4 dark:border-brand-400/20 dark:bg-brand-500/10">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm dark:bg-white/10 dark:text-brand-300">
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] font-semibold text-ink-900 dark:text-white">
              Demo workspace
            </p>
            <p className="mt-0.5 text-[11.5px] leading-relaxed muted">
              Comes with two sample documents. Sign in as{" "}
              <span className="font-semibold text-ink-800 dark:text-slate-200">
                demo@docmind.app
              </span>{" "}
              / <span className="font-semibold text-ink-800 dark:text-slate-200">demo1234</span>.
            </p>
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          className="mt-3 w-full"
          onClick={useDemo}
          loading={demoBusy}
          disabled={busy}
          iconRight={ArrowRight}
        >
          Open demo workspace
        </Button>
      </div>

      <p className="mt-6 text-center text-[13px] muted">
        New to DocMind?{" "}
        <Link
          to="/register"
          className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
