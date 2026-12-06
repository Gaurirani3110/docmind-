import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  Download,
  Edit3,
  FileText,
  Layers,
  Loader2,
  Palette,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Type,
  Wand2,
  X,
} from "lucide-react";
import { api } from "../lib/api";
import { useToast } from "../context/ToastContext";
import {
  ACCENT_OPTIONS,
  FONT_OPTIONS,
  SMART_MODE_META,
  cn,
  formatNumber,
} from "../lib/utils";
import {
  Badge,
  Button,
  EmptyState,
  IconButton,
  Modal,
  PageHeader,
  Segmented,
  Toggle,
} from "../components/ui";
import { DocumentPicker } from "../components/DocumentPicker";
import { DocumentIcon } from "../components/DocumentIcon";

const MODE_ICONS = { sparkles: Sparkles, layers: Layers, fileText: FileText };

const DEFAULT_OPTIONS = {
  mode: "summary",
  font_family: "Calibri",
  font_size: 10.5,
  margin_mm: 16,
  accent: "#4f46e5",
  include_source: true,
  include_title: true,
  allow_two_pages: false,
  language: "en",
  title_override: "",
};

const BLOCK_TYPES = [
  { value: "title", label: "Title" },
  { value: "subtitle", label: "Subtitle" },
  { value: "meta", label: "Meta line" },
  { value: "heading", label: "Heading" },
  { value: "subheading", label: "Subheading" },
  { value: "paragraph", label: "Paragraph" },
  { value: "bullet", label: "Bullet" },
  { value: "key", label: "Key insight" },
  { value: "quote", label: "Quote" },
  { value: "divider", label: "Divider" },
];

function InlineText({ text }) {
  const parts = String(text || "").split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((part, index) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={index}>{part.slice(2, -2)}</strong>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

function PreviewBlock({ block, accent, fontFamily, baseSize }) {
  const type = block.type || "paragraph";
  const text = block.text || "";
  if (type === "divider") {
    return <hr className="my-4 border-slate-200" />;
  }
  if (!text) return null;

  const common = { fontFamily, fontSize: `${baseSize}px`, lineHeight: 1.5 };
  const scaled = (factor) => `${(baseSize * factor).toFixed(1)}px`;

  switch (type) {
    case "title":
      return (
        <h1
          className="mb-3 border-b-2 pb-2 font-bold leading-tight text-ink-900"
          style={{ ...common, fontSize: scaled(1.8), borderColor: accent }}
        >
          <InlineText text={text} />
        </h1>
      );
    case "subtitle":
      return (
        <p className="mb-2 text-slate-500" style={{ ...common, fontSize: scaled(1.04) }}>
          <InlineText text={text} />
        </p>
      );
    case "meta":
      return (
        <p className="mb-3 italic text-slate-500" style={{ ...common, fontSize: scaled(0.82) }}>
          <InlineText text={text} />
        </p>
      );
    case "heading":
      return (
        <h2
          className="mb-1.5 mt-4 font-bold"
          style={{ ...common, fontSize: scaled(1.2), color: accent }}
        >
          <InlineText text={text} />
        </h2>
      );
    case "subheading":
      return (
        <h3 className="mb-1 mt-3 font-semibold text-ink-900" style={{ ...common, fontSize: scaled(1.06) }}>
          <InlineText text={text} />
        </h3>
      );
    case "bullet":
      return (
        <div className="mb-1 flex gap-2" style={common}>
          <span style={{ color: accent }}>•</span>
          <span className="flex-1 text-ink-800">
            <InlineText text={text} />
          </span>
        </div>
      );
    case "key":
      return (
        <div
          className="mb-2 rounded px-2.5 py-1.5 text-ink-800"
          style={{ ...common, backgroundColor: `${accent}12`, borderLeft: `3px solid ${accent}` }}
        >
          <InlineText text={text} />
        </div>
      );
    case "quote":
      return (
        <blockquote
          className="mb-2 border-l-2 pl-3 italic text-slate-500"
          style={{ ...common, borderColor: "#cbd5e1" }}
        >
          <InlineText text={text} />
        </blockquote>
      );
    default:
      return (
        <p className="mb-2 whitespace-pre-line text-ink-800" style={common}>
          <InlineText text={text} />
        </p>
      );
  }
}

function PagePreview({ result, options }) {
  const blocks = result?.blocks || [];
  const fontFamily = options.font_family || "Calibri";
  const fontPt = result?.font_size_used || options.font_size || 10.5;
  const baseSize = Math.max(10, fontPt * 1.333);
  const accent = options.accent || "#4f46e5";
  const padding = Math.max(28, (options.margin_mm || 16) * 3.1);

  return (
    <div className="a4-page" style={{ padding, fontFamily }}>
      {blocks.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center text-center text-slate-400">
          <FileText className="mb-2 h-8 w-8" />
          <p className="text-sm">Your SmartPage preview will appear here.</p>
        </div>
      ) : (
        blocks.map((block, index) => (
          <PreviewBlock
            key={`${index}-${block.type}`}
            block={block}
            accent={accent}
            fontFamily={fontFamily}
            baseSize={baseSize}
          />
        ))
      )}
      {blocks.length ? (
        <div
          className="mt-6 flex items-center justify-between border-t border-slate-200 pt-2 text-slate-400"
          style={{ fontFamily, fontSize: `${Math.max(8, baseSize * 0.7)}px` }}
        >
          <span>DocMind{result?.document?.title ? ` · ${result.document.title}` : ""}</span>
          <span>Page 1 of {result?.page_count || 1}</span>
        </div>
      ) : null}
    </div>
  );
}

function ModeCard({ mode, active, onClick }) {
  const meta = SMART_MODE_META[mode];
  const Icon = MODE_ICONS[meta.icon] || Sparkles;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative flex h-full flex-col rounded-2xl border p-4 text-left transition",
        active
          ? "border-brand-400 bg-brand-50/70 ring-2 ring-brand-500/10 dark:border-brand-400/60 dark:bg-brand-500/10"
          : "border-slate-200 bg-white hover:border-brand-300 hover:bg-brand-50/30 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-brand-400/40 dark:hover:bg-white/[0.05]",
      )}
      aria-pressed={active}
    >
      <div className="flex items-start justify-between">
        <span
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-xl",
            active
              ? "bg-gradient-to-br from-brand-500 to-violet-600 text-white"
              : "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300",
          )}
        >
          <Icon className="h-4 w-4" />
        </span>
        {active ? <CheckCircle2 className="h-4 w-4 text-brand-600 dark:text-brand-300" /> : null}
      </div>
      <p className="mt-3 text-[13px] font-bold text-ink-900 dark:text-white">{meta.title}</p>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">
        {meta.tagline}
      </p>
      <p className="mt-1.5 text-[11.5px] leading-relaxed muted">{meta.description}</p>
    </button>
  );
}

function OptionsEditor({ options, setOptions, compact = false }) {
  return (
    <div className={cn("space-y-4", compact && "space-y-3")}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="sp-font">
            Font family
          </label>
          <select
            id="sp-font"
            value={options.font_family}
            onChange={(event) => setOptions({ ...options, font_family: event.target.value })}
            className="field"
          >
            {FONT_OPTIONS.map((font) => (
              <option key={font} value={font}>
                {font}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="sp-language">
            Language
          </label>
          <select
            id="sp-language"
            value={options.language}
            onChange={(event) => setOptions({ ...options, language: event.target.value })}
            className="field"
          >
            <option value="en">English</option>
            <option value="hi">Hindi (हिंदी)</option>
          </select>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between">
            <label className="label" htmlFor="sp-size">
              Base font size
            </label>
            <span className="mb-1.5 text-[11px] font-semibold text-brand-600 dark:text-brand-300">
              {options.font_size.toFixed(1)} pt
            </span>
          </div>
          <input
            id="sp-size"
            type="range"
            min="7"
            max="14"
            step="0.5"
            value={options.font_size}
            onChange={(event) =>
              setOptions({ ...options, font_size: Number(event.target.value) })
            }
            className="w-full accent-brand-600"
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="label" htmlFor="sp-margin">
              Page margin
            </label>
            <span className="mb-1.5 text-[11px] font-semibold text-brand-600 dark:text-brand-300">
              {options.margin_mm} mm
            </span>
          </div>
          <input
            id="sp-margin"
            type="range"
            min="10"
            max="30"
            step="1"
            value={options.margin_mm}
            onChange={(event) =>
              setOptions({ ...options, margin_mm: Number(event.target.value) })
            }
            className="w-full accent-brand-600"
          />
        </div>
      </div>

      <div>
        <span className="label">Accent colour</span>
        <div className="flex flex-wrap items-center gap-2">
          {ACCENT_OPTIONS.map((color) => (
            <button
              key={color.value}
              type="button"
              onClick={() => setOptions({ ...options, accent: color.value })}
              className={cn(
                "h-7 w-7 rounded-full border-2 transition",
                options.accent.toLowerCase() === color.value.toLowerCase()
                  ? "border-ink-900 ring-2 ring-brand-500/20 dark:border-white"
                  : "border-white dark:border-transparent",
              )}
              style={{ backgroundColor: color.value }}
              title={color.name}
              aria-label={`Use ${color.name} accent`}
            >
              <span className="sr-only">{color.name}</span>
            </button>
          ))}
          <label className="ml-1 flex cursor-pointer items-center gap-1.5 text-[11px] font-medium muted">
            <input
              type="color"
              value={options.accent}
              onChange={(event) => setOptions({ ...options, accent: event.target.value })}
              className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
              aria-label="Custom accent colour"
            />
            Custom
          </label>
        </div>
      </div>

      <div>
        <label className="label" htmlFor="sp-title">
          Title override <span className="font-normal normal-case tracking-normal">(optional)</span>
        </label>
        <input
          id="sp-title"
          value={options.title_override || ""}
          onChange={(event) => setOptions({ ...options, title_override: event.target.value })}
          placeholder="Leave blank to use the document title"
          className="field"
          maxLength={200}
        />
      </div>

      <div className="space-y-3 border-t border-slate-100 pt-3 dark:border-white/[0.06]">
        <Toggle
          checked={options.include_title}
          onChange={(value) => setOptions({ ...options, include_title: value })}
          label="Include document title"
          description="Add a title block at the top of the page."
        />
        <Toggle
          checked={options.include_source}
          onChange={(value) => setOptions({ ...options, include_source: value })}
          label="Include source footer"
          description="Show the original file name in the page footer."
        />
        <Toggle
          checked={options.allow_two_pages}
          onChange={(value) => setOptions({ ...options, allow_two_pages: value })}
          label="Allow a two-page layout"
          description="When the content is too dense for one page, use a clean second page instead of shrinking text further."
        />
      </div>
    </div>
  );
}

function ContentEditor({ open, onClose, blocks, setBlocks, onApply, applying }) {
  function update(index, patch) {
    setBlocks((current) => current.map((block, i) => (i === index ? { ...block, ...patch } : block)));
  }
  function remove(index) {
    setBlocks((current) => current.filter((_, i) => i !== index));
  }
  function move(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    setBlocks((current) => {
      const copy = [...current];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  }
  function add(type = "paragraph") {
    setBlocks((current) => [
      ...current,
      {
        type,
        text: type === "divider" ? "" : "New content — type here.",
        level: 1,
      },
    ]);
  }

  return (
    <Modal
      open={open}
      onClose={applying ? undefined : onClose}
      title="Edit page content"
      description="Change the text and structure, then regenerate the Word and PDF files."
      size="xl"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={applying}>
            Cancel
          </Button>
          <Button icon={RotateCcw} onClick={onApply} loading={applying}>
            Apply & download
          </Button>
        </>
      }
    >
      <div className="space-y-2.5">
        {blocks.map((block, index) => (
          <div
            key={index}
            className="rounded-xl border border-slate-200 bg-white p-2.5 dark:border-white/10 dark:bg-white/[0.03]"
          >
            <div className="mb-2 flex items-center gap-2">
              <select
                value={block.type || "paragraph"}
                onChange={(event) => update(index, { type: event.target.value })}
                className="field field-sm w-auto min-w-[130px] font-medium"
                aria-label={`Block ${index + 1} type`}
              >
                {BLOCK_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                #{index + 1}
              </span>
              <div className="ml-auto flex items-center gap-0.5">
                <IconButton
                  label="Move block up"
                  onClick={() => move(index, -1)}
                  className="h-7 w-7"
                  disabled={index === 0}
                >
                  <ArrowUp className="h-3 w-3" />
                </IconButton>
                <IconButton
                  label="Move block down"
                  onClick={() => move(index, 1)}
                  className="h-7 w-7"
                  disabled={index === blocks.length - 1}
                >
                  <ArrowDown className="h-3 w-3" />
                </IconButton>
                <IconButton
                  label="Delete block"
                  onClick={() => remove(index)}
                  className="h-7 w-7 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:hover:border-rose-400/30 dark:hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3 w-3" />
                </IconButton>
              </div>
            </div>
            {block.type === "divider" ? (
              <div className="py-2">
                <div className="h-px bg-slate-200 dark:bg-white/15" />
              </div>
            ) : (
              <textarea
                value={block.text || ""}
                onChange={(event) => update(index, { text: event.target.value })}
                rows={Math.min(7, Math.max(2, Math.ceil((block.text || "").length / 95)))}
                className="field field-sm resize-y"
                placeholder="Block text… For bold, wrap words in **double asterisks**."
              />
            )}
          </div>
        ))}

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-dashed border-slate-300 p-2.5 dark:border-white/15">
          <span className="mr-1 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
            Add block
          </span>
          {[
            { type: "heading", label: "Heading" },
            { type: "paragraph", label: "Paragraph" },
            { type: "bullet", label: "Bullet" },
            { type: "key", label: "Key insight" },
            { type: "divider", label: "Divider" },
          ].map((item) => (
            <Button key={item.type} size="sm" variant="secondary" onClick={() => add(item.type)} icon={Plus}>
              {item.label}
            </Button>
          ))}
        </div>
      </div>
    </Modal>
  );
}

export default function SmartPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [selected, setSelected] = useState([]);
  const [options, setOptions] = useState(DEFAULT_OPTIONS);
  const [result, setResult] = useState(null);
  const [editBlocks, setEditBlocks] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [applying, setApplying] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [showOptions, setShowOptions] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);
  const [error, setError] = useState("");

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
        const requested = searchParams.get("doc");
        if (requested && processed.some((document) => document.id === requested)) {
          setSelected([requested]);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Could not load your documents.");
          toast.error(err.message || "Could not load your documents.");
        }
      })
      .finally(() => {
        if (active) setLoadingDocs(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const document = useMemo(
    () => documents.find((item) => item.id === selected[0]) || null,
    [documents, selected],
  );

  function chooseDocument(ids) {
    setSelected(ids);
    if (ids[0]) {
      setSearchParams({ doc: ids[0] }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  }

  function setMode(mode) {
    setOptions((current) => ({ ...current, mode }));
  }

  async function generate(overrides = {}) {
    if (!document) {
      toast.error("Choose a processed document first.");
      return;
    }
    const payloadOptions = { ...options, ...overrides, mode: overrides.mode || options.mode };
    setGenerating(true);
    setError("");
    try {
      const data = await api.generateSmartPage({
        document_id: document.id,
        options: payloadOptions,
      });
      setResult(data);
      setEditBlocks(data.blocks || []);
      setOptions(payloadOptions);
      if (data.fit) {
        toast.success(
          `SmartPage created — ${data.word_count?.toLocaleString() || 0} words on ${data.page_count} page(s).`,
        );
      } else {
        toast.info(data.fit_message || "The content needed more than one page.");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.message || "SmartPage generation failed.");
      toast.error(err.message || "SmartPage generation failed.");
    } finally {
      setGenerating(false);
    }
  }

  async function applyEdits(overrides = {}) {
    if (!document || !editBlocks.length) {
      toast.error("There is no content to render.");
      return;
    }
    const payloadOptions = { ...options, ...overrides };
    setApplying(true);
    setError("");
    try {
      const data = await api.renderSmartPage({
        document_id: document.id,
        blocks: editBlocks.map((block) => ({
          type: block.type || "paragraph",
          text: block.text || "",
          level: block.level || 1,
        })),
        options: payloadOptions,
      });
      setResult(data);
      setOptions(payloadOptions);
      setEditorOpen(false);
      toast.success("Edited SmartPage rendered as Word and PDF.");
    } catch (err) {
      setError(err.message || "Could not render your edits.");
      toast.error(err.message || "Could not render your edits.");
    } finally {
      setApplying(false);
    }
  }

  async function download(output) {
    if (!output) return;
    setDownloadingId(output.id);
    try {
      await api.downloadOutput(output.id, output.filename);
    } catch (err) {
      toast.error(err.message || "Download failed.");
    } finally {
      setDownloadingId(null);
    }
  }

  function allowTwoPages() {
    const next = { ...options, allow_two_pages: true };
    setOptions(next);
    if (result?.engine === "edited") {
      applyEdits({ allow_two_pages: true });
    } else {
      generate({ allow_two_pages: true });
    }
  }

  function startOver() {
    setResult(null);
    setEditBlocks([]);
    setError("");
    setShowOptions(true);
  }

  const mode = options.mode;
  const engineLabel =
    result?.engine === "ai"
      ? "AI-assisted"
      : result?.engine === "edited"
        ? "Edited"
        : result?.engine === "layout"
          ? "Complete fit"
          : "Local engine";

  return (
    <div>
      <PageHeader
        eyebrow="SmartPage studio"
        title="One page. Everything that matters."
        subtitle="Choose a document, pick a mode and customise the layout. Every SmartPage is downloadable as PDF and editable Word."
        actions={
          result ? (
            <>
              <Button variant="secondary" icon={ArrowLeft} onClick={startOver}>
                Start over
              </Button>
              <Button
                icon={Edit3}
                variant="secondary"
                onClick={() => {
                  setEditBlocks(result.blocks || []);
                  setEditorOpen(true);
                }}
              >
                Edit content
              </Button>
            </>
          ) : null
        }
      />

      {error ? (
        <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}

      {!result ? (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-4">
            <section className="card p-5">
              <div className="mb-3 flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-[11px] font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
                  1
                </span>
                <div>
                  <h2 className="text-[14px] font-bold text-ink-900 dark:text-white">
                    Choose a document
                  </h2>
                  <p className="text-[11.5px] muted">Only processed documents can be used.</p>
                </div>
              </div>
              <DocumentPicker
                documents={documents}
                value={selected}
                onChange={chooseDocument}
                loading={loadingDocs}
                emptyTitle="No processed documents"
                emptyDescription="Upload a Word, PDF or text document first. It will appear here once processing finishes."
                emptyAction={
                  <Button icon={FileText} onClick={() => navigate("/library")}>
                    Go to library
                  </Button>
                }
              />
            </section>

            <section className="card p-5">
              <div className="mb-3 flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-[11px] font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
                  2
                </span>
                <div>
                  <h2 className="text-[14px] font-bold text-ink-900 dark:text-white">
                    Pick a SmartPage mode
                  </h2>
                  <p className="text-[11.5px] muted">Each mode uses a different content strategy.</p>
                </div>
              </div>
              <div className="grid gap-2.5 md:grid-cols-3">
                {Object.keys(SMART_MODE_META).map((item) => (
                  <ModeCard
                    key={item}
                    mode={item}
                    active={mode === item}
                    onClick={() => setMode(item)}
                  />
                ))}
              </div>
            </section>

            <section className="card overflow-hidden">
              <button
                type="button"
                onClick={() => setShowOptions((value) => !value)}
                className="flex w-full items-center justify-between px-5 py-4 text-left"
              >
                <span className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-[11px] font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
                    3
                  </span>
                  <span>
                    <span className="block text-[14px] font-bold text-ink-900 dark:text-white">
                      Customise the layout
                    </span>
                    <span className="block text-[11.5px] muted">
                      Font, size, margin, accent and page options.
                    </span>
                  </span>
                </span>
                <ChevronDown
                  className={cn("h-4 w-4 text-slate-400 transition", showOptions && "rotate-180")}
                />
              </button>
              {showOptions ? (
                <div className="border-t border-slate-100 px-5 py-4 dark:border-white/[0.06]">
                  <OptionsEditor options={options} setOptions={setOptions} />
                </div>
              ) : null}
            </section>
          </div>

          <aside className="space-y-4 xl:sticky xl:top-20 xl:self-start">
            <div className="card p-5">
              <div className="mb-3 flex items-center gap-2">
                <Wand2 className="h-4 w-4 text-brand-500" />
                <h2 className="text-[14px] font-bold text-ink-900 dark:text-white">Generate</h2>
              </div>
              {document ? (
                <div className="mb-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                  <DocumentIcon ext={document.ext} mime={document.mime} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-semibold text-ink-900 dark:text-white">
                      {document.title}
                    </p>
                    <p className="text-[10.5px] muted">
                      {formatNumber(document.page_count)} pages · {formatNumber(document.word_count)} words
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mb-4 rounded-xl bg-slate-50 px-3 py-3 text-[12px] muted dark:bg-white/[0.03]">
                  Select a document to continue.
                </p>
              )}

              <div className="space-y-2 rounded-xl bg-slate-50 px-3 py-3 text-[11.5px] dark:bg-white/[0.03]">
                <div className="flex items-center justify-between">
                  <span className="muted">Mode</span>
                  <span className="font-semibold text-ink-800 dark:text-slate-100">
                    {SMART_MODE_META[mode].title}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="muted">Page target</span>
                  <span className="font-semibold text-ink-800 dark:text-slate-100">
                    {options.allow_two_pages ? "Up to 2 pages" : "1 page"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="muted">Output</span>
                  <span className="font-semibold text-ink-800 dark:text-slate-100">
                    PDF + Word
                  </span>
                </div>
              </div>

              <Button
                className="mt-4 w-full"
                size="lg"
                icon={Sparkles}
                loading={generating}
                disabled={!document}
                onClick={() => generate()}
              >
                {generating ? "Building your page…" : "Generate SmartPage"}
              </Button>
              <p className="mt-2 text-center text-[10.5px] leading-relaxed muted">
                AI is used when configured; otherwise DocMind produces a faithful local
                extractive draft.
              </p>
            </div>

            <div className="rounded-2xl border border-brand-200/70 bg-brand-50/60 p-4 dark:border-brand-400/20 dark:bg-brand-500/10">
              <p className="flex items-center gap-1.5 text-[11.5px] font-bold text-brand-800 dark:text-brand-200">
                <Type className="h-3.5 w-3.5" />
                Real one-page fitting
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-brand-800/70 dark:text-brand-100/70">
                DocMind renders the PDF and counts actual pages. Text is reduced step by step
                to the smallest legible size before suggesting a second page.
              </p>
            </div>
          </aside>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-white/[0.04]">
              <Badge tone={result.fit ? "green" : "amber"} dot>
                {result.fit ? "Fits " + (options.allow_two_pages ? "layout" : "one page") : `${result.page_count} pages`}
              </Badge>
              <Badge tone="brand">{engineLabel}</Badge>
              <Badge tone="slate">{SMART_MODE_META[mode].title}</Badge>
              <span className="ml-auto text-[10.5px] muted">
                {result.font_size_used?.toFixed(1)} pt · {result.page_count} page(s) ·{" "}
                {formatNumber(result.word_count)} words
              </span>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-100/70 p-3 dark:border-white/10 dark:bg-white/[0.03] sm:p-5">
              <div className="mb-2 flex items-center justify-between px-1 text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <FileText className="h-3 w-3" />
                  A4 preview · {result.page_count} page(s)
                </span>
                <span>Final files match this layout</span>
              </div>
              <div className="max-h-[calc(100vh-190px)] overflow-y-auto rounded-xl">
                <PagePreview result={result} options={options} />
              </div>
            </div>
          </div>

          <aside className="space-y-3 xl:sticky xl:top-20 xl:self-start">
            {!result.fit ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-400/25 dark:bg-amber-500/10">
                <p className="text-[12px] font-bold text-amber-900 dark:text-amber-100">
                  This content needs more room
                </p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-amber-800/80 dark:text-amber-200/70">
                  {result.fit_message ||
                    "The text does not fit on one page at a legible size. A two-page layout keeps everything readable."}
                </p>
                {!options.allow_two_pages ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    className="mt-3 w-full"
                    icon={Layers}
                    onClick={allowTwoPages}
                    loading={generating}
                  >
                    Allow two pages & rebuild
                  </Button>
                ) : null}
              </div>
            ) : null}

            <div className="card p-4">
              <h2 className="mb-3 flex items-center gap-2 text-[13.5px] font-bold text-ink-900 dark:text-white">
                <Download className="h-4 w-4 text-brand-500" />
                Download
              </h2>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => download(result.outputs?.pdf)}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left transition hover:border-brand-300 hover:bg-brand-50/40 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-brand-400/40"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-50 text-[9px] font-extrabold text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                    PDF
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] font-semibold text-ink-900 dark:text-white">
                      PDF document
                    </span>
                    <span className="block text-[10px] muted">Fixed layout, ready to share</span>
                  </span>
                  {downloadingId === result.outputs?.pdf?.id ? (
                    <Loader2 className="h-4 w-4 animate-spin text-brand-500" />
                  ) : (
                    <Download className="h-4 w-4 text-slate-400" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => download(result.outputs?.docx)}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left transition hover:border-brand-300 hover:bg-brand-50/40 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-brand-400/40"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-[9px] font-extrabold text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">
                    DOC
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] font-semibold text-ink-900 dark:text-white">
                      Word document
                    </span>
                    <span className="block text-[10px] muted">Editable .docx file</span>
                  </span>
                  {downloadingId === result.outputs?.docx?.id ? (
                    <Loader2 className="h-4 w-4 animate-spin text-brand-500" />
                  ) : (
                    <Download className="h-4 w-4 text-slate-400" />
                  )}
                </button>
              </div>
              <Button
                variant="secondary"
                icon={Edit3}
                className="mt-3 w-full"
                onClick={() => {
                  setEditBlocks(result.blocks || []);
                  setEditorOpen(true);
                }}
              >
                Edit text & rebuild
              </Button>
            </div>

            <div className="card p-4">
              <h2 className="mb-3 flex items-center gap-2 text-[13.5px] font-bold text-ink-900 dark:text-white">
                <SlidersHorizontal className="h-4 w-4 text-brand-500" />
                Layout & fit
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="label" htmlFor="result-font">
                    Font
                  </label>
                  <select
                    id="result-font"
                    value={options.font_family}
                    onChange={(event) =>
                      setOptions((current) => ({ ...current, font_family: event.target.value }))
                    }
                    className="field field-sm"
                  >
                    {FONT_OPTIONS.map((font) => (
                      <option key={font} value={font}>
                        {font}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label className="label" htmlFor="result-size">
                      Font size
                    </label>
                    <span className="mb-1.5 text-[10.5px] font-semibold text-brand-600 dark:text-brand-300">
                      {options.font_size.toFixed(1)} pt
                    </span>
                  </div>
                  <input
                    id="result-size"
                    type="range"
                    min="7"
                    max="14"
                    step="0.5"
                    value={options.font_size}
                    onChange={(event) =>
                      setOptions((current) => ({
                        ...current,
                        font_size: Number(event.target.value),
                      }))
                    }
                    className="w-full accent-brand-600"
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-2 text-[11px] dark:bg-white/[0.04]">
                  <span className="muted">Two-page layout</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={options.allow_two_pages}
                    onClick={() =>
                      setOptions((current) => ({
                        ...current,
                        allow_two_pages: !current.allow_two_pages,
                      }))
                    }
                    className={cn(
                      "relative h-5 w-9 rounded-full transition",
                      options.allow_two_pages
                        ? "bg-brand-600"
                        : "bg-slate-300 dark:bg-slate-600",
                    )}
                    aria-label="Toggle two-page layout"
                  >
                    <span
                      className={cn(
                        "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all",
                        options.allow_two_pages ? "left-[18px]" : "left-0.5",
                      )}
                    />
                  </button>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={RotateCcw}
                  className="w-full"
                  loading={generating}
                  onClick={() => generate()}
                >
                  Apply layout & regenerate
                </Button>
              </div>
            </div>

            {result.notes?.length ? (
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-[11px] leading-relaxed text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                <p className="mb-1.5 font-bold uppercase tracking-wider text-slate-400">Notes</p>
                <ul className="list-disc space-y-1 pl-4">
                  {result.notes.map((note, index) => (
                    <li key={index}>{note}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-2">
              {[
                {
                  label: "Source words",
                  value: formatNumber(result.meta?.source_words),
                },
                {
                  label: "Compression",
                  value:
                    result.meta?.compression_percent !== undefined
                      ? `${result.meta.compression_percent}%`
                      : "—",
                },
                {
                  label: "Reading time",
                  value: `${result.meta?.reading_minutes || 1} min`,
                },
                {
                  label: "Font used",
                  value: `${result.font_size_used?.toFixed(1) || options.font_size} pt`,
                },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-white px-3 py-2 dark:bg-white/[0.04]">
                  <p className="text-[9.5px] font-semibold uppercase tracking-wider muted">
                    {item.label}
                  </p>
                  <p className="text-[12px] font-bold text-ink-900 dark:text-white">{item.value}</p>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      <ContentEditor
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        blocks={editBlocks}
        setBlocks={setEditBlocks}
        onApply={() => applyEdits()}
        applying={applying}
      />
    </div>
  );
}
