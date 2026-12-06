import { Link } from "react-router-dom";
import { ArrowLeft, Compass, FileText, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui";

export default function NotFound() {
  const { user } = useAuth();
  return (
    <div className="app-bg flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <Link to={user ? "/dashboard" : "/"} className="mb-8 flex items-center gap-2.5">
        <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-glow">
          <FileText className="h-5 w-5" strokeWidth={2.4} />
          <Sparkles className="absolute -right-1 -top-1 h-3.5 w-3.5 text-amber-300" />
        </span>
        <span className="text-[17px] font-bold tracking-tight text-ink-900 dark:text-white">
          DocMind
        </span>
      </Link>
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
        <Compass className="h-7 w-7" />
      </span>
      <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-300">
        Error 404
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink-900 dark:text-white sm:text-4xl">
        This page is not in the library
      </h1>
      <p className="mt-3 max-w-md text-[13.5px] leading-relaxed muted">
        The page you are looking for may have moved, or the link might be incomplete. Your
        documents and conversations are safe.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
        <Link to={user ? "/dashboard" : "/"}>
          <Button icon={ArrowLeft}>{user ? "Back to dashboard" : "Back to home"}</Button>
        </Link>
        {user ? (
          <Link to="/library">
            <Button variant="secondary" icon={FileText}>
              Open library
            </Button>
          </Link>
        ) : (
          <Link to="/login">
            <Button variant="secondary">Sign in</Button>
          </Link>
        )}
      </div>
    </div>
  );
}
