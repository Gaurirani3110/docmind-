import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  FileType2,
  Info,
  Loader2,
  RefreshCw,
  Repeat2,
  Settings2,
  Sparkles,
  UploadCloud,
  XCircle,
} from "lucide-react";
import { api } from "../lib/api";
import { useToast } from "../context/ToastContext";
import {
  cn,
  extLabel,
  formatBytes,
  formatDate,
  relativeTime,
} from "../lib/utils";
import { Badge, Button, PageHeader, Segmented, Spinner } from "../components/ui";
import { FileDropzone } from "../components/FileDropzone";

const TARGET_META = {
  pdf: {
    label: "PDF",
    title: "PDF document",
    description: "Fixed layout, ideal for sharing and printing.",
    icon: FileText,
    tone: "from-rose-500 to-pink-600",
    badge: "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
  },
  docx: {
    label: "Word",
    title: "Word document",
    description: "Editable .docx with headings, paragraphs and tables.",
    icon: FileType2,
    tone: "from-sky-500 to-blue-600",
    badge: "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300",
  },
  txt: {
    label: "Text",
    title: "Plain text",
    description: "Simple UTF-8 text with no formatting.",
    icon: FileText,
    tone: "from-slate-500 to-slate-700",
    badge: "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300",
  },
};

function targetsFor(ext = "") {
  const value = ext.toLowerCase();
  if (value === ".pdf") return ["docx", "txt"];
  if (value === ".docx" || value === ".doc") return ["pdf", "txt"];
  if (value === ".txt" || value === ".md") return ["docx", "pdf"];
  return ["pdf", "docx", "txt"];
}

function defaultTarget(ext = "") {
  const value = ext.toLowerCase();
  if (value === ".pdf") return "docx";
  return "pdf";
}

function fileExt(file) {
  if (!file?.name) return "";
  const index = file.name.lastIndexOf(".");
  return index >= 0 ? file.name.slice(index).toLowerCase() : "";
}

function CapabilityRow({ label, ready, readyText, fallbackText }) {
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-xl border px-3 py-2.5",
        ready
          ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-400/20 dark:bg-emerald-500/10"
          : "border-slate-200 bg-slate-50/70 dark:border-white/10 dark:bg-white/[0.03]",
      )}
    >
      {ready ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
      ) : (
        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
      )}
      <div className="min-w-0">
        <p className="text-[12px] font-semibold text-ink-800 dark:text-slate-100">{label}</p>
        <p className="mt-0.5 text-[10.5px] leading-relaxed muted">
          {ready ? readyText : fallbackText}
        </p>
      </div>
    </div>
  );
}

export default function Convert() {
  const toast = useToast();
  const [capabilities, setCapabilities] = useState(null);
  const [capsLoading, setCapsLoading] = useState(true);
  const [file, setFile] = useState(null);
  const [target, setTarget] = useState("pdf");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [recent, setRecent] = useState([]);
  const [recentLoading, setRecentLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  const loadRecent = useCallback(async () => {
    setRecentLoading(true);
    try {
      const data = await api.outputs({ limit: 100 });
      setRecent((data.items || []).filter((output) => output.kind === "convert"));
    } catch {
      setRecent([]);
    } finally {
      setRecentLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .conversionCapabilities()
      .then((data) => {
        if (active) setCapabilities(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setCapsLoading(false);
      });
    loadRecent();
    return () => {
      active = false;
    };
  }, [loadRecent]);

  const ext = fileExt(file);
  const allowedTargets = useMemo(() => targetsFor(ext), [ext]);
  const isLegacyDoc = ext === ".doc";

  function pickFile(next) {
    setFile(next);
    setError("");
    setResult(null);
    if (next) {
      const nextTarget = defaultTarget(fileExt(next));
      setTarget(nextTarget);
    }
  }

  function chooseTarget(next) {
    setTarget(next);
    if (result) setResult(null);
  }

  async function convert() {
    if (!file) {
      setError("Choose a document to convert.");
      return;
    }
    if (!allowedTargets.includes(target)) {
      setError(`This file cannot be converted to ${TARGET_META[target].label}.`);
      return;
    }
    if (isLegacyDoc && capabilities && !capabilities.libreoffice && target === "pdf") {
      setError(
        "Legacy .doc files need LibreOffice for high-fidelity conversion. Save the file as .docx or install LibreOffice.",
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      const data = await api.convert(file, target);
      setResult(data);
      toast.success(`Converted to ${TARGET_META[target].label}.`);
      loadRecent();
    } catch (err) {
      setError(err.message || "Conversion failed.");
    } finally {
      setBusy(false);
    }
  }

  async function download(output) {
    setDownloadingId(output.id);
    try {
      await api.downloadOutput(output.id, output.filename);
    } catch (err) {
      toast.error(err.message || "Download failed.");
    } finally {
      setDownloadingId(null);
    }
  }

  function reset() {
    setFile(null);
    setResult(null);
    setError("");
  }

  const targetMeta = TARGET_META[target];

  return (
    <div>
      <PageHeader
        eyebrow="Word ⇄ PDF"
        title="Convert documents, both directions"
        subtitle="Word to PDF and PDF back to editable Word — with clear notes about which layout engine was used."
        actions={
          result ? (
            <Button variant="secondary" icon={RefreshCw} onClick={reset}>
              Convert another
            </Button>
          ) : null
        }
      />

      {error ? (
        <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300">
          <span className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {error}
          </span>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error">
            <XCircle className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}

      {!result ? (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-4">
            <section className="card p-5">
              <div className="mb-3 flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-[11px] font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
                  1
                </span>
                <div>
                  <h2 className="text-[14px] font-bold text-ink-900 dark:text-white">
                    Choose a source file
                  </h2>
                  <p className="text-[11.5px] muted">
                    DOCX, DOC, PDF, TXT or Markdown · up to 25 MB.
                  </p>
                </div>
              </div>
              <FileDropzone
                file={file}
                onFile={pickFile}
                disabled={busy}
                title="Drop a document to convert"
                hint="Word, PDF, TXT or Markdown · up to 25 MB"
              />
              {isLegacyDoc && capabilities && !capabilities.libreoffice ? (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11.5px] leading-relaxed text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-200">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Legacy .doc files need LibreOffice installed. Save as .docx for the built-in engine.
                </div>
              ) : null}
            </section>

            <section className="card p-5">
              <div className="mb-3 flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-[11px] font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
                  2
                </span>
                <div>
                  <h2 className="text-[14px] font-bold text-ink-900 dark:text-white">
                    Convert to
                  </h2>
                  <p className="text-[11.5px] muted">
                    Only formats that fit your source file are enabled.
                  </p>
                </div>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {["pdf", "docx", "txt"].map((key) => {
                  const meta = TARGET_META[key];
                  const disabled = file ? !allowedTargets.includes(key) : false;
                  const active = target === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={disabled || busy}
                      onClick={() => chooseTarget(key)}
                      className={cn(
                        "flex items-start gap-3 rounded-xl border p-3 text-left transition",
                        active
                          ? "border-brand-400 bg-brand-50/70 ring-2 ring-brand-500/10 dark:border-brand-400/60 dark:bg-brand-500/10"
                          : "border-slate-200 bg-white hover:border-brand-300 hover:bg-brand-50/30 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-brand-400/40",
                        disabled && "cursor-not-allowed opacity-40",
                      )}
                      aria-pressed={active}
                    >
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white",
                          meta.tone,
                        )}
                      >
                        <meta.icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-ink-900 dark:text-white">
                          {meta.title}
                          {active ? (
                            <CheckCircle2 className="h-3 w-3 text-brand-600 dark:text-brand-300" />
                          ) : null}
                        </span>
                        <span className="mt-0.5 block text-[10.5px] leading-relaxed muted">
                          {meta.description}
                        </span>
                        {disabled ? (
                          <span className="mt-1 block text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
                            Not for this file
                          </span>
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-[11.5px] muted">
                {file ? (
                  <>
                    <span className="chip chip-brand">{extLabel(ext)}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    <span className="chip">{targetMeta.label}</span>
                  </>
                ) : (
                  <span>Select a file and a target format.</span>
                )}
              </div>
              <Button
                size="lg"
                icon={Repeat2}
                loading={busy}
                disabled={!file || !allowedTargets.includes(target)}
                onClick={convert}
              >
                {busy ? "Converting…" : `Convert to ${targetMeta.label}`}
              </Button>
            </div>
          </div>

          <aside className="space-y-4 xl:sticky xl:top-20 xl:self-start">
            <div className="card p-4">
              <h2 className="mb-3 flex items-center gap-2 text-[13.5px] font-bold text-ink-900 dark:text-white">
                <Settings2 className="h-4 w-4 text-brand-500" />
                Conversion engine
              </h2>
              {capsLoading ? (
                <div className="flex items-center gap-2 py-4 text-[12px] muted">
                  <Spinner /> Checking capabilities…
                </div>
              ) : (
                <div className="space-y-2">
                  <CapabilityRow
                    label="Word → PDF"
                    ready={capabilities?.high_fidelity_word_pdf}
                    readyText="LibreOffice is installed, so pagination matches your desktop suite."
                    fallbackText="Built-in layout engine: headings, paragraphs and tables are preserved, but exact pagination may differ."
                  />
                  <CapabilityRow
                    label="PDF → Word"
                    ready={capabilities?.pdf_to_word}
                    readyText="Available with headings, paragraphs and page breaks."
                    fallbackText="PDF to Word is unavailable on this machine."
                  />
                  <CapabilityRow
                    label="Scanned PDF OCR"
                    ready={capabilities?.ocr}
                    readyText="Tesseract OCR is installed, so scanned pages can be read."
                    fallbackText="Scanned PDFs can be converted, but their text may not be extracted. Install Tesseract OCR to enable recognition."
                  />
                </div>
              )}
              <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2.5 text-[10.5px] leading-relaxed muted dark:bg-white/[0.04]">
                <p className="flex items-start gap-1.5">
                  <Info className="mt-0.5 h-3 w-3 shrink-0" />
                  Every conversion is saved to your Generated files in the library.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-brand-200/70 bg-brand-50/60 p-4 dark:border-brand-400/20 dark:bg-brand-500/10">
              <p className="flex items-center gap-1.5 text-[11.5px] font-bold text-brand-800 dark:text-brand-200">
                <Sparkles className="h-3.5 w-3.5" />
                Tip
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-brand-800/70 dark:text-brand-100/70">
                Converting a SmartPage Word file to PDF gives you a shareable, fixed-layout copy
                of your one-pager.
              </p>
            </div>
          </aside>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
          <section className="card overflow-hidden">
            <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-glow">
                <CheckCircle2 className="h-7 w-7" />
              </span>
              <h2 className="mt-4 text-xl font-bold text-ink-900 dark:text-white">
                Conversion complete
              </h2>
              <p className="mt-1 max-w-md text-[13px] leading-relaxed muted">
                {result.source} was converted to {TARGET_META[result.target]?.label || result.target}.
              </p>

              <div className="mt-5 w-full max-w-md rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white",
                      TARGET_META[result.target]?.tone || "from-slate-500 to-slate-700",
                    )}
                  >
                    {(() => {
                      const Icon = TARGET_META[result.target]?.icon || FileText;
                      return <Icon className="h-5 w-5" />;
                    })()}
                  </span>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="truncate text-[13px] font-bold text-ink-900 dark:text-white">
                      {result.output.filename}
                    </p>
                    <p className="text-[10.5px] muted">
                      {result.page_count ? `${result.page_count} page(s) · ` : ""}
                      {formatBytes(result.size_bytes)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge tone="green" dot>
                    {result.method}
                  </Badge>
                  <Badge tone="brand">{TARGET_META[result.target]?.label || result.target}</Badge>
                </div>
                {result.notes?.length ? (
                  <div className="mt-3 space-y-1 rounded-lg bg-white px-3 py-2 text-left text-[10.5px] leading-relaxed text-slate-500 dark:bg-white/[0.05] dark:text-slate-400">
                    {result.notes.map((note, index) => (
                      <p key={index} className="flex items-start gap-1.5">
                        <Info className="mt-0.5 h-3 w-3 shrink-0" />
                        {note}
                      </p>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <Button
                  icon={Download}
                  loading={downloadingId === result.output.id}
                  onClick={() => download(result.output)}
                >
                  Download {TARGET_META[result.target]?.label || result.target}
                </Button>
                <Button variant="secondary" icon={RefreshCw} onClick={reset}>
                  Convert another
                </Button>
              </div>
            </div>
          </section>

          <aside className="space-y-4">
            <div className="card p-4">
              <h2 className="mb-2 flex items-center gap-2 text-[13.5px] font-bold text-ink-900 dark:text-white">
                <UploadCloud className="h-4 w-4 text-brand-500" />
                What happened
              </h2>
              <ol className="space-y-2 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                <li className="flex gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
                    1
                  </span>
                  The source file was validated and read securely.
                </li>
                <li className="flex gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
                    2
                  </span>
                  Content was reflowed using the <strong>{result.method}</strong> engine.
                </li>
                <li className="flex gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
                    3
                  </span>
                  The result was saved to your library as a generated file.
                </li>
              </ol>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <p className="text-[11px] leading-relaxed muted">
                Need to edit the output? Download the Word version, make your changes, then
                convert back to PDF.
              </p>
            </div>
          </aside>
        </div>
      )}

      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-bold text-ink-900 dark:text-white">Recent conversions</h2>
            <p className="text-[12px] muted">Your most recent generated files.</p>
          </div>
          <Button
            size="sm"
            variant="ghost"
            icon={RefreshCw}
            onClick={loadRecent}
            loading={recentLoading}
          >
            Refresh
          </Button>
        </div>
        {recentLoading ? (
          <div className="space-y-2">
            {[0, 1].map((index) => (
              <div key={index} className="skeleton h-14 rounded-xl" />
            ))}
          </div>
        ) : recent.length ? (
          <div className="space-y-2">
            {recent.slice(0, 6).map((output) => (
              <div
                key={output.id}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 dark:border-white/10 dark:bg-white/[0.03] sm:flex-nowrap"
              >
                <span
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[9px] font-extrabold uppercase",
                    TARGET_META[output.format]?.badge || "bg-slate-100 text-slate-600",
                  )}
                >
                  {output.format}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-semibold text-ink-900 dark:text-white">
                    {output.filename}
                  </p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10.5px] muted">
                    <span>{output.meta?.source || "document"}</span>
                    <span>·</span>
                    <span>{output.meta?.method || "converted"}</span>
                    <span>·</span>
                    <span>{formatDate(output.created_at, { time: true })}</span>
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={downloadingId === output.id ? Loader2 : Download}
                  disabled={downloadingId === output.id}
                  onClick={() => download(output)}
                >
                  {downloadingId === output.id ? "Downloading…" : "Download"}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center dark:border-white/15">
            <ArrowLeftRight className="mx-auto mb-2 h-6 w-6 text-slate-300" />
            <p className="text-[12.5px] font-semibold text-ink-900 dark:text-white">
              No conversions yet
            </p>
            <p className="mt-0.5 text-[11.5px] muted">
              Your first converted file will appear here, and in generated files in the library.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
