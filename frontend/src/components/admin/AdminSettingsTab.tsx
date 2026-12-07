import React from "react";
import {
  CheckCircle2,
  Cloud,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
} from "lucide-react";
import type { ThemeMode } from "../../hooks/useTheme";
import type { AdminOverview, AdminUser } from "../../types/portfolio";

interface AdminSettingsTabProps {
  admin: AdminUser;
  overview: AdminOverview;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  admin,
  overview,
  theme,
  onToggleTheme,
}) => {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="saas-panel space-y-5 rounded-2xl p-6 lg:col-span-6">
        <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4 dark:border-slate-800">
          <ShieldCheck className="h-5 w-5 text-indigo-500 dark:text-cyan-400" />
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Administrator Account
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Authenticated session details
            </p>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Username
            </span>
            <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
              {admin.username}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Admin Email
            </span>
            <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
              {admin.email}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Last Login
            </span>
            <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
              {admin.last_login_at
                ? new Date(admin.last_login_at).toLocaleString()
                : "Current session"}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/70 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900/60">
          <div>
            <div className="text-xs font-semibold text-slate-900 dark:text-white">
              Workspace Theme
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Currently using {theme === "dark" ? "Dark Cinematic" : "Light"} mode
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md"
          >
            {theme === "dark" ? (
              <>
                <Sun className="h-3.5 w-3.5" />
                Switch to Light
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                Switch to Dark
              </>
            )}
          </button>
        </div>
      </div>

      <div className="saas-panel space-y-5 rounded-2xl p-6 lg:col-span-6">
        <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4 dark:border-slate-800">
          <Cloud className="h-5 w-5 text-purple-500 dark:text-purple-400" />
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Cloud Services & Integrations
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Server-side configuration status (credentials stay on server)
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/70 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-3">
              <Cloud className="h-4 w-4 text-indigo-500 dark:text-cyan-400" />
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  Cloud File Storage
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Buckets: resumes, project-images, profile-images
                </div>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold ${
                overview.supabase_configured
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                  : "bg-amber-500/15 text-amber-600 dark:text-amber-300"
              }`}
            >
              {overview.supabase_configured ? "Configured" : "Not Configured"}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/70 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-4 w-4 text-purple-500 dark:text-purple-400" />
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  Published Resume PDF
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {overview.resume_filename || "No PDF uploaded yet"}
                </div>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold ${
                overview.resume_uploaded
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                  : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {overview.resume_uploaded ? "Active" : "Pending"}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/70 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-blue-500 dark:text-blue-400" />
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  Contact Email Notifications
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Optional SMTP alert forwarding
                </div>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold ${
                overview.smtp_configured
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                  : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {overview.smtp_configured ? "Configured" : "Optional"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
