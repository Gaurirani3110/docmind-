import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Download,
  FileText,
  GalleryHorizontalEnd,
  GitBranch,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  ListChecks,
  Loader2,
  NotebookPen,
  PenLine,
  RotateCcw,
  Settings2,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import { api } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { useSystemStatus } from "../hooks/useSystemStatus";
import { STUDY_TOOLS, cn, formatDate, formatNumber } from "../lib/utils";
import { Badge, Button, EmptyState, PageHeader, Segmented, Toggle } from "../components/ui";
import { DocumentPicker } from "../components/DocumentPicker";
import { Markdown } from "../components/Markdown";

const TOOL_ICONS = {
  notebook: NotebookPen,
  listChecks: ListChecks,
  helpCircle: HelpCircle,
  penLine: PenLine,
  galleryHorizontal: GalleryHorizontalEnd,
  gitBranch: GitBranch,
  lightbulb: Lightbulb,
};

function ToolCard({ tool, active, onClick }) {
  const Icon = TOOL_ICONS[tool.icon] || Sparkles;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative flex items-start gap-3 rounded-xl border p-3 text-left transition",
        active
          ? "border-brand-400 bg-brand-50/70 ring-2 ring-brand-500/10 dark:border-brand-400/60 dark:bg-brand-500/10"
          : "border-slate-200 bg-white hover:border-brand-300 hover:bg-brand-50/30 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-brand-400/40 dark:hover:bg-white/[0.05]",
      )}
      aria-pressed={active}
    >
      <span
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
          active
            ? "bg-gradient-to-br from-brand-500 to-violet-600 text-white"
            : "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300",
        )}
      >
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="text-[12.5px] font-bold text-ink-900 dark:text-white">{tool.title}</span>
          {active ? <CheckCircle2 className="h-3 w-3 text-brand-600 dark:text-brand-300" /> : null}
        </span>
        <span className="mt-0.5 block text-[10.5px] leading-relaxed muted">{tool.description}</span>
      </span>
    </button>
  );
}

function McqQuiz({ questions }) {
  const [answers, setAnswers] = useState({});

  function choose(questionIndex, optionIndex) {
    setAnswers((current) => {
      if (current[questionIndex] !== undefined) return current;
      return { ...current, [questionIndex]: optionIndex };
    });
  }

  const answered = Object.keys(answers).length;
  const correct = questions.reduce(
    (total, question, index) =>
      answers[index] === question.answer_index ? total + 1 : total,
    0,
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-white/[0.04]">
        <span className="text-[11.5px] font-medium muted">
          {answered} of {questions.length} answered
        </span>
        {answered ? (
          <Badge tone={correct === questions.length ? "green" : "brand"}>
            Score {correct}/{questions.length}
          </Badge>
        ) : (
          <Badge tone="slate">Pick an answer to reveal</Badge>
        )}
      </div>
      {questions.map((question, questionIndex) => {
        const selected = answers[questionIndex];
        const revealed = selected !== undefined;
        return (
          <div
            key={questionIndex}
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.03]"
          >
            <p className="text-[13px] font-semibold leading-relaxed text-ink-900 dark:text-white">
              <span className="mr-1.5 text-brand-600 dark:text-brand-300">Q{questionIndex + 1}.</span>
              {question.question}
            </p>
            <div className="mt-3 space-y-1.5">
              {question.options.map((option, optionIndex) => {
                const isCorrect = optionIndex === question.answer_index;
                const isSelected = selected === optionIndex;
                return (
                  <button
                    key={optionIndex}
                    type="button"
                    onClick={() => choose(questionIndex, optionIndex)}
                    disabled={revealed}
                    className={cn(
                      "flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-[12.5px] transition",
                      !revealed &&
                        "border-slate-200 hover:border-brand-300 hover:bg-brand-50/40 dark:border-white/10 dark:hover:border-brand-400/40 dark:hover:bg-white/[0.06]",
                      revealed &&
                        isCorrect &&
                        "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-400/40 dark:bg-emerald-500/10 dark:text-emerald-200",
                      revealed &&
                        isSelected &&
                        !isCorrect &&
                        "border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-400/40 dark:bg-rose-500/10 dark:text-rose-200",
                      revealed &&
                        !isCorrect &&
                        !isSelected &&
                        "border-slate-200 opacity-60 dark:border-white/10",
                      revealed && "cursor-default",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[9px] font-bold",
                        revealed && isCorrect
                          ? "border-emerald-500 bg-emerald-500 text-white"
                          : revealed && isSelected
                            ? "border-rose-500 bg-rose-500 text-white"
                            : "border-slate-300 dark:border-white/25",
                      )}
                    >
                      {revealed && isCorrect ? (
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      ) : revealed && isSelected ? (
                        <X className="h-2.5 w-2.5" strokeWidth={3} />
                      ) : (
                        String.fromCharCode(65 + optionIndex)
                      )}
                    </span>
                    <span className="flex-1">{option}</span>
                  </button>
                );
              })}
            </div>
            {revealed ? (
              <div className="mt-2.5 rounded-lg bg-slate-50 px-3 py-2 text-[11.5px] leading-relaxed text-slate-600 dark:bg-white/[0.04] dark:text-slate-300">
                <span className="font-semibold text-emerald-600 dark:text-emerald-300">
                  Correct answer: {String.fromCharCode(65 + question.answer_index)}.
                </span>{" "}
                {question.explanation || "Review the source document for the reasoning."}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function QuestionList({ questions, long = false }) {
  const [open, setOpen] = useState({});
  return (
    <div className="space-y-2.5">
      {questions.map((question, index) => (
        <div
          key={index}
          className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-white/[0.03]"
        >
          <button
            type="button"
            onClick={() => setOpen((current) => ({ ...current, [index]: !current[index] }))}
            className="flex w-full items-start gap-2.5 text-left"
          >
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
              {index + 1}
            </span>
            <span className="flex-1 text-[13px] font-semibold leading-relaxed text-ink-900 dark:text-white">
              {question.question}
            </span>
            <ChevronRight
              className={cn(
                "mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition",
                open[index] && "rotate-90",
              )}
            />
          </button>
          {open[index] ? (
            <div className="mt-2.5 rounded-lg bg-slate-50 px-3 py-2.5 text-[12.5px] leading-relaxed text-slate-600 dark:bg-white/[0.04] dark:text-slate-300">
              {question.answer ? (
                <Markdown>{question.answer}</Markdown>
              ) : (
                <p className="italic muted">No model answer was generated.</p>
              )}
            </div>
          ) : null}
          {!open[index] && question.answer ? (
            <p className="mt-1.5 pl-7 text-[10.5px] muted">
              {long ? "Tap to reveal the model answer" : "Tap to reveal the answer"}
            </p>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function Flashcards({ cards }) {
  const [flipped, setFlipped] = useState({});
  const [known, setKnown] = useState({});
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-[11.5px] muted">
        <span>Click a card to flip it.</span>
        <span>
          {Object.values(known).filter(Boolean).length} / {cards.length} marked known
        </span>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {cards.map((card, index) => (
          <div key={index} className="relative">
            <button
              type="button"
              onClick={() => setFlipped((current) => ({ ...current, [index]: !current[index] }))}
              className={cn(
                "flex min-h-[132px] w-full flex-col items-center justify-center rounded-xl border p-4 text-center transition",
                flipped[index]
                  ? "border-brand-300 bg-brand-50/70 dark:border-brand-400/40 dark:bg-brand-500/10"
                  : "border-slate-200 bg-white hover:border-brand-300 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-brand-400/40",
              )}
            >
              <span className="mb-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                {flipped[index] ? "Back" : `Card ${index + 1}`}
              </span>
              <span
                className={cn(
                  "text-[13px] leading-relaxed",
                  flipped[index]
                    ? "text-ink-800 dark:text-slate-100"
                    : "font-semibold text-ink-900 dark:text-white",
                )}
              >
                {flipped[index] ? card.back : card.front}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setKnown((current) => ({ ...current, [index]: !current[index] }))}
              className={cn(
                "absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full border transition",
                known[index]
                  ? "border-emerald-500 bg-emerald-500 text-white"
                  : "border-slate-200 bg-white text-slate-300 hover:text-emerald-500 dark:border-white/15 dark:bg-white/10",
              )}
              aria-label={known[index] ? "Mark as not known" : "Mark as known"}
            >
              <Check className="h-3 w-3" strokeWidth={3} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function MindMap({ data }) {
  return (
    <div className="space-y-4">
      <div className="mx-auto max-w-md rounded-2xl bg-gradient-to-br from-brand-600 to-violet-600 px-5 py-3.5 text-center text-white shadow-glow">
        <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-brand-100">Central topic</p>
        <p className="mt-0.5 text-[15px] font-bold">{data.root}</p>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {data.branches.map((branch, index) => (
          <div
            key={index}
            className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-white/[0.03]"
          >
            <p className="flex items-center gap-2 text-[12.5px] font-bold text-brand-700 dark:text-brand-200">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-brand-50 text-[10px] dark:bg-brand-500/20">
                {index + 1}
              </span>
              {branch.title}
            </p>
            {branch.children?.length ? (
              <ul className="mt-2 space-y-1.5 border-l border-brand-200 pl-3 dark:border-brand-400/30">
                {branch.children.map((child, childIndex) => (
                  <li
                    key={childIndex}
                    className="relative pl-2.5 text-[11.5px] leading-relaxed text-slate-600 before:absolute before:-left-[13px] before:top-2 before:h-1 before:w-1 before:rounded-full before:bg-brand-400 dark:text-slate-300"
                  >
                    {child}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function StudyResult({ result, onReset, onDownload, downloading }) {
  const tool = result.tool;
  const payload = result.payload || {};
  const toolMeta = STUDY_TOOLS.find((item) => item.id === tool);

  return (
    <section className="card flex min-h-[520px] flex-col overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-4 py-3 dark:border-white/10">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 text-white">
          {(() => {
            const Icon = TOOL_ICONS[toolMeta?.icon] || Sparkles;
            return <Icon className="h-4 w-4" />;
          })()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13.5px] font-bold text-ink-900 dark:text-white">
            {result.title || toolMeta?.title || "Study material"}
          </p>
          <p className="text-[10.5px] muted">
            {toolMeta?.title} · {formatDate(result.output?.created_at, { time: true })}
            {result.meta?.documents?.length
              ? ` · ${formatNumber(result.meta.documents.length)} source${
                  result.meta.documents.length === 1 ? "" : "s"
                }`
              : ""}
          </p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          icon={Download}
          loading={downloading}
          onClick={onDownload}
        >
          Download .md
        </Button>
        <Button size="sm" variant="ghost" icon={ArrowLeft} onClick={onReset}>
          New set
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5">
        {tool === "mcq" && payload.questions?.length ? (
          <McqQuiz questions={payload.questions} />
        ) : (tool === "short_questions" || tool === "long_questions") &&
          payload.questions?.length ? (
          <QuestionList questions={payload.questions} long={tool === "long_questions"} />
        ) : tool === "flashcards" && payload.cards?.length ? (
          <Flashcards cards={payload.cards} />
        ) : tool === "mindmap" && payload.branches?.length ? (
          <MindMap data={payload} />
        ) : result.markdown ? (
          <Markdown>{result.markdown}</Markdown>
        ) : (
          <EmptyState
            icon={FileText}
            title="No content returned"
            description="The provider did not return usable study material. Try a different tool or document."
            className="border-0 bg-transparent dark:bg-transparent"
          />
        )}
      </div>
    </section>
  );
}

export default function Study() {
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { status } = useSystemStatus();
  const aiReady = Boolean(status?.ai?.configured);

  const [documents, setDocuments] = useState([]);
  const [docsLoading, setDocsLoading] = useState(true);
  const [selected, setSelected] = useState([]);
  const [tool, setTool] = useState("notes");
  const [language, setLanguage] = useState("en");
  const [count, setCount] = useState(8);
  const [difficulty, setDifficulty] = useState("medium");
  const [focus, setFocus] = useState("");
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [downloading, setDownloading] = useState(false);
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
        const requested = (searchParams.get("docs") || "")
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean);
        const valid = requested.filter((id) => processed.some((document) => document.id === id));
        if (valid.length) setSelected(valid.slice(0, 6));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setDocsLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toolMeta = useMemo(() => STUDY_TOOLS.find((item) => item.id === tool), [tool]);
  const needsCount = ["mcq", "short_questions", "long_questions", "flashcards"].includes(tool);

  async function generate() {
    if (!selected.length) {
      toast.error("Choose at least one document.");
      return;
    }
    if (!aiReady) {
      setError(
        "Study Studio needs an AI provider. Add AI_API_KEY to the backend .env and restart the server.",
      );
      return;
    }
    setGenerating(true);
    setError("");
    try {
      const data = await api.generateStudy({
        document_ids: selected,
        tool,
        language,
        count,
        difficulty,
        focus: focus.trim(),
      });
      setResult(data);
      toast.success("Study material generated.");
    } catch (err) {
      if (err.status === 503) {
        setError(err.message || "Study Studio needs an AI provider.");
      } else {
        setError(err.message || "Could not generate study material.");
        toast.error(err.message || "Could not generate study material.");
      }
    } finally {
      setGenerating(false);
    }
  }

  async function download() {
    if (!result?.output) return;
    setDownloading(true);
    try {
      await api.downloadOutput(result.output.id, result.output.filename);
    } catch (err) {
      toast.error(err.message || "Download failed.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Study Studio"
        title="Turn reading into revision"
        subtitle="Generate notes, quizzes, flashcards and mind maps from your documents, in English or Hindi."
        actions={
          result ? (
            <Button variant="secondary" icon={ArrowLeft} onClick={() => setResult(null)}>
              New study set
            </Button>
          ) : (
            <Button variant="secondary" icon={GraduationCap} onClick={() => navigate("/library")}>
              Library
            </Button>
          )
        }
      />

      {!aiReady ? (
        <div className="mb-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-400/25 dark:bg-amber-500/10">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
            <Settings2 className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[13px] font-semibold text-amber-900 dark:text-amber-100">
              Study Studio is waiting for an AI key
            </p>
            <p className="mt-0.5 text-[12px] leading-relaxed text-amber-800/80 dark:text-amber-200/70">
              These tools are fully AI-generated, so DocMind shows an honest setup message rather
              than inventing content. Add <code className="font-semibold">AI_API_KEY</code> to{" "}
              <code className="font-semibold">backend/.env</code> and restart the server.
            </p>
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}

      {result ? (
        <StudyResult
          result={result}
          onReset={() => setResult(null)}
          onDownload={download}
          downloading={downloading}
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-4">
            <section className="card p-5">
              <div className="mb-3 flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-[11px] font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
                  1
                </span>
                <div>
                  <h2 className="text-[14px] font-bold text-ink-900 dark:text-white">
                    Choose source documents
                  </h2>
                  <p className="text-[11.5px] muted">Up to six processed documents.</p>
                </div>
              </div>
              <DocumentPicker
                documents={documents}
                value={selected}
                onChange={setSelected}
                multiple
                max={6}
                loading={docsLoading}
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
                    Pick a study tool
                  </h2>
                  <p className="text-[11.5px] muted">Each format is designed for a different revision style.</p>
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {STUDY_TOOLS.map((item) => (
                  <ToolCard
                    key={item.id}
                    tool={item}
                    active={tool === item.id}
                    onClick={() => setTool(item.id)}
                  />
                ))}
              </div>
            </section>

            <section className="card p-5">
              <div className="mb-3 flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-[11px] font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
                  3
                </span>
                <div>
                  <h2 className="text-[14px] font-bold text-ink-900 dark:text-white">
                    Fine-tune the output
                  </h2>
                  <p className="text-[11.5px] muted">Language, volume and difficulty.</p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <span className="label">Language</span>
                  <Segmented
                    options={[
                      { value: "en", label: "English" },
                      { value: "hi", label: "हिंदी" },
                    ]}
                    value={language}
                    onChange={setLanguage}
                    className="w-full"
                  />
                </div>
                <div>
                  <span className="label">Difficulty</span>
                  <Segmented
                    options={[
                      { value: "easy", label: "Easy" },
                      { value: "medium", label: "Medium" },
                      { value: "hard", label: "Hard" },
                    ]}
                    value={difficulty}
                    onChange={setDifficulty}
                    className="w-full"
                  />
                </div>
              </div>
              {needsCount ? (
                <div className="mt-3">
                  <div className="flex items-center justify-between">
                    <label className="label" htmlFor="study-count">
                      Number of items
                    </label>
                    <span className="mb-1.5 text-[11px] font-semibold text-brand-600 dark:text-brand-300">
                      {count}
                    </span>
                  </div>
                  <input
                    id="study-count"
                    type="range"
                    min="3"
                    max="20"
                    step="1"
                    value={count}
                    onChange={(event) => setCount(Number(event.target.value))}
                    className="w-full accent-brand-600"
                  />
                </div>
              ) : null}
              <div className="mt-3">
                <label className="label" htmlFor="study-focus">
                  Focus <span className="font-normal normal-case tracking-normal">(optional)</span>
                </label>
                <input
                  id="study-focus"
                  value={focus}
                  onChange={(event) => setFocus(event.target.value)}
                  placeholder="e.g. chapter 3, definitions, formulas, exam revision"
                  maxLength={300}
                  className="field"
                />
              </div>
            </section>
          </div>

          <aside className="space-y-4 xl:sticky xl:top-20 xl:self-start">
            <div className="card p-5">
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-brand-500" />
                <h2 className="text-[14px] font-bold text-ink-900 dark:text-white">Generate</h2>
              </div>
              <div className="space-y-2 rounded-xl bg-slate-50 px-3 py-3 text-[11.5px] dark:bg-white/[0.03]">
                <div className="flex items-center justify-between">
                  <span className="muted">Tool</span>
                  <span className="font-semibold text-ink-800 dark:text-slate-100">
                    {toolMeta?.title}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="muted">Documents</span>
                  <span className="font-semibold text-ink-800 dark:text-slate-100">
                    {selected.length} selected
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="muted">Language</span>
                  <span className="font-semibold text-ink-800 dark:text-slate-100">
                    {language === "hi" ? "Hindi" : "English"}
                  </span>
                </div>
                {needsCount ? (
                  <div className="flex items-center justify-between">
                    <span className="muted">Items</span>
                    <span className="font-semibold text-ink-800 dark:text-slate-100">{count}</span>
                  </div>
                ) : null}
              </div>
              <Button
                className="mt-4 w-full"
                size="lg"
                icon={Sparkles}
                loading={generating}
                disabled={!selected.length || !aiReady}
                onClick={generate}
              >
                {generating ? "Generating…" : `Generate ${toolMeta?.title}`}
              </Button>
              <p className="mt-2 text-center text-[10.5px] leading-relaxed muted">
                Grounded in your selected documents. Requires a configured AI provider.
              </p>
            </div>

            <div className="rounded-2xl border border-brand-200/70 bg-brand-50/60 p-4 dark:border-brand-400/20 dark:bg-brand-500/10">
              <p className="flex items-center gap-1.5 text-[11.5px] font-bold text-brand-800 dark:text-brand-200">
                <GraduationCap className="h-3.5 w-3.5" />
                Made for active recall
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-brand-800/70 dark:text-brand-100/70">
                Quizzes check answers instantly, flashcards flip, and model answers stay hidden
                until you are ready to compare.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
