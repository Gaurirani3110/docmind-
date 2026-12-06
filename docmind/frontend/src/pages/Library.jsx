import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  Filter,
  FolderOpen,
  GitCompareArrows,
  Grid2X2,
  List,
  Loader2,
  MessageSquareText,
  Pencil,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { api } from "../lib/api";
import { useToast } from "../context/ToastContext";
import {
  cn,
  formatBytes,
  formatDate,
  formatNumber,
  kindLabel,
  relativeTime,
  statusTone,
} from "../lib/utils";
import {
  Badge,
  Button,
  EmptyState,
  IconButton,
  Modal,
  PageHeader,
  Segmented,
  Tabs,
} from "../components/ui";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { DocumentIcon } from "../components/DocumentIcon";
import { UploadDialog } from "../components/UploadDialog";

const CATEGORY_FALLBACK = [
  "General",
  "Research",
  "Policy",
  "Legal",
  "Finance",
  "Study",
  "Meeting notes",
  "Product",
];

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "processed", label: "Processed" },
  { value: "processing", label: "Processing" },
  { value: "failed", label: "Failed" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name", label: "Name A–Z" },
  { value: "size", label: "Largest file" },
  { value: "words", label: "Most words" },
];

function DocumentCard({ document, onOpen, onDownload, onDelete, view }) {
  const processed = document.status === "processed";
  if (view === "list") {
    return (
      <div className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3 transition hover:border-brand-300 hover:shadow-sm dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-brand-400/40">
        <DocumentIcon ext={document.ext} mime={document.mime} />
        <button type="button" onClick={() => onOpen(document)} className="min-w-0 flex-1 text-left">
          <p className="truncate text-[13px] font-semibold text-ink-900 dark:text-white">
            {document.title}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] muted">
            <span>{document.category}</span>
            <span>·</span>
            <span>{formatNumber(document.page_count)} pages</span>
            <span>·</span>
            <span>{formatBytes(document.size_bytes)}</span>
            <span>·</span>
            <span>{relativeTime(document.created_at)}</span>
          </p>
        </button>
        <Badge tone={statusTone(document.status)} dot className="hidden sm:inline-flex">
          {document.status}
        </Badge>
        <div className="flex items-center gap-1">
          <IconButton
            label="Create SmartPage"
            onClick={() => onOpen(document, "smartpage")}
            className="hidden sm:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton label="Download original" onClick={() => onDownload(document)}>
            <Download className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton
            label="Delete document"
            onClick={() => onDelete(document)}
            className="text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:hover:border-rose-400/30 dark:hover:bg-rose-500/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </IconButton>
        </div>
      </div>
    );
  }

  return (
    <article className="card card-hover group flex flex-col p-4">
      <div className="flex items-start justify-between gap-2">
        <DocumentIcon ext={document.ext} mime={document.mime} size="lg" />
        <Badge tone={statusTone(document.status)} dot>
          {document.status}
        </Badge>
      </div>
      <button type="button" onClick={() => onOpen(document)} className="mt-3 text-left">
        <h3 className="line-clamp-2 text-[13.5px] font-bold leading-snug text-ink-900 transition group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-300">
          {document.title}
        </h3>
        <p className="mt-1 truncate text-[11px] muted">{document.original_filename}</p>
      </button>
      <div className="mt-3 flex flex-wrap gap-1">
        <span className="chip">{document.category}</span>
        {document.tags?.slice(0, 2).map((tag) => (
          <span key={tag} className="chip">
            {tag}
          </span>
        ))}
        {document.tags?.length > 2 ? (
          <span className="chip">+{document.tags.length - 2}</span>
        ) : null}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-1 rounded-lg bg-slate-50 px-2 py-1.5 text-center dark:bg-white/[0.04]">
        <div>
          <p className="text-[11px] font-bold text-ink-800 dark:text-slate-100">
            {formatNumber(document.page_count)}
          </p>
          <p className="text-[9px] muted">pages</p>
        </div>
        <div className="border-x border-slate-200 dark:border-white/10">
          <p className="text-[11px] font-bold text-ink-800 dark:text-slate-100">
            {formatNumber(document.word_count)}
          </p>
          <p className="text-[9px] muted">words</p>
        </div>
        <div>
          <p className="text-[11px] font-bold text-ink-800 dark:text-slate-100">
            {formatBytes(document.size_bytes)}
          </p>
          <p className="text-[9px] muted">size</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-white/[0.06]">
        <span className="text-[10px] muted">{relativeTime(document.created_at)}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!processed}
            onClick={() => onOpen(document, "smartpage")}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10.5px] font-semibold text-brand-600 transition hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-brand-300 dark:hover:bg-brand-500/10"
          >
            <Sparkles className="h-3 w-3" />
            SmartPage
          </button>
          <IconButton label="Download original" onClick={() => onDownload(document)} className="h-7 w-7">
            <Download className="h-3 w-3" />
          </IconButton>
          <IconButton
            label="Delete document"
            onClick={() => onDelete(document)}
            className="h-7 w-7 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:hover:border-rose-400/30 dark:hover:bg-rose-500/10"
          >
            <Trash2 className="h-3 w-3" />
          </IconButton>
        </div>
      </div>
    </article>
  );
}

export default function Library() {
  const toast = useToast();
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [outputs, setOutputs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [outputsLoading, setOutputsLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [view, setView] = useState("grid");
  const [tab, setTab] = useState("documents");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: "", category: "", tags: "" });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [reprocessing, setReprocessing] = useState(false);
  const [outputFilter, setOutputFilter] = useState("");
  const [outputDelete, setOutputDelete] = useState(null);

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.documents({ limit: 500 });
      setDocuments(data.items || []);
    } catch (err) {
      toast.error(err.message || "Could not load the library.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadOutputs = useCallback(async () => {
    setOutputsLoading(true);
    try {
      const data = await api.outputs({ limit: 100 });
      setOutputs(data.items || []);
    } catch {
      setOutputs([]);
    } finally {
      setOutputsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocuments();
    loadOutputs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categories = useMemo(() => {
    const set = new Set([...CATEGORY_FALLBACK, ...documents.map((doc) => doc.category)]);
    return Array.from(set).filter(Boolean).sort();
  }, [documents]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    let list = documents.filter((document) => {
      if (category && document.category !== category) return false;
      if (status && document.status !== status) return false;
      if (!needle) return true;
      return [
        document.title,
        document.original_filename,
        document.category,
        ...(document.tags || []),
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(needle));
    });
    list = [...list].sort((a, b) => {
      switch (sort) {
        case "oldest":
          return new Date(a.created_at) - new Date(b.created_at);
        case "name":
          return a.title.localeCompare(b.title);
        case "size":
          return b.size_bytes - a.size_bytes;
        case "words":
          return b.word_count - a.word_count;
        default:
          return new Date(b.created_at) - new Date(a.created_at);
      }
    });
    return list;
  }, [documents, query, category, status, sort]);

  const filteredOutputs = useMemo(
    () => outputs.filter((output) => !outputFilter || output.kind === outputFilter),
    [outputs, outputFilter],
  );

  const stats = useMemo(
    () => ({
      total: documents.length,
      processed: documents.filter((document) => document.status === "processed").length,
      words: documents.reduce((sum, document) => sum + (document.word_count || 0), 0),
      pages: documents.reduce((sum, document) => sum + (document.page_count || 0), 0),
    }),
    [documents],
  );

  async function openDetail(document, action) {
    if (action === "smartpage") {
      navigate(`/smartpage?doc=${document.id}`);
      return;
    }
    setDetail(document);
    setEditing(false);
    setEditForm({
      title: document.title,
      category: document.category,
      tags: (document.tags || []).join(", "),
    });
    setDetailLoading(true);
    try {
      const full = await api.document(document.id);
      setDetail(full);
    } catch (err) {
      toast.error(err.message || "Could not load the document.");
    } finally {
      setDetailLoading(false);
    }
  }

  async function saveDetails() {
    if (!detail) return;
    setSaving(true);
    try {
      const updated = await api.updateDocument(detail.id, {
        title: editForm.title.trim(),
        category: editForm.category.trim() || "General",
        tags: editForm.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      });
      setDocuments((current) =>
        current.map((document) => (document.id === updated.id ? { ...document, ...updated } : document)),
      );
      setDetail((current) => ({ ...current, ...updated }));
      setEditing(false);
      toast.success("Document details updated.");
    } catch (err) {
      toast.error(err.message || "Could not update the document.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteDocument(deleteTarget.id);
      setDocuments((current) => current.filter((document) => document.id !== deleteTarget.id));
      if (detail?.id === deleteTarget.id) setDetail(null);
      setDeleteTarget(null);
      toast.success("Document deleted.");
      loadOutputs();
    } catch (err) {
      toast.error(err.message || "Could not delete the document.");
    } finally {
      setDeleting(false);
    }
  }

  async function reprocess() {
    if (!detail) return;
    setReprocessing(true);
    try {
      const updated = await api.reprocessDocument(detail.id);
      setDetail((current) => ({ ...current, ...updated }));
      setDocuments((current) =>
        current.map((document) => (document.id === updated.id ? { ...document, ...updated } : document)),
      );
      if (updated.status === "processed") toast.success("Document reprocessed and indexed.");
      else toast.error(updated.error || "Processing failed.");
    } catch (err) {
      toast.error(err.message || "Could not reprocess the document.");
    } finally {
      setReprocessing(false);
    }
  }

  async function download(document) {
    try {
      await api.downloadDocument(document.id, document.original_filename);
    } catch (err) {
      toast.error(err.message || "Download failed.");
    }
  }

  async function downloadOutput(output) {
    try {
      await api.downloadOutput(output.id, output.filename);
    } catch (err) {
      toast.error(err.message || "Download failed.");
    }
  }

  async function removeOutput() {
    if (!outputDelete) return;
    try {
      await api.deleteOutput(outputDelete.id);
      setOutputs((current) => current.filter((output) => output.id !== outputDelete.id));
      setOutputDelete(null);
      toast.success("Generated file deleted.");
    } catch (err) {
      toast.error(err.message || "Could not delete the file.");
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Workspace library"
        title="Your documents"
        subtitle="Everything you have uploaded, indexed and generated — organised in one place."
        actions={
          <>
            <Button
              variant="secondary"
              icon={RefreshCw}
              onClick={() => {
                loadDocuments();
                loadOutputs();
              }}
              loading={loading}
            >
              Refresh
            </Button>
            <Button icon={UploadCloud} onClick={() => setUploadOpen(true)}>
              Upload document
            </Button>
          </>
        }
      />

      <div className="mb-5 grid gap-2.5 sm:grid-cols-3">
        {[
          { label: "Documents", value: formatNumber(stats.total), hint: `${stats.processed} processed` },
          { label: "Pages", value: formatNumber(stats.pages), hint: "Indexed for retrieval" },
          { label: "Words", value: formatNumber(stats.words), hint: "Extracted text" },
        ].map((item) => (
          <div key={item.label} className="card flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider muted">{item.label}</p>
              <p className="text-lg font-bold text-ink-900 dark:text-white">{item.value}</p>
            </div>
            <span className="text-[10.5px] muted">{item.hint}</span>
          </div>
        ))}
      </div>

      <Tabs
        tabs={[
          { value: "documents", label: "Documents", count: documents.length },
          { value: "outputs", label: "Generated files", count: outputs.length },
        ]}
        value={tab}
        onChange={setTab}
        className="mb-4"
      />

      {tab === "documents" ? (
        <>
          <div className="card mb-4 p-3">
            <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by title, file name, category or tag…"
                  className="field pl-9"
                  aria-label="Search documents"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="field field-sm"
                  aria-label="Filter by category"
                >
                  <option value="">All categories</option>
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  className="field field-sm"
                  aria-label="Filter by status"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  className="field field-sm"
                  aria-label="Sort documents"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <Segmented
                  options={[
                    { value: "grid", label: <Grid2X2 className="h-3.5 w-3.5" /> },
                    { value: "list", label: <List className="h-3.5 w-3.5" /> },
                  ]}
                  value={view}
                  onChange={setView}
                  className="justify-center"
                />
              </div>
            </div>
            {(query || category || status) && (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] muted">
                <Filter className="h-3 w-3" />
                Showing {filtered.length} of {documents.length}
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategory("");
                    setStatus("");
                  }}
                  className="font-semibold text-brand-600 hover:underline dark:text-brand-300"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div className={view === "grid" ? "grid gap-3 sm:grid-cols-2 xl:grid-cols-3" : "space-y-2"}>
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <div
                  key={index}
                  className={cn("skeleton", view === "grid" ? "h-60 rounded-2xl" : "h-16 rounded-xl")}
                />
              ))}
            </div>
          ) : filtered.length ? (
            view === "grid" ? (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((document) => (
                  <DocumentCard
                    key={document.id}
                    document={document}
                    view={view}
                    onOpen={openDetail}
                    onDownload={download}
                    onDelete={setDeleteTarget}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {filtered.map((document) => (
                  <DocumentCard
                    key={document.id}
                    document={document}
                    view={view}
                    onOpen={openDetail}
                    onDownload={download}
                    onDelete={setDeleteTarget}
                  />
                ))}
              </div>
            )
          ) : (
            <EmptyState
              icon={FolderOpen}
              title={documents.length ? "No documents match these filters" : "Your library is empty"}
              description={
                documents.length
                  ? "Try a different search or clear the filters."
                  : "Upload a Word file, PDF, Markdown or text document to get started."
              }
              action={
                documents.length ? (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setQuery("");
                      setCategory("");
                      setStatus("");
                    }}
                  >
                    Clear filters
                  </Button>
                ) : (
                  <Button icon={UploadCloud} onClick={() => setUploadOpen(true)}>
                    Upload your first document
                  </Button>
                )
              }
            />
          )}
        </>
      ) : (
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[12px] muted">
              SmartPages, study material and conversion results are saved here.
            </p>
            <select
              value={outputFilter}
              onChange={(event) => setOutputFilter(event.target.value)}
              className="field field-sm w-auto"
              aria-label="Filter generated files"
            >
              <option value="">All file types</option>
              <option value="smartpage">SmartPage</option>
              <option value="study">Study material</option>
              <option value="convert">Conversions</option>
            </select>
          </div>

          {outputsLoading ? (
            <div className="space-y-2">
              {[0, 1, 2].map((index) => (
                <div key={index} className="skeleton h-16 rounded-xl" />
              ))}
            </div>
          ) : filteredOutputs.length ? (
            <div className="space-y-2">
              {filteredOutputs.map((output) => (
                <div
                  key={output.id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3 dark:border-white/10 dark:bg-white/[0.03] sm:flex-nowrap"
                >
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-[9px] font-extrabold uppercase",
                      output.format === "pdf"
                        ? "border-rose-100 bg-rose-50 text-rose-600 dark:border-rose-400/20 dark:bg-rose-500/15 dark:text-rose-300"
                        : output.format === "docx"
                          ? "border-sky-100 bg-sky-50 text-sky-600 dark:border-sky-400/20 dark:bg-sky-500/15 dark:text-sky-300"
                          : "border-slate-200 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/10 dark:text-slate-300",
                    )}
                  >
                    {output.format}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold text-ink-900 dark:text-white">
                      {output.filename}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10.5px] muted">
                      <span>{kindLabel(output.kind)}</span>
                      <span>·</span>
                      <span>{formatDate(output.created_at, { time: true })}</span>
                      {output.meta?.page_count ? (
                        <>
                          <span>·</span>
                          <span>{output.meta.page_count} page(s)</span>
                        </>
                      ) : null}
                      {output.meta?.mode ? (
                        <>
                          <span>·</span>
                          <span className="capitalize">{output.meta.mode}</span>
                        </>
                      ) : null}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button size="sm" variant="secondary" icon={Download} onClick={() => downloadOutput(output)}>
                      Download
                    </Button>
                    <IconButton
                      label="Delete generated file"
                      onClick={() => setOutputDelete(output)}
                      className="hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:hover:border-rose-400/30 dark:hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </IconButton>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Sparkles}
              title="No generated files yet"
              description="Create a SmartPage, generate study material or convert a document and it will appear here."
              action={
                <Button icon={Sparkles} onClick={() => navigate("/smartpage")}>
                  Create a SmartPage
                </Button>
              }
            />
          )}
        </div>
      )}

      <UploadDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={(document) => {
          setDocuments((current) => [document, ...current.filter((item) => item.id !== document.id)]);
          loadOutputs();
        }}
      />

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.title || "Document"}
        description={detail ? `${detail.original_filename} · ${formatBytes(detail.size_bytes)}` : ""}
        size="lg"
        footer={
          detail ? (
            <>
              <Button
                variant="danger"
                icon={Trash2}
                onClick={() => setDeleteTarget(detail)}
                className="mr-auto"
              >
                Delete
              </Button>
              <Button variant="secondary" icon={Download} onClick={() => download(detail)}>
                Original file
              </Button>
              <Button
                icon={Sparkles}
                disabled={detail.status !== "processed"}
                onClick={() => navigate(`/smartpage?doc=${detail.id}`)}
              >
                Create SmartPage
              </Button>
            </>
          ) : null
        }
      >
        {detail ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={statusTone(detail.status)} dot>
                {detail.status}
              </Badge>
              <span className="chip">{detail.category}</span>
              <span className="chip">{detail.ext?.replace(".", "").toUpperCase()}</span>
              {detail.chunk_count ? <span className="chip">{detail.chunk_count} indexed chunks</span> : null}
              {detail.tags?.map((tag) => (
                <span key={tag} className="chip">
                  {tag}
                </span>
              ))}
            </div>

            {detail.status === "failed" && detail.error ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12px] text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300">
                {detail.error}
              </div>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-4">
              {[
                { label: "Pages", value: formatNumber(detail.page_count) },
                { label: "Words", value: formatNumber(detail.word_count) },
                { label: "Size", value: formatBytes(detail.size_bytes) },
                { label: "Uploaded", value: formatDate(detail.created_at) },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-white/[0.04]">
                  <p className="text-[9.5px] font-semibold uppercase tracking-wider muted">{item.label}</p>
                  <p className="mt-0.5 text-[13px] font-bold text-ink-900 dark:text-white">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                icon={MessageSquareText}
                disabled={detail.status !== "processed"}
                onClick={() => navigate(`/chat?doc=${detail.id}`)}
              >
                Chat
              </Button>
              <Button
                size="sm"
                variant="secondary"
                icon={BookOpen}
                disabled={detail.status !== "processed"}
                onClick={() => navigate(`/study?docs=${detail.id}`)}
              >
                Study
              </Button>
              <Button
                size="sm"
                variant="secondary"
                icon={GitCompareArrows}
                disabled={detail.status !== "processed"}
                onClick={() => navigate(`/compare?b=${detail.id}`)}
              >
                Compare
              </Button>
              <Button
                size="sm"
                variant="secondary"
                icon={RefreshCw}
                loading={reprocessing}
                onClick={reprocess}
              >
                Reprocess
              </Button>
              <Button size="sm" variant="ghost" icon={Pencil} onClick={() => setEditing((value) => !value)}>
                {editing ? "Cancel edit" : "Edit details"}
              </Button>
            </div>

            {editing ? (
              <div className="space-y-3 rounded-xl border border-slate-200 p-3.5 dark:border-white/10">
                <div>
                  <label className="label" htmlFor="detail-title">
                    Title
                  </label>
                  <input
                    id="detail-title"
                    value={editForm.title}
                    onChange={(event) => setEditForm((current) => ({ ...current, title: event.target.value }))}
                    className="field"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="detail-category">
                      Category
                    </label>
                    <input
                      id="detail-category"
                      value={editForm.category}
                      onChange={(event) =>
                        setEditForm((current) => ({ ...current, category: event.target.value }))
                      }
                      className="field"
                      list="detail-categories"
                    />
                    <datalist id="detail-categories">
                      {categories.map((item) => (
                        <option key={item} value={item} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="label" htmlFor="detail-tags">
                      Tags
                    </label>
                    <input
                      id="detail-tags"
                      value={editForm.tags}
                      onChange={(event) => setEditForm((current) => ({ ...current, tags: event.target.value }))}
                      className="field"
                      placeholder="comma, separated"
                    />
                  </div>
                </div>
                <Button size="sm" onClick={saveDetails} loading={saving}>
                  Save changes
                </Button>
              </div>
            ) : null}

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider muted">Extracted text preview</p>
                {detailLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-500" /> : null}
              </div>
              <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-[12px] leading-relaxed text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                {detail.text_preview ? (
                  <p className="whitespace-pre-wrap">{detail.text_preview}</p>
                ) : (
                  <p className="italic muted">No extracted text preview is available.</p>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        busy={deleting}
        title="Delete this document?"
        description={
          deleteTarget
            ? `“${deleteTarget.title}” and its generated SmartPages will be permanently removed. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete document"
      />

      <ConfirmDialog
        open={Boolean(outputDelete)}
        onClose={() => setOutputDelete(null)}
        onConfirm={removeOutput}
        title="Delete this generated file?"
        description={
          outputDelete
            ? `“${outputDelete.filename}” will be permanently removed from your generated files.`
            : ""
        }
        confirmLabel="Delete file"
      />
    </div>
  );
}
