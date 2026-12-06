import { useCallback, useRef, useState } from "react";
import { FileUp, UploadCloud, X } from "lucide-react";
import { cn, formatBytes } from "../lib/utils";
import { Button } from "./ui";

const ACCEPTED = [".pdf", ".docx", ".doc", ".txt", ".md"];

export function validateFile(file, maxMb = 25) {
  if (!file) return "Choose a file first.";
  const name = file.name.toLowerCase();
  if (!ACCEPTED.some((extension) => name.endsWith(extension))) {
    return "Unsupported file type. Use PDF, DOCX, DOC, TXT or MD.";
  }
  if (maxMb && file.size > maxMb * 1024 * 1024) {
    return `That file is larger than ${maxMb} MB.`;
  }
  if (file.size === 0) return "The file is empty.";
  return null;
}

export function FileDropzone({
  file,
  onFile,
  maxMb = 25,
  accept = ACCEPTED.join(","),
  title = "Drop a document here",
  hint = "PDF, Word, TXT or Markdown · up to 25 MB",
  compact = false,
  disabled = false,
  error,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState("");

  const handleFiles = useCallback(
    (files) => {
      const picked = files?.[0];
      if (!picked) return;
      const message = validateFile(picked, maxMb);
      if (message) {
        setLocalError(message);
        onFile?.(null);
        return;
      }
      setLocalError("");
      onFile?.(picked);
    },
    [maxMb, onFile],
  );

  const shownError = error || localError;

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(event) => {
          if ((event.key === "Enter" || event.key === " ") && !disabled) {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!disabled) handleFiles(event.dataTransfer.files);
        }}
        className={cn(
          "group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition",
          compact ? "px-4 py-5" : "px-6 py-9",
          dragging
            ? "border-brand-500 bg-brand-50/80 dark:border-brand-400 dark:bg-brand-500/10"
            : "border-slate-300 bg-slate-50/60 hover:border-brand-400 hover:bg-brand-50/40 dark:border-white/15 dark:bg-white/[0.02] dark:hover:border-brand-400/50 dark:hover:bg-brand-500/5",
          disabled && "pointer-events-none opacity-60",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(event) => {
            handleFiles(event.target.files);
            event.target.value = "";
          }}
        />
        {file ? (
          <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left shadow-sm dark:border-white/10 dark:bg-white/[0.06]">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
              <FileUp className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-ink-900 dark:text-white">
                {file.name}
              </span>
              <span className="block text-xs muted">{formatBytes(file.size)} · ready to upload</span>
            </span>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onFile?.(null);
                setLocalError("");
              }}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
              aria-label="Remove selected file"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <>
            <span
              className={cn(
                "mb-3 flex items-center justify-center rounded-2xl bg-white text-brand-600 shadow-sm ring-1 ring-slate-200 transition group-hover:scale-105 dark:bg-white/10 dark:text-brand-300 dark:ring-white/10",
                compact ? "h-9 w-9" : "h-12 w-12",
              )}
            >
              <UploadCloud className={compact ? "h-4 w-4" : "h-6 w-6"} />
            </span>
            <p className="text-sm font-semibold text-ink-900 dark:text-white">{title}</p>
            <p className="mt-0.5 text-xs muted">{hint}</p>
            {!compact ? (
              <Button size="sm" variant="secondary" className="mt-4" tabIndex={-1}>
                Browse files
              </Button>
            ) : null}
          </>
        )}
      </div>
      {shownError ? (
        <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-300">{shownError}</p>
      ) : null}
    </div>
  );
}
