import { Link } from "react-router-dom";
import { CheckCircle2, FileText, Sparkles } from "lucide-react";

export function AuthShell({ children, title, subtitle }) {
  return (
    <div className="app-bg flex min-h-screen">
      <aside className="relative hidden w-[44%] max-w-[560px] flex-col justify-between overflow-hidden bg-gradient-to-br from-ink-900 via-brand-950 to-violet-950 p-10 text-white lg:flex xl:p-12">
        <div className="pointer-events-none absolute -left-20 top-1/4 h-72 w-72 rounded-full bg-brand-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-violet-500/25 blur-3xl" />
        <div className="relative">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/20 backdrop-blur">
              <FileText className="h-5 w-5" />
            </span>
            <span className="text-[17px] font-bold tracking-tight">DocMind</span>
          </Link>
          <h2 className="mt-16 max-w-md text-[34px] font-bold leading-tight tracking-tight xl:text-[38px]">
            Every long document,
            <br />
            finally on one page.
          </h2>
          <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-indigo-100/80">
            SmartPage summaries, cited document chat, study material and clean Word ⇄ PDF
            conversion — in a workspace built to keep your files private.
          </p>
          <ul className="mt-8 space-y-3">
            {[
              "One-page SmartPages as PDF and editable Word",
              "Answers with page-level citations",
              "AI notes, quizzes, flashcards and mind maps",
              "Word to PDF and PDF to Word conversion",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[13px] text-indigo-50/90">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[12.5px] font-semibold">A real working backend</p>
              <p className="mt-0.5 text-[11.5px] leading-relaxed text-indigo-100/70">
                Text extraction, retrieval with citations, real PDF/DOCX generation and
                honest “AI setup required” messages when no key is configured.
              </p>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex flex-1 flex-col justify-center px-4 py-10 sm:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          <Link to="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 text-white">
              <FileText className="h-4 w-4" />
            </span>
            <span className="text-[16px] font-bold text-ink-900 dark:text-white">DocMind</span>
          </Link>
          <div className="mb-7">
            <h1 className="text-[26px] font-bold tracking-tight text-ink-900 dark:text-white">
              {title}
            </h1>
            <p className="mt-1.5 text-[13.5px] leading-relaxed muted">{subtitle}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
