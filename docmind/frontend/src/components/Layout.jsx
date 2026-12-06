import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Bot,
  ChevronRight,
  FileText,
  GitCompareArrows,
  GraduationCap,
  LayoutDashboard,
  LibraryBig,
  LogOut,
  Menu,
  MessagesSquare,
  Moon,
  Repeat2,
  Settings,
  Sparkles,
  Sun,
  UploadCloud,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useSystemStatus } from "../hooks/useSystemStatus";
import { cn, initials } from "../lib/utils";
import { Badge, Button, IconButton } from "./ui";
import { UploadDialog } from "./UploadDialog";

const NAV_SECTIONS = [
  {
    label: "Workspace",
    items: [
      { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { to: "/library", label: "Library", icon: LibraryBig },
      { to: "/smartpage", label: "SmartPage", icon: Sparkles },
      { to: "/chat", label: "AI Document Chat", icon: MessagesSquare },
    ],
  },
  {
    label: "Create",
    items: [
      { to: "/study", label: "Study Studio", icon: GraduationCap },
      { to: "/compare", label: "Document Comparison", icon: GitCompareArrows },
      { to: "/convert", label: "Word ⇄ PDF", icon: Repeat2 },
    ],
  },
];

const PAGE_META = {
  "/dashboard": { title: "Dashboard", subtitle: "Your document workspace at a glance" },
  "/library": { title: "Library", subtitle: "Upload, organise and open your documents" },
  "/smartpage": { title: "SmartPage", subtitle: "Turn any document into one polished page" },
  "/chat": { title: "AI Document Chat", subtitle: "Ask questions and get cited answers" },
  "/study": { title: "Study Studio", subtitle: "Notes, quizzes and revision material" },
  "/compare": { title: "Document Comparison", subtitle: "See exactly what changed between versions" },
  "/convert": { title: "Word ⇄ PDF", subtitle: "Convert documents in both directions" },
  "/settings": { title: "Settings", subtitle: "Profile, preferences and system status" },
};

function Brand() {
  return (
    <Link to="/dashboard" className="flex items-center gap-2.5" aria-label="DocMind dashboard">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-[0_8px_20px_-8px_rgba(79,70,229,0.9)]">
        <FileText className="h-4.5 w-4.5" strokeWidth={2.4} />
        <Sparkles className="absolute -right-1 -top-1 h-3.5 w-3.5 text-amber-300" />
      </span>
      <span>
        <span className="block text-[15px] font-bold leading-none tracking-tight text-ink-900 dark:text-white">
          DocMind
        </span>
        <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.19em] text-brand-600 dark:text-brand-300">
          Document intelligence
        </span>
      </span>
    </Link>
  );
}

function Sidebar({ open, onClose, onUpload }) {
  const { user, logout } = useAuth();
  const { status } = useSystemStatus();
  const navigate = useNavigate();
  const aiReady = status?.ai?.configured;

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-ink-950/50 backdrop-blur-sm transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-slate-200/80 bg-white/95 backdrop-blur-xl transition-transform duration-300 dark:border-white/10 dark:bg-[#0b1120]/95 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-between px-5 pb-4 pt-5">
          <Brand />
          <IconButton label="Close menu" onClick={onClose} className="lg:hidden">
            <X className="h-4 w-4" />
          </IconButton>
        </div>

        <div className="px-4">
          <Button
            onClick={onUpload}
            icon={UploadCloud}
            variant="primary"
            className="w-full justify-center"
          >
            Upload document
          </Button>
        </div>

        <nav className="mt-5 flex-1 overflow-y-auto px-3 pb-4">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label} className="mb-4">
              <p className="mb-1.5 px-3 text-[9.5px] font-bold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                {section.label}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      cn("nav-link group", isActive && "nav-link-active")
                    }
                  >
                    <item.icon className="h-[17px] w-[17px] shrink-0" />
                    <span className="truncate">{item.label}</span>
                    <ChevronRight className="ml-auto hidden h-3.5 w-3.5 opacity-40 group-hover:block" />
                  </NavLink>
                ))}
              </div>
            </div>
          ))}

          <div className="mb-2">
            <p className="mb-1.5 px-3 text-[9.5px] font-bold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
              Account
            </p>
            <NavLink
              to="/settings"
              onClick={onClose}
              className={({ isActive }) => cn("nav-link group", isActive && "nav-link-active")}
            >
              <Settings className="h-[17px] w-[17px] shrink-0" />
              <span>Settings</span>
            </NavLink>
          </div>
        </nav>

        <div className="border-t border-slate-200/80 p-3 dark:border-white/10">
          <Link
            to="/settings"
            onClick={onClose}
            className={cn(
              "mb-2 block rounded-xl border px-3 py-2.5 transition",
              aiReady
                ? "border-emerald-200 bg-emerald-50/70 hover:bg-emerald-50 dark:border-emerald-400/20 dark:bg-emerald-500/10"
                : "border-amber-200 bg-amber-50/70 hover:bg-amber-50 dark:border-amber-400/20 dark:bg-amber-500/10",
            )}
          >
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "relative flex h-6 w-6 items-center justify-center rounded-lg",
                  aiReady
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                    : "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
                )}
              >
                <Bot className="h-3.5 w-3.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11.5px] font-semibold text-ink-900 dark:text-white">
                  {aiReady ? "AI connected" : "AI setup needed"}
                </span>
                <span className="block truncate text-[10px] muted">
                  {aiReady
                    ? `${status.ai.provider} · ${status.ai.model}`
                    : "Add an API key for AI features"}
                </span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            </div>
          </Link>

          <div className="flex items-center gap-2.5 rounded-xl px-1 py-1">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-600 text-[11px] font-bold text-white">
              {initials(user?.name)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-semibold text-ink-900 dark:text-white">
                {user?.name || "DocMind user"}
              </span>
              <span className="block truncate text-[10.5px] muted">{user?.email}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

function Topbar({ onMenu, onUpload }) {
  const { dark, toggle } = useTheme();
  const { user } = useAuth();
  const location = useLocation();
  const meta = PAGE_META[location.pathname] || { title: "DocMind" };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-slate-50/85 backdrop-blur-xl dark:border-white/10 dark:bg-[#080d1a]/80">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <IconButton label="Open menu" onClick={onMenu} className="lg:hidden">
          <Menu className="h-4 w-4" />
        </IconButton>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[15px] font-bold text-ink-900 dark:text-white">
            {meta.title}
          </h1>
          <p className="hidden truncate text-[11px] muted sm:block">{meta.subtitle}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            icon={UploadCloud}
            onClick={onUpload}
            className="hidden sm:inline-flex"
          >
            Upload
          </Button>
          <IconButton
            label={dark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={toggle}
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </IconButton>
          <Link
            to="/settings"
            className="ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-600 text-[11px] font-bold text-white ring-2 ring-white transition hover:ring-brand-200 dark:ring-white/10 dark:hover:ring-brand-400/40"
            aria-label="Open settings"
          >
            {initials(user?.name)}
          </Link>
        </div>
      </div>
    </header>
  );
}

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="app-bg">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onUpload={() => setUploadOpen(true)}
      />
      <div className="lg:pl-[270px]">
        <Topbar onMenu={() => setSidebarOpen(true)} onUpload={() => setUploadOpen(true)} />
        <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Outlet />
        </main>
        <footer className="mx-auto flex w-full max-w-[1400px] flex-col gap-1 px-4 pb-6 text-[11px] muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>DocMind · Private by design. Your documents stay in your workspace.</span>
          <span className="flex items-center gap-1.5">
            <Badge tone="brand">v1.0</Badge>
            SmartPage · Chat · Study · Conversion
          </span>
        </footer>
      </div>
      <UploadDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={() => navigate("/library")}
      />
    </div>
  );
}
