import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Cpu,
  FolderGit2,
  Inbox,
  Plus,
  Sparkles,
  Trophy,
  UserCog,
} from "lucide-react";
import type {
  Achievement,
  AdminOverview,
  AdminUser,
  ContactMessage,
  Profile,
  Project,
  Skill,
} from "../../types/portfolio";
import { AnimatedCounter } from "../MotionPrimitives";
import { AdminCharts } from "./AdminCharts";
import type { AdminTabId } from "./AdminTypes";

interface AdminOverviewTabProps {
  admin: AdminUser;
  overview: AdminOverview;
  profile: Profile | null;
  skills: Skill[];
  projects: Project[];
  messages: ContactMessage[];
  achievements: Achievement[];
  onNavigate: (tab: AdminTabId) => void;
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  admin,
  overview,
  profile,
  skills,
  projects,
  messages,
  achievements,
  onNavigate,
}) => {
  const prefersReduced = useReducedMotion();

  const todayFormatted = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  const statCards = [
    {
      label: "Total Projects",
      value: overview.projects_count,
      sub: "Live portfolio showcases",
      icon: <FolderGit2 className="h-5 w-5" />,
      accent: "from-purple-500 to-indigo-500",
      tab: "projects" as AdminTabId,
    },
    {
      label: "Total Skills",
      value: overview.skills_count,
      sub: "Across technical categories",
      icon: <Cpu className="h-5 w-5" />,
      accent: "from-indigo-500 to-blue-500",
      tab: "skills" as AdminTabId,
    },
    {
      label: "Total Achievements",
      value: overview.achievements_count,
      sub: "Hackathons & recognitions",
      icon: <Trophy className="h-5 w-5" />,
      accent: "from-blue-500 to-cyan-400",
      tab: "achievements" as AdminTabId,
    },
    {
      label: "Contact Messages",
      value: overview.total_messages,
      sub: `${overview.unread_messages} unread in inbox`,
      icon: <Inbox className="h-5 w-5" />,
      accent: "from-cyan-400 to-purple-500",
      tab: "messages" as AdminTabId,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="saas-panel relative overflow-hidden rounded-2xl p-6 sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-gradient-to-br from-purple-500/20 to-cyan-400/20 blur-2xl" />
        <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            {profile?.profile_image_url ? (
              <img
                src={profile.profile_image_url}
                alt={profile.full_name}
                className="h-14 w-14 shrink-0 rounded-2xl border border-indigo-400/40 object-cover shadow-lg"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 via-indigo-600 to-cyan-500 font-display text-lg font-bold text-white shadow-lg shadow-indigo-500/25">
                GN
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-indigo-600 dark:bg-cyan-400/10 dark:text-cyan-300">
                  <Sparkles className="h-3 w-3" />
                  {todayFormatted}
                </span>
              </div>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Welcome back, {profile?.full_name || admin.username}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
                Manage your portfolio content, track visitor inquiries, and update
                cloud media from one workspace.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate("projects")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Project
            </button>
            <button
              type="button"
              onClick={() => onNavigate("messages")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-cyan-400/50"
            >
              <Inbox className="h-3.5 w-3.5" />
              View Inbox
            </button>
            <button
              type="button"
              onClick={() => onNavigate("profile")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-cyan-400/50"
            >
              <UserCog className="h-3.5 w-3.5" />
              Edit Profile
            </button>
          </div>
        </div>
      </div>

      {/* Staggered KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, idx) => (
          <motion.button
            key={card.label}
            type="button"
            onClick={() => onNavigate(card.tab)}
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.35,
              delay: prefersReduced ? 0 : idx * 0.06,
            }}
            className="saas-panel saas-panel-hover group relative overflow-hidden rounded-2xl p-5 text-left"
          >
            <div
              className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${card.accent}`}
            />
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </div>
                <div className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  <AnimatedCounter target={card.value} />
                </div>
                <div className="mt-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {card.sub}
                </div>
              </div>
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${card.accent} text-white shadow-md`}
              >
                {card.icon}
              </span>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Real-Data Analytics Charts */}
      <AdminCharts
        skills={skills}
        projects={projects}
        messages={messages}
        achievements={achievements}
        profile={profile}
        onNavigate={onNavigate}
      />
    </div>
  );
};
