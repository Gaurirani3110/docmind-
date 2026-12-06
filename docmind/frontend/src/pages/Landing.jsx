import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  FileCheck2,
  FileText,
  GitCompareArrows,
  Globe2,
  Layers,
  LockKeyhole,
  MessageSquareText,
  Repeat2,
  ScanText,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Wand2,
  Zap,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Badge, Button } from "../components/ui";

const FEATURES = [
  {
    icon: Sparkles,
    title: "SmartPage in one click",
    body: "Compress a 40-page report into a beautifully typeset one-pager — or keep every detail with Complete Information Fit.",
    tone: "from-brand-500 to-violet-500",
  },
  {
    icon: MessageSquareText,
    title: "Chat with citations",
    body: "Ask questions in plain language and get answers grounded in your documents, with page-level sources you can verify.",
    tone: "from-sky-500 to-blue-500",
  },
  {
    icon: BookOpenCheck,
    title: "Study Studio",
    body: "Generate notes, quizzes, flashcards and mind maps from any reading material, in English or Hindi.",
    tone: "from-emerald-500 to-teal-500",
  },
  {
    icon: GitCompareArrows,
    title: "Version comparison",
    body: "See added, removed and rewritten sections side by side, with a plain-English summary of what changed.",
    tone: "from-amber-500 to-orange-500",
  },
  {
    icon: Repeat2,
    title: "Word ⇄ PDF conversion",
    body: "Convert Word to PDF and PDF back to editable Word. High-fidelity layout when LibreOffice is available.",
    tone: "from-rose-500 to-pink-500",
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    body: "Your files stay in your own workspace. API keys live on the server and are never exposed to the browser.",
    tone: "from-slate-600 to-slate-800",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Upload your document",
    body: "Drag in a Word file, PDF, Markdown or text document. DocMind extracts and indexes the content securely.",
    icon: UploadCloud,
  },
  {
    number: "02",
    title: "Choose what you need",
    body: "Create a SmartPage, ask questions, build study material, compare two versions or convert formats.",
    icon: Wand2,
  },
  {
    number: "03",
    title: "Download and share",
    body: "Every SmartPage is available as an editable Word file and a pixel-perfect PDF, ready to send.",
    icon: FileCheck2,
  },
];

export default function Landing() {
  const { user } = useAuth();
  const primaryTo = user ? "/dashboard" : "/register";

  return (
    <div className="app-bg overflow-x-hidden">
      <header className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/75 backdrop-blur-xl dark:border-white/10 dark:bg-[#080d1a]/75">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-[0_8px_20px_-8px_rgba(79,70,229,0.9)]">
              <FileText className="h-[18px] w-[18px]" strokeWidth={2.4} />
              <Sparkles className="absolute -right-1 -top-1 h-3.5 w-3.5 text-amber-300" />
            </span>
            <span className="text-[16px] font-bold tracking-tight text-ink-900 dark:text-white">
              DocMind
            </span>
          </Link>
          <nav className="hidden items-center gap-7 text-[13px] font-medium text-slate-600 dark:text-slate-300 md:flex">
            <a href="#features" className="transition hover:text-brand-600 dark:hover:text-white">
              Features
            </a>
            <a href="#conversion" className="transition hover:text-brand-600 dark:hover:text-white">
              Conversion
            </a>
            <a href="#how" className="transition hover:text-brand-600 dark:hover:text-white">
              How it works
            </a>
            <a href="#security" className="transition hover:text-brand-600 dark:hover:text-white">
              Security
            </a>
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <Link to="/dashboard">
                <Button size="sm" iconRight={ArrowRight}>
                  Open dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button size="sm" variant="ghost">
                    Sign in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" iconRight={ArrowRight}>
                    Get started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24 lg:pt-24">
          <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[540px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-br from-brand-200/50 via-violet-200/30 to-transparent blur-3xl dark:from-brand-600/20 dark:via-violet-600/10" />
          <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="animate-rise">
              <Badge tone="brand" className="mb-5 px-3 py-1 text-[11px]">
                <Sparkles className="h-3 w-3" />
                AI document intelligence, without the busywork
              </Badge>
              <h1 className="max-w-2xl text-[38px] font-extrabold leading-[1.06] tracking-tight text-ink-900 dark:text-white sm:text-5xl lg:text-[56px]">
                Turn any document into a{" "}
                <span className="bg-gradient-to-r from-brand-600 via-violet-600 to-fuchsia-500 bg-clip-text text-transparent">
                  one-page masterpiece.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                DocMind reads long reports, policies and study material, then gives you a
                polished one-pager, cited answers, study sets and clean Word ⇄ PDF
                conversion — all in one private workspace.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to={primaryTo}>
                  <Button size="lg" iconRight={ArrowRight} className="min-w-[170px]">
                    {user ? "Go to dashboard" : "Start free"}
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="secondary" icon={Sparkles}>
                    Try the demo
                  </Button>
                </Link>
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] font-medium text-slate-500 dark:text-slate-400">
                {["No credit card", "Word + PDF + Markdown", "Your files stay private"].map(
                  (item) => (
                    <span key={item} className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      {item}
                    </span>
                  ),
                )}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md animate-rise lg:max-w-none">
              <div className="absolute -left-8 top-16 hidden animate-float rounded-xl border border-white/60 bg-white/90 px-3 py-2 shadow-glow backdrop-blur dark:border-white/10 dark:bg-white/[0.08] sm:block">
                <div className="flex items-center gap-2 text-[11px] font-semibold text-ink-800 dark:text-white">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                    <FileText className="h-3 w-3" />
                  </span>
                  Word → PDF
                  <ArrowRight className="h-3 w-3 text-slate-400" />
                  <span className="text-emerald-600 dark:text-emerald-300">done</span>
                </div>
              </div>
              <div
                className="absolute -right-6 bottom-24 z-10 hidden animate-float rounded-xl border border-white/60 bg-white/90 px-3 py-2 shadow-glow backdrop-blur dark:border-white/10 dark:bg-white/[0.08] sm:block"
                style={{ animationDelay: "1.2s" }}
              >
                <div className="flex items-center gap-2 text-[11px] font-semibold text-ink-800 dark:text-white">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <MessageSquareText className="h-3 w-3" />
                  </span>
                  12 cited answers
                </div>
              </div>

              <div className="relative rounded-[26px] border border-slate-200/80 bg-white p-3 shadow-[0_40px_100px_-40px_rgba(30,27,75,0.55)] dark:border-white/10 dark:bg-white/[0.06] sm:p-4">
                <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-brand-50/70 p-3 dark:from-white/[0.04] dark:to-brand-500/10 sm:p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-rose-400" />
                      <span className="h-2 w-2 rounded-full bg-amber-400" />
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    </div>
                    <Badge tone="brand" className="text-[9px]">
                      SmartPage · Summary
                    </Badge>
                  </div>
                  <div className="rounded-xl bg-white p-4 shadow-sm dark:bg-[#0d1424] sm:p-5">
                    <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-300">
                      Research brief · one page
                    </p>
                    <h3 className="mt-1.5 font-serif text-[19px] font-bold leading-tight text-ink-900 dark:text-white sm:text-[22px]">
                      The Future of Remote Work
                    </h3>
                    <div className="mt-1 h-0.5 w-16 rounded bg-brand-500" />
                    <div className="mt-3 space-y-1.5">
                      <div className="h-1.5 w-full rounded bg-slate-100 dark:bg-white/10" />
                      <div className="h-1.5 w-[92%] rounded bg-slate-100 dark:bg-white/10" />
                      <div className="h-1.5 w-[84%] rounded bg-slate-100 dark:bg-white/10" />
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <div className="rounded-lg bg-brand-50 px-2.5 py-2 dark:bg-brand-500/15">
                        <p className="text-[7px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-300">
                          Productivity
                        </p>
                        <p className="text-[14px] font-extrabold text-ink-900 dark:text-white">
                          +8–14%
                        </p>
                      </div>
                      <div className="rounded-lg bg-emerald-50 px-2.5 py-2 dark:bg-emerald-500/15">
                        <p className="text-[7px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
                          Preferred hybrid
                        </p>
                        <p className="text-[14px] font-extrabold text-ink-900 dark:text-white">
                          63%
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="h-1 w-1 rounded-full bg-brand-500" />
                        <div className="h-1.5 flex-1 rounded bg-slate-100 dark:bg-white/10" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="h-1 w-1 rounded-full bg-brand-500" />
                        <div className="h-1.5 w-[86%] rounded bg-slate-100 dark:bg-white/10" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="h-1 w-1 rounded-full bg-brand-500" />
                        <div className="h-1.5 w-[73%] rounded bg-slate-100 dark:bg-white/10" />
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-2 text-[7px] font-medium text-slate-400 dark:border-white/10">
                      <span>Generated by DocMind</span>
                      <span>Page 1 of 1</span>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between rounded-xl bg-white/80 px-3 py-2 dark:bg-white/[0.06]">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-ink-700 dark:text-slate-200">
                      <Sparkles className="h-3 w-3 text-brand-500" />
                      Fits one page
                    </div>
                    <div className="flex gap-1.5">
                      <span className="rounded-md bg-rose-50 px-2 py-1 text-[8px] font-bold text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                        PDF
                      </span>
                      <span className="rounded-md bg-sky-50 px-2 py-1 text-[8px] font-bold text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">
                        DOCX
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-16 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-white/70 p-4 backdrop-blur dark:border-white/10 dark:bg-white/[0.04] sm:grid-cols-4 sm:gap-4 sm:p-5">
            {[
              { icon: Zap, value: "1 page", label: "Instead of 40" },
              { icon: ScanText, value: "Page-level", label: "Citations" },
              { icon: Globe2, value: "English + हिंदी", label: "Study material" },
              { icon: LockKeyhole, value: "Private", label: "Per-account files" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                  <item.icon className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-[13px] font-bold text-ink-900 dark:text-white">
                    {item.value}
                  </span>
                  <span className="block text-[10.5px] muted">{item.label}</span>
                </span>
              </div>
            ))}
          </div>
        </section>

        <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <Badge tone="brand">Everything in one workspace</Badge>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-ink-900 dark:text-white sm:text-4xl">
              Stop switching between six tools
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed muted">
              Read, summarise, question, study, compare and convert — DocMind connects
              the whole document workflow.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <article key={feature.title} className="card card-hover p-5 sm:p-6">
                <span
                  className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${feature.tone} text-white shadow-sm`}
                >
                  <feature.icon className="h-5 w-5" />
                </span>
                <h3 className="text-[15px] font-bold text-ink-900 dark:text-white">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed muted">{feature.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="conversion" className="border-y border-slate-200/70 bg-white/60 py-16 dark:border-white/10 dark:bg-white/[0.02] lg:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <Badge tone="brand">Real conversion, both directions</Badge>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-ink-900 dark:text-white sm:text-4xl">
                Word to PDF. PDF to Word.
                <br />
                <span className="text-brand-600 dark:text-brand-300">No copy-paste gymnastics.</span>
              </h2>
              <p className="mt-4 max-w-xl text-[14.5px] leading-relaxed muted">
                Drop in a document and pick a target format. DocMind preserves headings,
                paragraphs, tables and page breaks. If LibreOffice is installed, Word → PDF
                runs through the same engine as your desktop suite for exact pagination.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "DOCX, DOC, PDF, TXT and Markdown",
                  "Headings, lists, tables and page breaks preserved",
                  "Editable Word output from PDF",
                  "Clear notes when a layout needed a fallback engine",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[13.5px] text-slate-600 dark:text-slate-300">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link to={primaryTo} className="mt-7 inline-block">
                <Button icon={Repeat2} iconRight={ArrowRight}>
                  Try a conversion
                </Button>
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  from: "DOCX",
                  to: "PDF",
                  tone: "from-sky-500 to-blue-600",
                  note: "High-fidelity layout",
                  icon: FileText,
                },
                {
                  from: "PDF",
                  to: "DOCX",
                  tone: "from-rose-500 to-pink-600",
                  note: "Editable Word file",
                  icon: Layers,
                },
              ].map((card) => (
                <div key={card.from} className="card p-5">
                  <div className="flex items-center gap-3">
                    <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${card.tone} text-white`}>
                      <card.icon className="h-5 w-5" />
                    </span>
                    <div className="flex items-center gap-2 text-lg font-extrabold text-ink-900 dark:text-white">
                      {card.from}
                      <ArrowRight className="h-4 w-4 text-brand-500" />
                      {card.to}
                    </div>
                  </div>
                  <p className="mt-3 text-[12.5px] muted">{card.note}</p>
                  <div className="mt-4 space-y-1.5">
                    <div className="h-1.5 w-full rounded bg-slate-100 dark:bg-white/10" />
                    <div className="h-1.5 w-[78%] rounded bg-slate-100 dark:bg-white/10" />
                    <div className="h-1.5 w-[60%] rounded bg-slate-100 dark:bg-white/10" />
                  </div>
                  <div className="mt-4 flex items-center gap-1.5 text-[10.5px] font-semibold text-emerald-600 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Conversion ready
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <Badge tone="brand">Three steps</Badge>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-ink-900 dark:text-white sm:text-4xl">
              From upload to finished page
            </h2>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.number} className="relative card p-6">
                <span className="absolute right-5 top-4 text-3xl font-extrabold text-slate-100 dark:text-white/[0.06]">
                  {step.number}
                </span>
                <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                  <step.icon className="h-5 w-5" />
                </span>
                <h3 className="text-[15px] font-bold text-ink-900 dark:text-white">{step.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed muted">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="security" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink-900 via-brand-950 to-violet-950 p-8 text-white sm:p-10 lg:p-12">
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand-500/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />
            <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div>
                <Badge className="border-white/20 bg-white/10 text-white">Built for trust</Badge>
                <h2 className="mt-4 max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">
                  Your documents are yours. Full stop.
                </h2>
                <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-indigo-100/85">
                  Files are stored per account and every API route is scoped to the signed-in
                  user. AI providers are called from the secure backend — your key never
                  reaches the browser, and no AI feature is faked when a provider is missing.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {[
                  { icon: LockKeyhole, text: "Server-side API keys" },
                  { icon: ShieldCheck, text: "Account-scoped files & chats" },
                  { icon: FileCheck2, text: "Honest setup messages, no fake AI" },
                ].map((item) => (
                  <div
                    key={item.text}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur"
                  >
                    <item.icon className="h-4 w-4 text-emerald-300" />
                    <span className="text-[12.5px] font-medium text-indigo-50">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="card relative overflow-hidden p-8 text-center sm:p-12">
            <div className="pointer-events-none absolute left-1/2 top-0 h-48 w-[500px] -translate-x-1/2 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/15" />
            <div className="relative">
              <h2 className="text-3xl font-bold tracking-tight text-ink-900 dark:text-white sm:text-4xl">
                Give your documents a second brain
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-[14.5px] muted">
                Start with the demo workspace, upload a real document, and make your first
                SmartPage in under a minute.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link to={primaryTo}>
                  <Button size="lg" iconRight={ArrowRight}>
                    {user ? "Open dashboard" : "Create free account"}
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="secondary">
                    Sign in
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/70 py-8 dark:border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-[12px] muted sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-violet-600 text-white">
              <FileText className="h-3 w-3" />
            </span>
            <span className="font-semibold text-ink-800 dark:text-slate-200">DocMind</span>
            <span>· AI document intelligence</span>
          </div>
          <p>SmartPage, chat, study, comparison and conversion in one workspace.</p>
        </div>
      </footer>
    </div>
  );
}
