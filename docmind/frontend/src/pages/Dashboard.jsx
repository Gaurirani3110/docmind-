import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Files,
  FileText,
  GitCompareArrows,
  GraduationCap,
  HardDrive,
  Layers,
  MessageSquareText,
  MessagesSquare,
  Repeat2,
  Sparkles,
  UploadCloud,
  XCircle,
  Zap,
} from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  cn,
  formatBytes,
  formatNumber,
  greeting,
  kindLabel,
  relativeTime,
  statusTone,
} from "../lib/utils";
import { Badge, Button, EmptyState, PageHeader, StatCard } from "../components/ui";
import { DocumentIcon } from "../components/DocumentIcon";
import { UploadDialog } from "../components/UploadDialog";

const QUICK_ACTIONS = [
  {
    title: "Create a SmartPage",
    description: "One-page summary, complete fit or a professional report.",
    to: "/smartpage",
    icon: Sparkles,
    tone: "from-brand-500 to-violet-600",
  },
  {
    title: "Ask your documents",
    description: "Cited answers grounded in your uploaded files.",
    to: "/chat",
    icon: MessageSquareText,
    tone: "from-sky-500 to-blue-600",
  },
  {
    title: "Build study material",
    description: "Notes, quizzes, flashcards and mind maps.",
    to: "/study",
    icon: GraduationCap,
    tone: "from-emerald-500 to-teal-600",
  },
  {
    title: "Convert Word ⇄ PDF",
    description: "Move between editable Word and fixed PDF.",
    to: "/convert",
    icon: Repeat2,
    tone: "from-amber-500 to-orange-600",
  },
];

const ACTIVITY_ICONS = {
  upload: UploadCloud,
  process: Zap,
  smartpage: Sparkles,
  chat: MessagesSquare,
  study: GraduationCap,
  compare: GitCompareArrows,
  convert: Repeat2,
  edit: FileText,
  delete: XCircle,
};

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="skeleton h-9 w-72" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="skeleton h-28 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="skeleton h-72 rounded-2xl lg:col-span-2" />
        <div className="skeleton h-72 rounded-2xl" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadOpen, setUploadOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .dashboard()
      .then((payload) => {
        if (active) setData(payload);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Could not load your dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = data?.stats;
  const ai = data?.ai;
  const conversion = data?.conversion;

  const today = useMemo(
    () =>
      new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      }),
    [],
  );

  if (loading && !data) {
    return (
      <>
        <PageHeader
          eyebrow="Overview"
          title={greeting(user?.name)}
          subtitle="Loading your document workspace…"
        />
        <DashboardSkeleton />
      </>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={today}
        title={greeting(user?.name)}
        subtitle="Here is what is happening across your documents, chats and generated files."
        actions={
          <>
            <Button variant="secondary" icon={UploadCloud} onClick={() => setUploadOpen(true)}>
              Upload
            </Button>
            <Button icon={Sparkles} onClick={() => navigate("/smartpage")}>
              New SmartPage
            </Button>
          </>
        }
      />

      {ai && !ai.configured ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-400/25 dark:bg-amber-500/10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
              <Bot className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[13px] font-semibold text-amber-900 dark:text-amber-100">
                AI features are waiting for an API key
              </p>
              <p className="mt-0.5 text-[12px] leading-relaxed text-amber-800/80 dark:text-amber-200/70">
                SmartPage Complete Fit and conversion work locally. Chat, Study Studio and AI
                summaries need a provider — add <code className="font-semibold">AI_API_KEY</code>{" "}
                to the backend <code className="font-semibold">.env</code> and restart.
              </p>
            </div>
          </div>
          <Link to="/settings" className="shrink-0">
            <Button size="sm" variant="secondary" iconRight={ArrowRight}>
              Setup guide
            </Button>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-400/25 dark:bg-emerald-500/10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <p className="text-[12.5px] text-emerald-900 dark:text-emerald-100">
              <span className="font-semibold">AI is connected</span>
              {ai ? ` · ${ai.provider} · ${ai.model}` : ""}. Chat, study tools and AI
              summaries are available.
            </p>
          </div>
          <Link to="/chat" className="shrink-0">
            <Button size="sm" variant="secondary" iconRight={ArrowRight}>
              Ask a document
            </Button>
          </Link>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Files}
          label="Documents"
          value={formatNumber(stats?.documents)}
          hint={`${formatNumber(stats?.processed)} processed${
            stats?.failed ? ` · ${stats.failed} failed` : ""
          }`}
        />
        <StatCard
          icon={Layers}
          label="Pages indexed"
          value={formatNumber(stats?.pages)}
          hint={`${formatNumber(stats?.words)} words extracted`}
          tone="violet"
        />
        <StatCard
          icon={HardDrive}
          label="Storage used"
          value={formatBytes(stats?.storage_bytes)}
          hint="Originals and generated files"
          tone="blue"
        />
        <StatCard
          icon={MessagesSquare}
          label="Conversations"
          value={formatNumber(stats?.conversations)}
          hint={`${formatNumber(stats?.pages)} pages searchable`}
          tone="emerald"
        />
      </div>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 className="text-[15px] font-bold text-ink-900 dark:text-white">Quick actions</h2>
            <p className="text-[12px] muted">Jump straight into the work.</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {QUICK_ACTIONS.map((action) => (
            <Link key={action.title} to={action.to} className="card card-hover group p-4">
              <span
                className={cn(
                  "mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm",
                  action.tone,
                )}
              >
                <action.icon className="h-5 w-5" />
              </span>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-[13.5px] font-bold text-ink-900 dark:text-white">
                    {action.title}
                  </h3>
                  <p className="mt-1 text-[12px] leading-relaxed muted">{action.description}</p>
                </div>
                <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-brand-500 dark:text-slate-600" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-3">
        <section className="card p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-bold text-ink-900 dark:text-white">
                Recent documents
              </h2>
              <p className="text-[12px] muted">Your latest uploads and their processing state.</p>
            </div>
            <Link to="/library">
              <Button size="sm" variant="ghost" iconRight={ArrowRight}>
                Library
              </Button>
            </Link>
          </div>

          {data?.recent_documents?.length ? (
            <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
              {data.recent_documents.map((document) => (
                <div
                  key={document.id}
                  className="group flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <DocumentIcon ext={document.ext} mime={document.mime} />
                  <div className="min-w-0 flex-1">
                    <Link
                      to="/library"
                      className="block truncate text-[13px] font-semibold text-ink-900 transition hover:text-brand-600 dark:text-white dark:hover:text-brand-300"
                    >
                      {document.title}
                    </Link>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] muted">
                      <span>{formatNumber(document.page_count)} pages</span>
                      <span>·</span>
                      <span>{formatNumber(document.word_count)} words</span>
                      <span>·</span>
                      <span>{relativeTime(document.created_at)}</span>
                    </p>
                  </div>
                  <Badge tone={statusTone(document.status)} dot>
                    {document.status}
                  </Badge>
                  <Link
                    to={`/smartpage?doc=${document.id}`}
                    className="hidden rounded-lg px-2 py-1 text-[11px] font-semibold text-brand-600 transition hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-brand-500/10 sm:block"
                  >
                    SmartPage
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={FileText}
              title="No documents yet"
              description="Upload your first Word file or PDF to start summarising, chatting and converting."
              action={
                <Button icon={UploadCloud} onClick={() => setUploadOpen(true)}>
                  Upload a document
                </Button>
              }
              className="border-0 bg-transparent dark:bg-transparent"
            />
          )}
        </section>

        <section className="card p-5">
          <div className="mb-4">
            <h2 className="text-[15px] font-bold text-ink-900 dark:text-white">Activity</h2>
            <p className="text-[12px] muted">The latest actions in your workspace.</p>
          </div>
          {data?.activities?.length ? (
            <div className="relative space-y-4 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-slate-200 dark:before:bg-white/10">
              {data.activities.map((activity) => {
                const Icon = ACTIVITY_ICONS[activity.kind] || Clock3;
                return (
                  <div key={activity.id} className="relative flex gap-3">
                    <span className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-brand-600 dark:border-white/10 dark:bg-[#0d1424] dark:text-brand-300">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <p className="truncate text-[12px] font-semibold text-ink-800 dark:text-slate-100">
                        {activity.title}
                      </p>
                      {activity.detail ? (
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed muted">
                          {activity.detail}
                        </p>
                      ) : null}
                      <p className="mt-0.5 text-[10px] font-medium text-slate-400">
                        {kindLabel(activity.kind)} · {relativeTime(activity.created_at)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="rounded-xl bg-slate-50 px-3 py-6 text-center text-[12px] muted dark:bg-white/[0.03]">
              Activity will appear here after your first upload.
            </p>
          )}
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-bold text-ink-900 dark:text-white">
                Conversion readiness
              </h2>
              <p className="text-[12px] muted">What the backend can do on this machine.</p>
            </div>
            <Link to="/convert">
              <Button size="sm" variant="soft" iconRight={ArrowRight}>
                Convert
              </Button>
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                label: "Word → PDF",
                ready: Boolean(conversion?.high_fidelity_word_pdf || conversion?.pdf_to_word),
                detail: conversion?.high_fidelity_word_pdf
                  ? "LibreOffice high-fidelity engine"
                  : "Built-in layout engine (LibreOffice not detected)",
              },
              {
                label: "PDF → Word",
                ready: Boolean(conversion?.pdf_to_word),
                detail: "Headings, paragraphs and page breaks",
              },
              {
                label: "Scanned PDF OCR",
                ready: Boolean(conversion?.ocr),
                detail: conversion?.ocr
                  ? "Tesseract OCR detected"
                  : "Install Tesseract OCR to enable",
              },
            ].map((item) => (
              <div
                key={item.label}
                className={cn(
                  "rounded-xl border p-3",
                  item.ready
                    ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-400/20 dark:bg-emerald-500/10"
                    : "border-slate-200 bg-slate-50/60 dark:border-white/10 dark:bg-white/[0.03]",
                )}
              >
                <div className="flex items-center gap-1.5">
                  {item.ready ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 text-slate-400" />
                  )}
                  <p className="text-[12px] font-semibold text-ink-800 dark:text-slate-100">
                    {item.label}
                  </p>
                </div>
                <p className="mt-1.5 text-[10.5px] leading-relaxed muted">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="card p-5">
          <div className="mb-4 flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-brand-500" />
            <h2 className="text-[15px] font-bold text-ink-900 dark:text-white">
              Recent conversations
            </h2>
          </div>
          {data?.recent_chats?.length ? (
            <div className="space-y-2">
              {data.recent_chats.map((chat) => (
                <Link
                  key={chat.id}
                  to={`/chat?conversation=${chat.id}`}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 transition hover:border-brand-300 hover:bg-brand-50/40 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-brand-400/40 dark:hover:bg-white/[0.06]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">
                    <MessageSquareText className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-semibold text-ink-900 dark:text-white">
                      {chat.title}
                    </span>
                    <span className="block text-[10.5px] muted">
                      {relativeTime(chat.updated_at)}
                    </span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-slate-50 px-3 py-5 text-center dark:bg-white/[0.03]">
              <p className="text-[12px] muted">No conversations yet.</p>
              <Link to="/chat" className="mt-2 inline-block">
                <Button size="sm" variant="soft" icon={MessageSquareText}>
                  Start a chat
                </Button>
              </Link>
            </div>
          )}
        </section>
      </div>

      <UploadDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={() => {
          setUploadOpen(false);
          window.location.reload();
        }}
      />
    </div>
  );
}
