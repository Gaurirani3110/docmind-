import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUp,
  Bot,
  Copy,
  FileSearch,
  Loader2,
  MessageSquarePlus,
  MessagesSquare,
  Plus,
  Quote,
  Search,
  Settings2,
  Sparkles,
  Trash2,
  User2,
} from "lucide-react";
import { api } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { useSystemStatus } from "../hooks/useSystemStatus";
import { cn, formatNumber, relativeTime } from "../lib/utils";
import {
  Badge,
  Button,
  EmptyState,
  IconButton,
  PageHeader,
} from "../components/ui";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { DocumentPicker } from "../components/DocumentPicker";
import { DocumentIcon } from "../components/DocumentIcon";
import { Markdown } from "../components/Markdown";

const SUGGESTIONS = [
  "Summarise the key findings in three bullets.",
  "What decisions were made and who owns them?",
  "List every deadline or date mentioned.",
  "What does this document say about risks?",
];

function SourceChips({ sources }) {
  if (!sources?.length) return null;
  return (
    <div className="mt-2.5 space-y-1.5">
      <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
        <Quote className="h-3 w-3" /> {sources.length} source
        {sources.length === 1 ? "" : "s"}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {sources.map((source, index) => (
          <details
            key={`${source.document_id}-${index}`}
            className="group max-w-full rounded-lg border border-slate-200 bg-white text-[11px] dark:border-white/10 dark:bg-white/[0.05]"
          >
            <summary className="flex cursor-pointer list-none items-center gap-1.5 px-2.5 py-1.5 font-semibold text-slate-600 dark:text-slate-300">
              <span className="flex h-4 w-4 items-center justify-center rounded bg-brand-50 text-[9px] font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
                {index + 1}
              </span>
              <span className="max-w-[190px] truncate">{source.title}</span>
              {source.page ? (
                <span className="shrink-0 rounded bg-slate-100 px-1 py-0.5 text-[9px] text-slate-500 dark:bg-white/10 dark:text-slate-400">
                  p.{source.page}
                </span>
              ) : null}
            </summary>
            <p className="border-t border-slate-100 px-2.5 py-2 text-[11px] leading-relaxed text-slate-500 dark:border-white/10 dark:text-slate-400">
              {source.snippet}
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}

function MessageBubble({ message, onCopy }) {
  const isUser = message.role === "user";
  return (
    <div className={cn("flex gap-2.5", isUser && "flex-row-reverse")}>
      <span
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white",
          isUser
            ? "bg-slate-700 dark:bg-slate-600"
            : "bg-gradient-to-br from-brand-500 to-violet-600",
        )}
      >
        {isUser ? <User2 className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </span>
      <div className={cn("min-w-0 max-w-[min(680px,88%)]", isUser && "text-right")}>
        <div
          className={cn(
            "rounded-2xl px-4 py-3 text-left shadow-sm",
            isUser
              ? "rounded-tr-sm bg-gradient-to-br from-brand-600 to-violet-600 text-white"
              : "rounded-tl-sm border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.05]",
          )}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed">{message.content}</p>
          ) : (
            <Markdown>{message.content}</Markdown>
          )}
          {!isUser ? <SourceChips sources={message.sources} /> : null}
        </div>
        <div
          className={cn(
            "mt-1 flex items-center gap-2 text-[10px] text-slate-400",
            isUser ? "justify-end" : "justify-start",
          )}
        >
          <span>{relativeTime(message.created_at) || "just now"}</span>
          {!isUser && message.content ? (
            <button
              type="button"
              onClick={() => onCopy(message.content)}
              className="inline-flex items-center gap-1 rounded px-1 py-0.5 transition hover:text-brand-600 dark:hover:text-brand-300"
            >
              <Copy className="h-2.5 w-2.5" /> Copy
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function Chat() {
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { status } = useSystemStatus();
  const aiReady = Boolean(status?.ai?.configured);

  const [documents, setDocuments] = useState([]);
  const [docsLoading, setDocsLoading] = useState(true);
  const [conversations, setConversations] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [activeId, setActiveId] = useState(null);
  const [conversation, setConversation] = useState(null);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState("");
  const [sending, setSending] = useState(false);
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [setupError, setSetupError] = useState("");

  const scrollRef = useRef(null);
  const textareaRef = useRef(null);

  const loadConversations = useCallback(async () => {
    setListLoading(true);
    try {
      const data = await api.conversations();
      setConversations(data.items || []);
      return data.items || [];
    } catch (err) {
      toast.error(err.message || "Could not load conversations.");
      return [];
    } finally {
      setListLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let active = true;
    api
      .documents({ limit: 500 })
      .then((data) => {
        if (active) {
          setDocuments(
            (data.items || []).filter(
              (document) => document.status === "processed" && document.word_count > 0,
            ),
          );
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setDocsLoading(false);
      });
    loadConversations();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openConversation = useCallback(
    async (id) => {
      setActiveId(id);
      setLoadingConversation(true);
      setSetupError("");
      try {
        const data = await api.conversation(id);
        setConversation(data);
        setMessages(data.messages || []);
        setSearchParams({ conversation: id }, { replace: true });
      } catch (err) {
        toast.error(err.message || "Could not open that conversation.");
        setActiveId(null);
        setConversation(null);
        setMessages([]);
      } finally {
        setLoadingConversation(false);
      }
    },
    [setSearchParams, toast],
  );

  useEffect(() => {
    const requested = searchParams.get("conversation");
    const docParam = searchParams.get("doc");
    if (requested) {
      openConversation(requested);
    } else if (docParam) {
      const exists = documents.some((document) => document.id === docParam);
      if (exists) setSelectedDocs([docParam]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [documents]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const filteredConversations = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return conversations;
    return conversations.filter(
      (item) =>
        item.title?.toLowerCase().includes(needle) ||
        item.preview?.toLowerCase().includes(needle),
    );
  }, [conversations, search]);

  const activeDocuments = useMemo(() => {
    if (!conversation?.document_ids) return [];
    return conversation.document_ids
      .map((id) => documents.find((document) => document.id === id))
      .filter(Boolean);
  }, [conversation, documents]);

  function resetToNew() {
    setActiveId(null);
    setConversation(null);
    setMessages([]);
    setPrompt("");
    setSetupError("");
    setSearchParams({}, { replace: true });
  }

  async function createConversation() {
    if (!selectedDocs.length) {
      toast.error("Select at least one document.");
      return;
    }
    if (!aiReady) {
      setSetupError(
        "AI chat needs a configured provider. Add AI_API_KEY to the backend .env and restart, then try again.",
      );
      return;
    }
    setCreating(true);
    setSetupError("");
    try {
      const created = await api.createConversation({
        document_ids: selectedDocs,
        title: newTitle.trim() || undefined,
      });
      setConversations((current) => [created, ...current]);
      setConversation(created);
      setMessages([]);
      setActiveId(created.id);
      setSelectedDocs([]);
      setNewTitle("");
      setSearchParams({ conversation: created.id }, { replace: true });
    } catch (err) {
      toast.error(err.message || "Could not start the conversation.");
    } finally {
      setCreating(false);
    }
  }

  async function send(text) {
    const content = (text ?? prompt).trim();
    if (!content || !activeId || sending) return;
    setSending(true);
    setSetupError("");
    const temp = {
      id: `temp-${Date.now()}`,
      role: "user",
      content,
      sources: [],
      created_at: new Date().toISOString(),
    };
    setMessages((current) => [...current, temp]);
    setPrompt("");
    try {
      const reply = await api.sendMessage(activeId, content);
      setMessages((current) => {
        const withoutTemp = current.filter((message) => message.id !== temp.id);
        return [
          ...withoutTemp,
          reply.user_message || temp,
          { ...reply.message, sources: reply.sources || reply.message?.sources || [] },
        ];
      });
      setConversations((current) => {
        const nextTitle = reply.conversation?.title || conversation?.title;
        return current
          .map((item) =>
            item.id === activeId
              ? { ...item, title: nextTitle, preview: content, updated_at: new Date().toISOString() }
              : item,
          )
          .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
      });
    } catch (err) {
      setMessages((current) => current.filter((message) => message.id !== temp.id));
      if (err.status === 503) {
        setSetupError(err.message || "AI chat is not configured yet.");
      } else {
        toast.error(err.message || "The message could not be sent.");
      }
      setPrompt(content);
    } finally {
      setSending(false);
    }
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied to clipboard.");
    } catch {
      toast.error("Copy is not available in this browser.");
    }
  }

  async function removeConversation() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteConversation(deleteTarget.id);
      setConversations((current) => current.filter((item) => item.id !== deleteTarget.id));
      if (activeId === deleteTarget.id) resetToNew();
      setDeleteTarget(null);
      toast.success("Conversation deleted.");
    } catch (err) {
      toast.error(err.message || "Could not delete the conversation.");
    } finally {
      setDeleting(false);
    }
  }

  function onComposerKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="AI document chat"
        title="Ask your documents anything"
        subtitle="Answers are grounded in your uploaded files, with page-level citations you can open and verify."
        actions={
          <>
            <Button variant="secondary" icon={Plus} onClick={resetToNew}>
              New chat
            </Button>
            <Button
              variant="soft"
              icon={FileSearch}
              onClick={() => navigate("/library")}
            >
              Library
            </Button>
          </>
        }
      />

      {!aiReady ? (
        <div className="mb-4 flex flex-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-400/25 dark:bg-amber-500/10">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
            <Settings2 className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[13px] font-semibold text-amber-900 dark:text-amber-100">
              AI chat is not configured
            </p>
            <p className="mt-0.5 text-[12px] leading-relaxed text-amber-800/80 dark:text-amber-200/70">
              DocMind never fakes an AI answer. Add <code className="font-semibold">AI_API_KEY</code>{" "}
              to the backend <code className="font-semibold">.env</code>, restart the server, then
              reload this page. Once a key is added, conversations you create here are saved and
              ready to use.
            </p>
          </div>
        </div>
      ) : null}

      {setupError ? (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300">
          {setupError}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="card flex max-h-[calc(100vh-220px)] flex-col overflow-hidden lg:max-h-[calc(100vh-190px)]">
          <div className="border-b border-slate-100 p-3 dark:border-white/[0.06]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search conversations…"
                className="field field-sm pl-8"
                aria-label="Search conversations"
              />
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {listLoading ? (
              <div className="space-y-2 p-1">
                {[0, 1, 2].map((index) => (
                  <div key={index} className="skeleton h-14 rounded-xl" />
                ))}
              </div>
            ) : filteredConversations.length ? (
              <div className="space-y-1">
                {filteredConversations.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      "group relative rounded-xl border px-2.5 py-2 transition",
                      activeId === item.id
                        ? "border-brand-300 bg-brand-50/80 dark:border-brand-400/40 dark:bg-brand-500/10"
                        : "border-transparent hover:bg-slate-50 dark:hover:bg-white/[0.04]",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => openConversation(item.id)}
                      className="block w-full text-left"
                    >
                      <p className="truncate pr-6 text-[12px] font-semibold text-ink-900 dark:text-white">
                        {item.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[10.5px] leading-relaxed muted">
                        {item.preview || "No messages yet"}
                      </p>
                      <p className="mt-0.5 text-[9.5px] text-slate-400">
                        {item.message_count || 0} messages · {relativeTime(item.updated_at)}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="absolute right-1.5 top-1.5 rounded p-1 text-slate-300 opacity-0 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-2 py-8 text-center">
                <MessagesSquare className="mx-auto mb-2 h-6 w-6 text-slate-300" />
                <p className="text-[11.5px] muted">
                  {conversations.length ? "No conversations match." : "No conversations yet."}
                </p>
              </div>
            )}
          </div>
          <div className="border-t border-slate-100 p-2 dark:border-white/[0.06]">
            <Button
              variant="ghost"
              icon={MessageSquarePlus}
              className="w-full justify-start"
              onClick={resetToNew}
            >
              Start a new chat
            </Button>
          </div>
        </aside>

        <section className="card flex min-h-[560px] flex-col overflow-hidden lg:h-[calc(100vh-190px)]">
          {!activeId ? (
            <div className="flex-1 overflow-y-auto p-5 sm:p-7">
              <div className="mx-auto max-w-xl">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-glow">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-bold text-ink-900 dark:text-white">
                  Start a document conversation
                </h2>
                <p className="mt-1 text-[13px] leading-relaxed muted">
                  Pick one or more processed documents. DocMind retrieves the most relevant
                  passages and cites them in every answer.
                </p>

                <div className="mt-5">
                  <DocumentPicker
                    documents={documents}
                    value={selectedDocs}
                    onChange={setSelectedDocs}
                    multiple
                    max={10}
                    loading={docsLoading}
                    emptyTitle="No processed documents"
                    emptyDescription="Upload a Word file, PDF or text document, then return here to ask questions."
                    emptyAction={
                      <Button icon={FileSearch} onClick={() => navigate("/library")}>
                        Go to library
                      </Button>
                    }
                  />
                </div>

                <div className="mt-4">
                  <label className="label" htmlFor="chat-title">
                    Conversation title <span className="font-normal normal-case tracking-normal">(optional)</span>
                  </label>
                  <input
                    id="chat-title"
                    value={newTitle}
                    onChange={(event) => setNewTitle(event.target.value)}
                    placeholder="Q4 policy questions"
                    maxLength={160}
                    className="field"
                  />
                </div>

                <Button
                  className="mt-4 w-full"
                  size="lg"
                  icon={MessagesSquare}
                  loading={creating}
                  disabled={!selectedDocs.length || !aiReady}
                  onClick={createConversation}
                >
                  Start chat with {selectedDocs.length || 0} document
                  {selectedDocs.length === 1 ? "" : "s"}
                </Button>
                {!aiReady ? (
                  <p className="mt-2 text-center text-[11px] muted">
                    Add an AI provider key to enable replies.
                  </p>
                ) : null}

                <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                    Try asking
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {SUGGESTIONS.map((suggestion) => (
                      <span key={suggestion} className="chip">
                        {suggestion}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 border-b border-slate-200 px-3.5 py-2.5 dark:border-white/10">
                <IconButton
                  label="Back to conversations"
                  onClick={resetToNew}
                  className="lg:hidden"
                >
                  <ArrowLeft className="h-4 w-4" />
                </IconButton>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold text-ink-900 dark:text-white">
                    {conversation?.title || "Conversation"}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                    {activeDocuments.map((document) => (
                      <span
                        key={document.id}
                        className="inline-flex max-w-[180px] items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[9.5px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300"
                      >
                        <DocumentIcon ext={document.ext} mime={document.mime} size="sm" className="h-4 w-4 rounded" />
                        <span className="truncate">{document.title}</span>
                      </span>
                    ))}
                    {!activeDocuments.length && conversation?.documents?.length
                      ? conversation.documents.map((document) => (
                          <span key={document.id} className="chip py-0.5 text-[9.5px]">
                            {document.title}
                          </span>
                        ))
                      : null}
                  </div>
                </div>
                <Badge tone={aiReady ? "green" : "amber"} dot>
                  {aiReady ? "AI ready" : "Setup needed"}
                </Badge>
                <IconButton
                  label="Delete conversation"
                  onClick={() => setDeleteTarget(conversation)}
                  className="hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:hover:border-rose-400/30 dark:hover:bg-rose-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </IconButton>
              </div>

              <div ref={scrollRef} className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
                {loadingConversation ? (
                  <div className="flex h-full items-center justify-center gap-2 text-sm muted">
                    <Loader2 className="h-4 w-4 animate-spin" /> Opening conversation…
                  </div>
                ) : messages.length ? (
                  messages.map((message) => (
                    <MessageBubble key={message.id} message={message} onCopy={copy} />
                  ))
                ) : (
                  <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                    <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                      <Bot className="h-5 w-5" />
                    </span>
                    <p className="text-[14px] font-semibold text-ink-900 dark:text-white">
                      Ask your first question
                    </p>
                    <p className="mt-1 max-w-sm text-[12px] leading-relaxed muted">
                      Answers use only the selected documents and include the pages they came
                      from.
                    </p>
                    <div className="mt-4 flex max-w-lg flex-wrap justify-center gap-1.5">
                      {SUGGESTIONS.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => {
                            setPrompt(suggestion);
                            textareaRef.current?.focus();
                          }}
                          className="chip transition hover:border-brand-300 hover:text-brand-700 dark:hover:border-brand-400/40 dark:hover:text-brand-200"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {sending ? (
                  <div className="flex gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-600 text-white">
                      <Bot className="h-4 w-4" />
                    </span>
                    <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3 text-[12px] muted dark:border-white/10 dark:bg-white/[0.05]">
                      <span className="flex gap-1">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-400" />
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-400 [animation-delay:150ms]" />
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-400 [animation-delay:300ms]" />
                      </span>
                      Searching your documents…
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="border-t border-slate-200 p-3 dark:border-white/10">
                <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-white px-2 py-1.5 shadow-sm focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-500/10 dark:border-white/10 dark:bg-white/[0.05]">
                  <textarea
                    ref={textareaRef}
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    onKeyDown={onComposerKeyDown}
                    rows={1}
                    placeholder={
                      aiReady
                        ? "Ask a question about these documents…"
                        : "Add an AI key to start chatting…"
                    }
                    className="max-h-36 min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2 text-[13.5px] text-ink-800 outline-none placeholder:text-slate-400 dark:text-white"
                    disabled={!aiReady || sending}
                    aria-label="Message"
                  />
                  <button
                    type="button"
                    onClick={() => send()}
                    disabled={!aiReady || sending || !prompt.trim()}
                    className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-violet-600 text-white shadow-sm transition hover:from-brand-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Send message"
                  >
                    {sending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ArrowUp className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <div className="mt-1.5 flex items-center justify-between px-1 text-[10px] text-slate-400">
                  <span>Enter to send · Shift + Enter for a new line</span>
                  <span>
                    {formatNumber(messages.length)} message{messages.length === 1 ? "" : "s"}
                  </span>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={removeConversation}
        busy={deleting}
        title="Delete this conversation?"
        description={
          deleteTarget
            ? `“${deleteTarget.title}” and its messages will be permanently removed. Your documents are not affected.`
            : ""
        }
        confirmLabel="Delete chat"
      />
    </div>
  );
}
