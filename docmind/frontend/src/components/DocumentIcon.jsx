import { FileArchive, FileText, FileType2, FileCode2 } from "lucide-react";
import { cn, fileKind } from "../lib/utils";

const STYLES = {
  pdf: {
    icon: FileText,
    className:
      "bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-400/20",
    label: "PDF",
  },
  docx: {
    icon: FileType2,
    className:
      "bg-sky-50 text-sky-600 border-sky-100 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-400/20",
    label: "DOC",
  },
  md: {
    icon: FileCode2,
    className:
      "bg-violet-50 text-violet-600 border-violet-100 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-400/20",
    label: "MD",
  },
  txt: {
    icon: FileText,
    className:
      "bg-slate-100 text-slate-600 border-slate-200 dark:bg-white/10 dark:text-slate-300 dark:border-white/10",
    label: "TXT",
  },
  file: {
    icon: FileArchive,
    className:
      "bg-slate-100 text-slate-600 border-slate-200 dark:bg-white/10 dark:text-slate-300 dark:border-white/10",
    label: "FILE",
  },
};

export function DocumentIcon({ ext, mime, size = "md", className }) {
  const kind = fileKind(ext, mime);
  const style = STYLES[kind] || STYLES.file;
  const Icon = style.icon;
  const sizes = {
    sm: "h-8 w-8 rounded-lg",
    md: "h-10 w-10 rounded-xl",
    lg: "h-12 w-12 rounded-2xl",
  };
  const icons = { sm: "h-4 w-4", md: "h-5 w-5", lg: "h-6 w-6" };
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center border",
        sizes[size] || sizes.md,
        style.className,
        className,
      )}
      aria-hidden="true"
    >
      <Icon className={icons[size] || icons.md} />
    </span>
  );
}
