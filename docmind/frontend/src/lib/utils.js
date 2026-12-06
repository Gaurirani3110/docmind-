export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function formatBytes(bytes = 0) {
  const value = Number(bytes) || 0;
  if (value < 1024) return `${value} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let size = value / 1024;
  let index = 0;
  while (size >= 1024 && index < units.length - 1) {
    size /= 1024;
    index += 1;
  }
  return `${size.toFixed(size >= 100 ? 0 : size >= 10 ? 1 : 2)} ${units[index]}`;
}

export function formatNumber(value = 0) {
  return new Intl.NumberFormat("en-US").format(Number(value) || 0);
}

export function formatDate(value, { time = false } = {}) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(time ? { hour: "numeric", minute: "2-digit" } : {}),
  });
}

export function relativeTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const diff = Date.now() - date.getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(value);
}

export function greeting(name) {
  const hour = new Date().getHours();
  const part = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return name ? `${part}, ${String(name).split(" ")[0]}` : part;
}

export function initials(name = "") {
  return (
    String(name)
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase() || "")
      .join("") || "DM"
  );
}

export function fileKind(ext = "", mime = "") {
  const value = ext.toLowerCase();
  if (value === ".pdf" || mime === "application/pdf") return "pdf";
  if (value === ".docx" || value === ".doc") return "docx";
  if (value === ".md") return "md";
  if (value === ".txt") return "txt";
  return "file";
}

export function extLabel(ext = "") {
  return ext.replace(".", "").toUpperCase() || "FILE";
}

export function truncateMiddle(text, max = 60) {
  const value = String(text || "");
  if (value.length <= max) return value;
  const half = Math.floor((max - 1) / 2);
  return `${value.slice(0, half)}…${value.slice(-half)}`;
}

export function capitalize(text = "") {
  return String(text).charAt(0).toUpperCase() + String(text).slice(1);
}

export function statusTone(status) {
  switch (status) {
    case "processed":
      return "green";
    case "processing":
      return "amber";
    case "failed":
      return "rose";
    default:
      return "slate";
  }
}

export function kindLabel(kind = "") {
  return (
    {
      smartpage: "SmartPage",
      study: "Study material",
      convert: "Conversion",
      chat: "Document chat",
      upload: "Upload",
      process: "Processing",
      edit: "Edit",
      delete: "Delete",
      compare: "Comparison",
    }[kind] || capitalize(kind)
  );
}

export const FONT_OPTIONS = [
  "Calibri",
  "Arial",
  "Georgia",
  "Times New Roman",
  "Garamond",
  "Nirmala UI",
];

export const ACCENT_OPTIONS = [
  { name: "Indigo", value: "#4f46e5" },
  { name: "Violet", value: "#7c3aed" },
  { name: "Blue", value: "#2563eb" },
  { name: "Teal", value: "#0d9488" },
  { name: "Rose", value: "#e11d48" },
  { name: "Amber", value: "#d97706" },
  { name: "Slate", value: "#334155" },
];

export const SMART_MODE_META = {
  summary: {
    title: "Smart Summary",
    tagline: "The essential one-pager",
    description:
      "Extracts the most important ideas, findings and recommendations into a single, readable page.",
    icon: "sparkles",
  },
  complete: {
    title: "Complete Information Fit",
    tagline: "Nothing left out",
    description:
      "Keeps every extracted paragraph and compresses the layout to fit one page. Suggests a two-page layout when content is too dense.",
    icon: "layers",
  },
  report: {
    title: "Professional Report",
    tagline: "Board-ready format",
    description:
      "Restructures the document as a polished report with an overview, key findings and a conclusion.",
    icon: "fileText",
  },
};

export const STUDY_TOOLS = [
  {
    id: "notes",
    title: "AI Notes",
    description: "Structured notes with definitions, key facts and a revision list.",
    icon: "notebook",
  },
  {
    id: "mcq",
    title: "MCQ quiz",
    description: "Multiple-choice questions with instant answers and explanations.",
    icon: "listChecks",
  },
  {
    id: "short_questions",
    title: "Short questions",
    description: "Short-answer practice with model answers.",
    icon: "helpCircle",
  },
  {
    id: "long_questions",
    title: "Long questions",
    description: "Essay-style questions with model answers for deeper revision.",
    icon: "penLine",
  },
  {
    id: "flashcards",
    title: "Flashcards",
    description: "Flip cards for active recall and quick memorisation.",
    icon: "galleryHorizontal",
  },
  {
    id: "mindmap",
    title: "Mind map",
    description: "A visual hierarchy of the main themes and supporting points.",
    icon: "gitBranch",
  },
  {
    id: "explanation",
    title: "Simple explanation",
    description: "Beginner-friendly walkthrough with an analogy and why it matters.",
    icon: "lightbulb",
  },
];
