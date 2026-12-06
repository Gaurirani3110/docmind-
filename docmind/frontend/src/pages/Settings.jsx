import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Bot,
  CheckCircle2,
  Database,
  FileCheck2,
  Globe2,
  HardDrive,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Monitor,
  Moon,
  Palette,
  RefreshCw,
  Repeat2,
  Save,
  ScanText,
  ShieldCheck,
  Sparkles,
  Sun,
  User2,
  XCircle,
} from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import { cn, formatDate, initials } from "../lib/utils";
import { Badge, Button, PageHeader, Toggle } from "../components/ui";

const AI_ENV_SAMPLE = `AI_API_KEY=your-provider-key
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini
AI_PROVIDER_LABEL=OpenAI-compatible`;

function SectionCard({ icon: Icon, title, description, children, action }) {
  return (
    <section className="card p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
            <Icon className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-[14px] font-bold text-ink-900 dark:text-white">{title}</h2>
            {description ? (
              <p className="mt-0.5 text-[11.5px] leading-relaxed muted">{description}</p>
            ) : null}
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function ReadyRow({ label, ready, detail }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 px-3 py-2.5 dark:border-white/10">
      <div className="flex items-start gap-2">
        {ready ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
        ) : (
          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        )}
        <div>
          <p className="text-[12px] font-semibold text-ink-800 dark:text-slate-100">{label}</p>
          <p className="mt-0.5 text-[10.5px] leading-relaxed muted">{detail}</p>
        </div>
      </div>
      <Badge tone={ready ? "green" : "slate"}>{ready ? "Ready" : "Optional"}</Badge>
    </div>
  );
}

export default function Settings() {
  const toast = useToast();
  const navigate = useNavigate();
  const { user, setUser, logout, refresh } = useAuth();
  const { theme, setTheme } = useTheme();

  const [profile, setProfile] = useState({ name: "", email: "" });
  const [notifications, setNotifications] = useState({
    product: true,
    weekly: false,
    security: true,
  });
  const [language, setLanguage] = useState("en");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [loading, setLoading] = useState(true);
  const [system, setSystem] = useState(null);
  const [systemLoading, setSystemLoading] = useState(true);
  const [password, setPassword] = useState({ current: "", next: "", confirm: "" });
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .settings()
      .then((data) => {
        if (!active) return;
        setProfile({ name: data.name || "", email: data.email || "" });
        setLanguage(data.settings?.language || "en");
        setNotifications({
          product: true,
          weekly: false,
          security: true,
          ...(data.settings?.notifications || {}),
        });
      })
      .catch((err) => toast.error(err.message || "Could not load settings."))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    refreshSystem();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function refreshSystem() {
    setSystemLoading(true);
    try {
      const data = await api.systemStatus();
      setSystem(data);
    } catch {
      /* status is optional */
    } finally {
      setSystemLoading(false);
    }
  }

  async function saveProfile() {
    if (!profile.name.trim() || profile.name.trim().length < 2) {
      toast.error("Enter your full name.");
      return;
    }
    setSavingProfile(true);
    try {
      const updated = await api.updateSettings({ name: profile.name.trim() });
      setUser((current) => ({ ...current, ...updated }));
      await refresh();
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err.message || "Could not save your profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function savePreferences() {
    setSavingPrefs(true);
    try {
      const updated = await api.updateSettings({
        theme,
        language,
        notifications,
      });
      setUser((current) => ({ ...current, ...updated }));
      toast.success("Preferences saved.");
    } catch (err) {
      toast.error(err.message || "Could not save preferences.");
    } finally {
      setSavingPrefs(false);
    }
  }

  async function applyTheme(value) {
    setTheme(value);
    try {
      await api.updateSettings({ theme: value });
    } catch {
      /* theme still applies locally */
    }
  }

  async function changePassword() {
    setPasswordError("");
    if (!password.current) {
      setPasswordError("Enter your current password.");
      return;
    }
    if (password.next.length < 8) {
      setPasswordError("The new password must be at least 8 characters.");
      return;
    }
    if (!/[A-Za-z]/.test(password.next) || !/\d/.test(password.next)) {
      setPasswordError("Use at least one letter and one number.");
      return;
    }
    if (password.next !== password.confirm) {
      setPasswordError("The new passwords do not match.");
      return;
    }
    setChangingPassword(true);
    try {
      await api.changePassword({
        current_password: password.current,
        new_password: password.next,
      });
      setPassword({ current: "", next: "", confirm: "" });
      toast.success("Password updated.");
    } catch (err) {
      setPasswordError(err.message || "Could not change your password.");
    } finally {
      setChangingPassword(false);
    }
  }

  const ai = system?.ai;
  const conversion = system?.conversion;

  return (
    <div>
      <PageHeader
        eyebrow="Settings"
        title="Your workspace, your rules"
        subtitle="Manage your profile, appearance, AI provider and conversion engine."
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="space-y-4">
          <SectionCard
            icon={User2}
            title="Profile"
            description="This name appears in the sidebar and on generated material."
          >
            {loading ? (
              <div className="space-y-3">
                <div className="skeleton h-10 w-full" />
                <div className="skeleton h-10 w-full" />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-3 dark:bg-white/[0.04]">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-600 text-sm font-bold text-white">
                    {initials(profile.name || user?.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-bold text-ink-900 dark:text-white">
                      {profile.name || "DocMind user"}
                    </p>
                    <p className="truncate text-[11px] muted">{profile.email}</p>
                  </div>
                  <Badge tone="brand" className="ml-auto">Member</Badge>
                </div>
                <div>
                  <label className="label" htmlFor="settings-name">Full name</label>
                  <div className="relative">
                    <User2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="settings-name"
                      value={profile.name}
                      onChange={(event) =>
                        setProfile((current) => ({ ...current, name: event.target.value }))
                      }
                      className="field pl-10"
                      maxLength={120}
                    />
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="settings-email">Email</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="settings-email"
                      value={profile.email}
                      disabled
                      className="field pl-10"
                    />
                  </div>
                  <p className="mt-1 text-[10.5px] muted">Email changes are not available in this build.</p>
                </div>
                <Button onClick={saveProfile} loading={savingProfile} icon={Save}>
                  Save profile
                </Button>
              </div>
            )}
          </SectionCard>

          <SectionCard
            icon={Lock}
            title="Password"
            description="Use at least 8 characters with one letter and one number."
          >
            <div className="space-y-3">
              <div>
                <label className="label" htmlFor="settings-current">Current password</label>
                <input
                  id="settings-current"
                  type="password"
                  autoComplete="current-password"
                  value={password.current}
                  onChange={(event) =>
                    setPassword((current) => ({ ...current, current: event.target.value }))
                  }
                  className="field"
                  placeholder="Your current password"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="settings-new">New password</label>
                  <input
                    id="settings-new"
                    type="password"
                    autoComplete="new-password"
                    value={password.next}
                    onChange={(event) =>
                      setPassword((current) => ({ ...current, next: event.target.value }))
                    }
                    className="field"
                    placeholder="At least 8 characters"
                  />
                </div>
                <div>
                  <label className="label" htmlFor="settings-confirm">Confirm new password</label>
                  <input
                    id="settings-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={password.confirm}
                    onChange={(event) =>
                      setPassword((current) => ({ ...current, confirm: event.target.value }))
                    }
                    className="field"
                    placeholder="Repeat new password"
                  />
                </div>
              </div>
              {passwordError ? (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300">
                  {passwordError}
                </p>
              ) : null}
              <Button
                variant="secondary"
                onClick={changePassword}
                loading={changingPassword}
                icon={KeyRound}
              >
                Update password
              </Button>
            </div>
          </SectionCard>

          <SectionCard
            icon={Palette}
            title="Appearance"
            description="Choose how DocMind looks on this device."
          >
            <div className="grid gap-2.5 sm:grid-cols-3">
              {[
                { value: "light", label: "Light", icon: Sun },
                { value: "dark", label: "Dark", icon: Moon },
                { value: "system", label: "System", icon: Monitor },
              ].map((option) => {
                const active = theme === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => applyTheme(option.value)}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-xl border px-3 py-4 transition",
                      active
                        ? "border-brand-400 bg-brand-50/70 ring-2 ring-brand-500/10 dark:border-brand-400/60 dark:bg-brand-500/10"
                        : "border-slate-200 bg-white hover:border-brand-300 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-brand-400/40",
                    )}
                    aria-pressed={active}
                  >
                    <option.icon
                      className={cn(
                        "h-5 w-5",
                        active ? "text-brand-600 dark:text-brand-300" : "text-slate-400",
                      )}
                    />
                    <span className="text-[12px] font-semibold text-ink-900 dark:text-white">
                      {option.label}
                    </span>
                    {active ? (
                      <span className="text-[9px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-300">
                        Active
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </SectionCard>

          <SectionCard
            icon={Globe2}
            title="Language & notifications"
            description="Defaults for generated material and product updates."
          >
            <div className="space-y-4">
              <div>
                <span className="label">Preferred language</span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: "en", label: "English" },
                    { value: "hi", label: "हिंदी (Hindi)" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setLanguage(option.value)}
                      className={cn(
                        "rounded-xl border px-3 py-2 text-[12px] font-semibold transition",
                        language === option.value
                          ? "border-brand-400 bg-brand-50/70 text-brand-700 dark:border-brand-400/60 dark:bg-brand-500/10 dark:text-brand-200"
                          : "border-slate-200 bg-white text-slate-600 hover:border-brand-300 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300",
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-3 border-t border-slate-100 pt-3 dark:border-white/[0.06]">
                <Toggle
                  checked={notifications.product}
                  onChange={(value) =>
                    setNotifications((current) => ({ ...current, product: value }))
                  }
                  label="Product announcements"
                  description="Occasional notes about new DocMind features."
                />
                <Toggle
                  checked={notifications.weekly}
                  onChange={(value) =>
                    setNotifications((current) => ({ ...current, weekly: value }))
                  }
                  label="Weekly digest"
                  description="A summary of documents and activity in your workspace."
                />
                <Toggle
                  checked={notifications.security}
                  onChange={(value) =>
                    setNotifications((current) => ({ ...current, security: value }))
                  }
                  label="Security alerts"
                  description="Important account and sign-in notifications."
                />
              </div>
              <Button onClick={savePreferences} loading={savingPrefs} icon={Save}>
                Save preferences
              </Button>
            </div>
          </SectionCard>
        </div>

        <div className="space-y-4">
          <SectionCard
            icon={Bot}
            title="AI provider"
            description="Keys stay on the server and are never sent to the browser."
            action={
              <Button size="sm" variant="ghost" icon={RefreshCw} onClick={refreshSystem} loading={systemLoading}>
                Refresh
              </Button>
            }
          >
            {systemLoading && !system ? (
              <div className="flex items-center gap-2 py-4 text-[12px] muted">
                <Loader2 className="h-4 w-4 animate-spin" /> Checking AI status…
              </div>
            ) : ai?.configured ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="green" dot>Connected</Badge>
                  <Badge tone="brand">{ai.provider}</Badge>
                  <Badge tone="slate">{ai.model}</Badge>
                  <Badge tone={ai.embeddings ? "violet" : "slate"}>
                    embeddings {ai.embeddings ? "on" : "off"}
                  </Badge>
                </div>
                <p className="rounded-xl bg-emerald-50 px-3 py-2.5 text-[11.5px] leading-relaxed text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
                  Chat, Study Studio, AI summaries and AI comparison reviews are enabled.
                </p>
                {system?.limits ? (
                  <div className="text-[10.5px] muted">
                    Upload limit {system.limits.max_upload_mb} MB · database {system.database}
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Badge tone="amber" dot>Setup required</Badge>
                </div>
                <p className="text-[11.5px] leading-relaxed muted">
                  DocMind works locally for uploads, SmartPage drafts and conversion. AI
                  features stay disabled — and clearly say so — until a provider is configured.
                </p>
                <div>
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    backend/.env
                  </p>
                  <pre className="overflow-x-auto rounded-xl bg-ink-900 p-3 text-[10.5px] leading-relaxed text-slate-200">
                    <code>{AI_ENV_SAMPLE}</code>
                  </pre>
                </div>
                <p className="text-[10.5px] leading-relaxed muted">
                  Restart the FastAPI server after saving. The API key is only read by the
                  backend process.
                </p>
              </div>
            )}
          </SectionCard>

          <SectionCard
            icon={Repeat2}
            title="Conversion engine"
            description="What this machine can do right now."
          >
            <div className="space-y-2">
              <ReadyRow
                label="Word → PDF"
                ready={system?.conversion?.high_fidelity_word_pdf}
                detail={
                  system?.conversion?.high_fidelity_word_pdf
                    ? "LibreOffice is installed. Pagination matches a desktop suite."
                    : "Using the built-in layout engine. Install LibreOffice for exact pagination."
                }
              />
              <ReadyRow
                label="PDF → Word"
                ready={system?.conversion?.pdf_to_word}
                detail="Generates editable .docx with headings, paragraphs and page breaks."
              />
              <ReadyRow
                label="Scanned PDF OCR"
                ready={system?.conversion?.ocr}
                detail={
                  system?.conversion?.ocr
                    ? "Tesseract OCR detected. Scanned pages can be read."
                    : "Install Tesseract OCR to recognise text in scanned PDFs."
                }
              />
            </div>
          </SectionCard>

          <SectionCard
            icon={ShieldCheck}
            title="Privacy & security"
            description="How DocMind handles your workspace."
          >
            <div className="space-y-2.5">
              {[
                {
                  icon: Lock,
                  title: "Server-side API keys",
                  body: "Provider keys live in backend/.env and are never exposed to the browser.",
                },
                {
                  icon: Database,
                  title: "Account-scoped data",
                  body: "Documents, conversations and outputs are filtered by your user ID on every request.",
                },
                {
                  icon: FileCheck2,
                  title: "No fake AI",
                  body: "When a provider is missing, AI features return an explicit setup message instead of invented content.",
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300">
                    <item.icon className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="text-[11.5px] font-semibold text-ink-800 dark:text-slate-100">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[10.5px] leading-relaxed muted">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            icon={HardDrive}
            title="Workspace"
            description="Session and account actions."
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 text-[11.5px] dark:bg-white/[0.04]">
                <span className="muted">Signed in as</span>
                <span className="font-semibold text-ink-800 dark:text-slate-100">
                  {user?.email}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 text-[11.5px] dark:bg-white/[0.04]">
                <span className="muted">Member since</span>
                <span className="font-semibold text-ink-800 dark:text-slate-100">
                  {formatDate(user?.created_at)}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button variant="secondary" icon={Sparkles} onClick={() => navigate("/smartpage")}>
                  Open SmartPage
                </Button>
                <Button
                  variant="danger"
                  icon={XCircle}
                  onClick={() => {
                    logout();
                    navigate("/login");
                  }}
                >
                  Sign out
                </Button>
              </div>
            </div>
          </SectionCard>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-[10.5px] leading-relaxed muted dark:border-white/10 dark:bg-white/[0.03]">
            <p className="flex items-start gap-1.5">
              <ScanText className="mt-0.5 h-3 w-3 shrink-0" />
              OCR and high-fidelity PDF export depend on optional desktop tools. DocMind is
              designed to work without them, with honest fallback behaviour.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
