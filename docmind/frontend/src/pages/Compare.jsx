import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRightLeft,
  Bot,
  FileText,
  GitCompareArrows,
  Info,
  MinusCircle,
  PlusCircle,
  RefreshCw,
  Settings2,
  Sparkles,
  SplitSquareHorizontal,
} from "lucide-react";
import { api } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { useSystemStatus } from "../hooks/useSystemStatus";
import { cn, formatNumber, formatDate } from "../lib/utils";
import {
  Badge,
  Button,
  EmptyState,
  PageHeader,
  ProgressBar,
  Segmented,
  Toggle,
} from "../components/ui";
import { DocumentPicker } from "../components/DocumentPicker";
import { DocumentIcon } from "../components/DocumentIcon";
import { Markdown } from "../components/Markdown";

const ROW_META = {
  same: {
    label: "Unchanged",
    tone: "border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.02]",
    left: "text-slate-500 dark:text-slate-400",
    right: "text-slate-500 dark:text-slate-400",
  },
  added: {
    label: "Added in B",
    tone: "border-emerald-200 bg-emerald-50/50 dark:border-emerald-400/25 dark:bg-emerald-500/[0.07]",
    left: "text-slate-400",
    right: "text-emerald-800 dark:text-emerald-200",
  },
  removed: {
    label: "Removed from A",
    tone: "border-rose-200 bg-rose-50/50 dark:border-rose-400/25 dark:bg-rose-500/[0.07]",
    left: "text-rose-800 dark:text-rose-200",
    right: "text-slate-400",
  },
  changed: {
    label: "Rewritten",
    tone: "border-amber-200 bg-amber-50/50 dark:border-amber-400/25 dark:bg-amber-500/[0.07]",
    left: "text-amber-900 dark:text-amber-200",
    right: "text-amber-900 dark:text-amber-200",
  },
};

function DocumentSlot({ label, documents, value, onChange, loading, tone }) {
  const selected = documents.find((document) => document.id === value);
  return (
    <section className="card p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-lg text-[11px] font-extrabold text-white",
              tone,
            )}
          >
            {label}
          </span>
          <div>
            <h2 className="text-[13px] font-bold text-ink-900 dark:text-white">
              {label === "A" ? "Original version" : "Updated version"}
            </h2>
            <p className="text-[10.5px] muted">
              {label === "A" ? "The earlier document" : "The document to compare against"}
            </p>
          </div>
        </div>
        {selected ? (
          <Badge tone="brand" className="hidden sm:inline-flex">
            {formatNumber(selected.word_count)} words
          </Badge>
        ) : null}
      </div>
      {selected ? (
        <div className="mb-2.5 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 dark:border-white/10 dark:bg-white/[0.03]">
          <DocumentIcon ext={selected.ext} mime={selected.mime} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-semibold text-ink-900 dark:text-white">
              {selected.title}
            </p>
            <p className="text-[10px] muted">
              {formatNumber(selected.page_count)} pages · {formatDate(selected.created_at)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChange([])}
            className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 transition hover:text-rose-600"
          >
            Change
          </button>
        </div>
      ) : null}
      <DocumentPicker
        documents={documents}
        value={value ? [value] : []}
        onChange={(ids) => onChange(ids.slice(0, 1))}
        loading={loading}
        emptyTitle="No processed documents"
        emptyDescription="Upload documents first, then compare two versions."
      />
    </section>
  );
}

function DiffRow({ row }) {
  const meta = ROW_META[row.type] || ROW_META.same;
  return (
    <div className={cn("rounded-xl border p-3", meta.tone)}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span
          className={cn(
            "text-[9px] font-bold uppercase tracking-wider",
            row.type === "added"
              ? "text-emerald-600 dark:text-emerald-300"
              : row.type === "removed"
                ? "text-rose-600 dark:text-rose-300"
                : row.type === "changed"
                  ? "text-amber-600 dark:text-amber-300"
                  : "text-slate-400",
          )}
        >
          {meta.label}
        </span>
        {row.type === "same" ? (
          <span className="text-[9px] font-medium text-slate-400">identical block</span>
        ) : null}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-lg bg-white/70 px-2.5 py-2 dark:bg-white/[0.04]">
          <p className="mb-1 text-[9px] font-bold uppercase tracking-wider text-slate-400">A</p>
          <p className={cn("text-[11.5px] leading-relaxed", meta.left)}>
            {row.left || <span className="italic opacity-60">— not present —</span>}
          </p>
        </div>
        <div className="rounded-lg bg-white/70 px-2.5 py-2 dark:bg-white/[0.04]">
          <p className="mb-1 text-[9px] font-bold uppercase tracking-wider text-slate-400">B</p>
          <p className={cn("text-[11.5px] leading-relaxed", meta.right)}>
            {row.right || <span className="italic opacity-60">— not present —</span>}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Compare() {
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const { status } = useSystemStatus();
  const aiReady = Boolean(status?.ai?.configured);

  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [docA, setDocA] = useState("");
  const [docB, setDocB] = useState("");
  const [includeAi, setIncludeAi] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("changes");

  useEffect(() => {
    let active = true;
    api
      .documents({ limit: 500 })
      .then((data) => {
        if (!active) return;
        const processed = (data.items || []).filter(
          (document) => document.status === "processed" && document.word_count > 0,
        );
        setDocuments(processed);
        const requested = searchParams.get("b");
        if (requested && processed.some((document) => document.id === requested)) {
          setDocB(requested);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingDocs(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rows = result?.rows || [];
  const filteredRows = useMemo(() => {
    if (filter === "all") return rows;
    if (filter === "changes") return rows.filter((row) => row.type !== "same");
    return rows.filter((row) => row.type === filter);
  }, [rows, filter]);

  async function run() {
    if (!docA || !docB) {
      toast.error("Select both documents first.");
      return;
    }
    if (docA === docB) {
      toast.error("Choose two different documents.");
      return;
    }
    setComparing(true);
    setError("");
    try {
      const data = await api.compare({
        document_a_id: docA,
        document_b_id: docB,
        include_ai: includeAi && aiReady,
      });
      setResult(data);
      setFilter("changes");
    } catch (err) {
      setError(err.message || "Comparison failed.");
      toast.error(err.message || "Comparison failed.");
    } finally {
      setComparing(false);
    }
  }

  function reset() {
    setResult(null);
    setError("");
    setFilter("changes");
  }

  const similarity = result?.stats?.similarity ?? 0;

  return (
    <div>
      <PageHeader
        eyebrow="Document comparison"
        title="See exactly what changed"
        subtitle="Compare two versions side by side. DocMind highlights added, removed and rewritten sections, with an optional written review."
        actions={
          result ? (
            <Button variant="secondary" icon={ArrowLeft} onClick={reset}>
              New comparison
            </Button>
          ) : null
        }
      />

      {error ? (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {!result ? (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <DocumentSlot
              label="A"
              documents={documents}
              value={docA}
              onChange={(ids) => {
                const next = ids[0] || "";
                setDocA(next);
              }}
              loading={loadingDocs}
              tone="bg-slate-600"
            />
            <DocumentSlot
              label="B"
              documents={documents}
              value={docB}
              onChange={(ids) => {
                const next = ids[0] || "";
                setDocB(next);
              }}
              loading={loadingDocs}
              tone="bg-gradient-to-br from-brand-500 to-violet-600"
            />
          </div>

          {documents.length < 2 ? (
            <EmptyState
              icon={GitCompareArrows}
              title="Two processed documents are needed"
              description="Upload both versions of the document. Once processing finishes, come back here to compare them."
              action={
                <Button icon={FileText} onClick={() => (window.location.href = "/library")}>
                  Go to library
                </Button>
              }
            />
          ) : (
            <div className="card p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-md">
                  <p className="text-[13px] font-bold text-ink-900 dark:text-white">
                    Comparison options
                  </p>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed muted">
                    A local structural diff runs every time. An AI review adds a plain-English
                    summary of what changed and why it matters.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:items-end">
                  <Toggle
                    checked={includeAi}
                    onChange={setIncludeAi}
                    label="Add an AI change review"
                    description={
                      aiReady
                        ? "Uses your configured provider."
                        : "AI is not configured — local diff only."
                    }
                    disabled={!aiReady}
                  />
                  <Button
                    size="lg"
                    icon={ArrowRightLeft}
                    loading={comparing}
                    disabled={!docA || !docB || docA === docB}
                    onClick={run}
                  >
                    Compare documents
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="card p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-1 items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">A</p>
                  <p className="truncate text-[13px] font-bold text-ink-900 dark:text-white">
                    {result.document_a.title}
                  </p>
                  <p className="text-[10.5px] muted">
                    {formatNumber(result.document_a.words)} words · {result.document_a.pages} pages
                  </p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300">
                  <GitCompareArrows className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1 text-right sm:text-left">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-brand-500">B</p>
                  <p className="truncate text-[13px] font-bold text-ink-900 dark:text-white">
                    {result.document_b.title}
                  </p>
                  <p className="text-[10.5px] muted">
                    {formatNumber(result.document_b.words)} words · {result.document_b.pages} pages
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-xl bg-slate-50 px-4 py-2.5 dark:bg-white/[0.04]">
                <div>
                  <p className="text-[9.5px] font-semibold uppercase tracking-wider muted">Similarity</p>
                  <p className="text-2xl font-extrabold text-ink-900 dark:text-white">{similarity}%</p>
                </div>
                <div className="w-28">
                  <ProgressBar value={similarity} tone={similarity >= 80 ? "emerald" : similarity >= 50 ? "brand" : "amber"} />
                  <p className="mt-1 text-[9.5px] muted">
                    {similarity >= 90
                      ? "Minor edits"
                      : similarity >= 70
                        ? "Moderate changes"
                        : similarity >= 40
                          ? "Substantial rework"
                          : "Largely different"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { label: "Changed blocks", value: result.stats.changed_blocks, tone: "text-amber-600 dark:text-amber-300" },
                { label: "Words added", value: result.stats.added_words, tone: "text-emerald-600 dark:text-emerald-300" },
                { label: "Words removed", value: result.stats.removed_words, tone: "text-rose-600 dark:text-rose-300" },
                { label: "Shared blocks", value: result.stats.shared_blocks, tone: "text-brand-600 dark:text-brand-300" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-slate-200 px-3 py-2 dark:border-white/10">
                  <p className="text-[9.5px] font-semibold uppercase tracking-wider muted">{item.label}</p>
                  <p className={cn("text-lg font-bold", item.tone)}>{formatNumber(item.value)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
            <section className="card min-w-0 p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="flex items-center gap-2 text-[14px] font-bold text-ink-900 dark:text-white">
                    <SplitSquareHorizontal className="h-4 w-4 text-brand-500" />
                    Section-by-section diff
                  </h2>
                  <p className="text-[11px] muted">
                    Showing {filteredRows.length} of {rows.length} blocks
                  </p>
                </div>
                <Segmented
                  size="sm"
                  value={filter}
                  onChange={setFilter}
                  options={[
                    { value: "changes", label: "Changes" },
                    { value: "added", label: "Added" },
                    { value: "removed", label: "Removed" },
                    { value: "changed", label: "Rewritten" },
                    { value: "all", label: "All" },
                  ]}
                />
              </div>

              {filteredRows.length ? (
                <div className="max-h-[620px] space-y-2 overflow-y-auto pr-1">
                  {filteredRows.map((row, index) => (
                    <DiffRow key={index} row={row} />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 px-4 py-12 text-center dark:border-white/15">
                  <MinusCircle className="mx-auto mb-2 h-6 w-6 text-slate-300" />
                  <p className="text-[12.5px] font-semibold text-ink-900 dark:text-white">
                    No blocks in this category
                  </p>
                  <p className="mt-0.5 text-[11.5px] muted">
                    Try the “All” filter to see every matched section.
                  </p>
                </div>
              )}
            </section>

            <aside className="space-y-4">
              <div className="card p-4">
                <h2 className="mb-3 flex items-center gap-2 text-[13.5px] font-bold text-ink-900 dark:text-white">
                  {result.ai_used ? (
                    <Sparkles className="h-4 w-4 text-brand-500" />
                  ) : (
                    <Info className="h-4 w-4 text-slate-400" />
                  )}
                  Change review
                </h2>
                {result.ai_summary ? (
                  <div className="rounded-xl bg-brand-50/60 p-3 dark:bg-brand-500/10">
                    <Markdown>{result.ai_summary}</Markdown>
                  </div>
                ) : (
                  <p className="text-[12px] leading-relaxed text-slate-600 dark:text-slate-300">
                    {result.local_summary}
                  </p>
                )}
                {!result.ai_used ? (
                  <Badge tone="slate" className="mt-3">
                    Local structural diff
                  </Badge>
                ) : (
                  <Badge tone="brand" className="mt-3" dot>
                    AI-assisted review
                  </Badge>
                )}
                {result.notes?.length ? (
                  <div className="mt-3 space-y-1.5 rounded-lg bg-slate-50 p-2.5 text-[10.5px] leading-relaxed text-slate-500 dark:bg-white/[0.04] dark:text-slate-400">
                    {result.notes.map((note, index) => (
                      <p key={index} className="flex items-start gap-1.5">
                        <Info className="mt-0.5 h-3 w-3 shrink-0" />
                        {note}
                      </p>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="card p-4">
                <h2 className="mb-2 flex items-center gap-2 text-[13.5px] font-bold text-ink-900 dark:text-white">
                  <MinusCircle className="h-4 w-4 text-rose-500" />
                  Only in A
                  <span className="ml-auto text-[10.5px] font-semibold text-slate-400">
                    {result.missing?.counts?.only_in_a || 0}
                  </span>
                </h2>
                {result.missing?.only_in_a?.length ? (
                  <ul className="space-y-1.5">
                    {result.missing.only_in_a.slice(0, 6).map((text, index) => (
                      <li
                        key={index}
                        className="rounded-lg bg-rose-50/70 px-2.5 py-2 text-[11px] leading-relaxed text-rose-800 dark:bg-rose-500/10 dark:text-rose-200"
                      >
                        {text.length > 220 ? `${text.slice(0, 220)}…` : text}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[11.5px] muted">Nothing is unique to A.</p>
                )}
              </div>

              <div className="card p-4">
                <h2 className="mb-2 flex items-center gap-2 text-[13.5px] font-bold text-ink-900 dark:text-white">
                  <PlusCircle className="h-4 w-4 text-emerald-500" />
                  Only in B
                  <span className="ml-auto text-[10.5px] font-semibold text-slate-400">
                    {result.missing?.counts?.only_in_b || 0}
                  </span>
                </h2>
                {result.missing?.only_in_b?.length ? (
                  <ul className="space-y-1.5">
                    {result.missing.only_in_b.slice(0, 6).map((text, index) => (
                      <li
                        key={index}
                        className="rounded-lg bg-emerald-50/70 px-2.5 py-2 text-[11px] leading-relaxed text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200"
                      >
                        {text.length > 220 ? `${text.slice(0, 220)}…` : text}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[11.5px] muted">Nothing is unique to B.</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <Button variant="secondary" icon={RefreshCw} onClick={reset}>
                  Compare another pair
                </Button>
                <p className="text-center text-[10px] leading-relaxed muted">
                  Diff blocks are capped at 700 for readability. The summary covers the whole
                  document.
                </p>
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}
