import { useEffect } from "react";
import { Loader2, X } from "lucide-react";
import { cn } from "../lib/utils";

const BUTTON_VARIANTS = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "btn-ghost",
  soft: "btn-soft",
  danger: "btn-danger",
  outline:
    "border border-brand-200 bg-transparent text-brand-700 hover:bg-brand-50 dark:border-brand-400/30 dark:text-brand-200 dark:hover:bg-brand-500/10",
};

const BUTTON_SIZES = {
  sm: "btn-sm",
  md: "btn-md",
  lg: "btn-lg",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  icon: Icon,
  iconRight: IconRight,
  className,
  children,
  type = "button",
  disabled,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        "btn",
        BUTTON_SIZES[size] || BUTTON_SIZES.md,
        BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary,
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : Icon ? (
        <Icon className={cn(size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4")} />
      ) : null}
      {children}
      {IconRight && !loading ? (
        <IconRight className={cn(size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4")} />
      ) : null}
    </button>
  );
}

export function IconButton({ label, className, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn("icon-btn", className)}
      {...props}
    >
      {children}
    </button>
  );
}

const BADGE_TONES = {
  slate:
    "border-slate-200 bg-slate-100 text-slate-700 dark:border-white/10 dark:bg-white/[0.08] dark:text-slate-300",
  brand:
    "border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-400/30 dark:bg-brand-500/15 dark:text-brand-200",
  green:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200",
  amber:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200",
  rose:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200",
  violet:
    "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-400/30 dark:bg-violet-500/15 dark:text-violet-200",
};

export function Badge({ tone = "slate", className, dot = false, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        BADGE_TONES[tone] || BADGE_TONES.slate,
        className,
      )}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}

export function Spinner({ className, label = "Loading" }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)} role="status">
      <Loader2 className="h-4 w-4 animate-spin text-brand-500" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", handleKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;
  const widths = {
    sm: "max-w-md",
    md: "max-w-xl",
    lg: "max-w-3xl",
    xl: "max-w-5xl",
  };
  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-ink-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={typeof title === "string" ? title : "Dialog"}
    >
      <div
        className={cn(
          "flex max-h-[92vh] w-full animate-rise flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0d1424] sm:rounded-2xl",
          widths[size] || widths.md,
          className,
        )}
      >
        {title ? (
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-white/10 sm:px-6">
            <div>
              <h2 className="text-base font-bold text-ink-900 dark:text-white sm:text-lg">
                {title}
              </h2>
              {description ? (
                <p className="mt-0.5 text-[13px] leading-relaxed muted">{description}</p>
              ) : null}
            </div>
            <IconButton label="Close dialog" onClick={onClose} className="shrink-0">
              <X className="h-4 w-4" />
            </IconButton>
          </div>
        ) : null}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer ? (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 px-5 py-4 dark:border-white/10 sm:px-6">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center dark:border-white/15 dark:bg-white/[0.02]",
        className,
      )}
    >
      {Icon ? (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
          <Icon className="h-6 w-6" />
        </div>
      ) : null}
      <h3 className="text-[15px] font-semibold text-ink-900 dark:text-white">{title}</h3>
      {description ? (
        <p className="mt-1 max-w-md text-sm leading-relaxed muted">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Segmented({ options, value, onChange, size = "md", className }) {
  return (
    <div
      className={cn(
        "inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/70 p-1 dark:border-white/10 dark:bg-white/[0.04]",
        className,
      )}
      role="group"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange?.(option.value)}
            className={cn(
              "rounded-lg font-semibold transition",
              size === "sm" ? "px-2.5 py-1 text-[11.5px]" : "px-3 py-1.5 text-[12.5px]",
              active
                ? "bg-white text-ink-900 shadow-sm dark:bg-white/15 dark:text-white"
                : "text-slate-500 hover:text-ink-800 dark:text-slate-400 dark:hover:text-white",
            )}
            aria-pressed={active}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function Toggle({ checked, onChange, label, description, disabled }) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start justify-between gap-4",
        disabled && "cursor-not-allowed opacity-60",
      )}
    >
      <span>
        <span className="block text-sm font-medium text-ink-800 dark:text-ink-100">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-xs leading-relaxed muted">{description}</span>
        ) : null}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={cn(
          "relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition",
          checked
            ? "bg-gradient-to-r from-brand-600 to-violet-600"
            : "bg-slate-300 dark:bg-slate-600",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all",
            checked ? "left-[22px]" : "left-0.5",
          )}
        />
      </button>
    </label>
  );
}

export function StatCard({ icon: Icon, label, value, hint, tone = "brand", loading }) {
  const tones = {
    brand: "from-brand-500/15 to-violet-500/10 text-brand-600 dark:text-brand-300",
    violet: "from-violet-500/15 to-fuchsia-500/10 text-violet-600 dark:text-violet-300",
    emerald: "from-emerald-500/15 to-teal-500/10 text-emerald-600 dark:text-emerald-300",
    amber: "from-amber-500/15 to-orange-500/10 text-amber-600 dark:text-amber-300",
    rose: "from-rose-500/15 to-pink-500/10 text-rose-600 dark:text-rose-300",
    blue: "from-sky-500/15 to-blue-500/10 text-sky-600 dark:text-sky-300",
  };
  return (
    <div className="card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider muted">{label}</p>
          {loading ? (
            <div className="skeleton mt-2 h-7 w-20" />
          ) : (
            <p className="mt-1.5 truncate text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
              {value}
            </p>
          )}
          {hint ? <p className="mt-1 text-xs muted">{hint}</p> : null}
        </div>
        {Icon ? (
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br",
              tones[tone] || tones.brand,
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle, actions, className }) {
  return (
    <div className={cn("mb-6 flex flex-col gap-4 sm:mb-7 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-300">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-2xl font-bold tracking-tight text-ink-900 dark:text-white sm:text-[28px]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed muted">{subtitle}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function PageLoader({ label = "Loading your workspace" }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-sm muted">
      <div className="relative flex h-12 w-12 items-center justify-center">
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600 dark:border-brand-500/20 dark:border-t-brand-400" />
        <Loader2 className="h-5 w-5 animate-spin text-brand-600 dark:text-brand-300" />
      </div>
      <p>{label}</p>
    </div>
  );
}

export function ProgressBar({ value = 0, className, tone = "brand" }) {
  const tones = {
    brand: "from-brand-500 to-violet-500",
    emerald: "from-emerald-500 to-teal-500",
    amber: "from-amber-500 to-orange-500",
    rose: "from-rose-500 to-pink-500",
  };
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10", className)}>
      <div
        className={cn("h-full rounded-full bg-gradient-to-r transition-all duration-500", tones[tone])}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

export function Tabs({ tabs, value, onChange, className }) {
  return (
    <div className={cn("flex flex-wrap gap-1 border-b border-slate-200 dark:border-white/10", className)}>
      {tabs.map((tab) => {
        const active = tab.value === value;
        const Icon = tab.icon;
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            className={cn(
              "-mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 text-[13px] font-semibold transition",
              active
                ? "border-brand-600 text-brand-700 dark:border-brand-400 dark:text-brand-200"
                : "border-transparent text-slate-500 hover:text-ink-800 dark:text-slate-400 dark:hover:text-white",
            )}
          >
            {Icon ? <Icon className="h-4 w-4" /> : null}
            {tab.label}
            {tab.count !== undefined ? (
              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 dark:bg-white/10 dark:text-slate-300">
                {tab.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
