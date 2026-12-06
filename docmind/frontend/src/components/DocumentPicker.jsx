import { useMemo, useState } from "react";
import { Check, FileSearch, Search } from "lucide-react";
import { cn, formatNumber } from "../lib/utils";
import { DocumentIcon } from "./DocumentIcon";
import { Badge, EmptyState } from "./ui";

export function DocumentPicker({
  documents = [],
  value = [],
  onChange,
  multiple = false,
  max = 10,
  loading = false,
  emptyTitle = "No documents yet",
  emptyDescription = "Upload a document first, then come back to use it here.",
  emptyAction,
  searchable = true,
  className,
}) {
  const [query, setQuery] = useState("");
  const selected = new Set(value);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return documents;
    return documents.filter(
      (doc) =>
        doc.title?.toLowerCase().includes(needle) ||
        doc.original_filename?.toLowerCase().includes(needle) ||
        doc.category?.toLowerCase().includes(needle),
    );
  }, [documents, query]);

  function toggle(id) {
    if (!onChange) return;
    if (multiple) {
      if (selected.has(id)) {
        onChange(value.filter((item) => item !== id));
      } else if (value.length < max) {
        onChange([...value, id]);
      }
    } else {
      onChange(selected.has(id) ? [] : [id]);
    }
  }

  if (loading) {
    return (
      <div className={cn("space-y-2", className)}>
        {[0, 1, 2].map((index) => (
          <div key={index} className="skeleton h-16 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (!documents.length) {
    return (
      <EmptyState
        icon={FileSearch}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
        className={className}
      />
    );
  }

  return (
    <div className={className}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        {searchable ? (
          <div className="relative min-w-[180px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search documents…"
              className="field field-sm pl-9"
              aria-label="Search documents"
            />
          </div>
        ) : (
          <span />
        )}
        <span className="text-[11.5px] font-medium muted">
          {value.length} selected{multiple ? ` · up to ${max}` : ""}
        </span>
      </div>
      <div className="max-h-[330px] space-y-2 overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm muted">No documents match “{query}”.</p>
        ) : (
          filtered.map((doc) => {
            const active = selected.has(doc.id);
            const disabled = !active && multiple && value.length >= max;
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => toggle(doc.id)}
                disabled={disabled}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition",
                  active
                    ? "border-brand-400 bg-brand-50/80 ring-2 ring-brand-500/10 dark:border-brand-400/60 dark:bg-brand-500/10"
                    : "border-slate-200 bg-white hover:border-brand-300 hover:bg-brand-50/40 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-brand-400/40 dark:hover:bg-white/[0.06]",
                  disabled && "cursor-not-allowed opacity-45",
                )}
                aria-pressed={active}
              >
                <DocumentIcon ext={doc.ext} mime={doc.mime} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-ink-900 dark:text-white">
                    {doc.title}
                  </span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] muted">
                    <span>{formatNumber(doc.page_count)} page(s)</span>
                    <span>·</span>
                    <span>{formatNumber(doc.word_count)} words</span>
                    {doc.category ? (
                      <>
                        <span>·</span>
                        <span>{doc.category}</span>
                      </>
                    ) : null}
                  </span>
                </span>
                {doc.status && doc.status !== "processed" ? (
                  <Badge tone={doc.status === "failed" ? "rose" : "amber"}>
                    {doc.status}
                  </Badge>
                ) : null}
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition",
                    active
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-slate-300 bg-white dark:border-white/20 dark:bg-transparent",
                  )}
                >
                  {active ? <Check className="h-3 w-3" /> : null}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
