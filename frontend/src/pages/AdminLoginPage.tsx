import React, { useState } from "react";
import { ArrowLeft, Loader2, Lock, Moon, ShieldCheck, Sun } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { NeuralBackground } from "../components/NeuralBackground";
import type { ThemeMode } from "../hooks/useTheme";
import type { AdminUser } from "../types/portfolio";

interface AdminLoginPageProps {
  admin: AdminUser | null;
  error: string | null;
  onLogin: (username: string, password: string) => Promise<boolean>;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  admin,
  error,
  onLogin,
  theme,
  onToggleTheme,
}) => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (admin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const ok = await onLogin(username.trim(), password);
    setSubmitting(false);
    if (ok) {
      navigate("/admin", { replace: true });
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4">
      <NeuralBackground />
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Portfolio
          </Link>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="mono-surface rounded-2xl p-8 shadow-mono-lg">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-black">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
                Administrator Sign In
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Protected session access
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="admin-username"
                className="block font-mono text-xs font-medium uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
              >
                Username or Email
              </label>
              <input
                id="admin-username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="gunjan_admin"
                className="mt-2 w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-950 placeholder-zinc-400 outline-none focus:border-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:placeholder-zinc-500 dark:focus:border-white"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block font-mono text-xs font-medium uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="mt-2 w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-950 placeholder-zinc-400 outline-none focus:border-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:placeholder-zinc-500 dark:focus:border-white"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-60 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Sign In to Dashboard
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
