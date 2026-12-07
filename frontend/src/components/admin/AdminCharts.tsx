import React, { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  BarChart3,
  FolderGit2,
  Inbox,
  Layers,
  Mail,
  Sparkles,
} from "lucide-react";
import type {
  Achievement,
  ContactMessage,
  Profile,
  Project,
  Skill,
} from "../../types/portfolio";
import type { AdminTabId } from "./AdminTypes";

interface AdminChartsProps {
  skills: Skill[];
  projects: Project[];
  messages: ContactMessage[];
  achievements: Achievement[];
  profile: Profile | null;
  onNavigate: (tab: AdminTabId) => void;
}

export const AdminCharts: React.FC<AdminChartsProps> = ({
  skills,
  projects,
  messages,
  achievements,
  profile,
  onNavigate,
}) => {
  const prefersReduced = useReducedMotion();
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [hoveredTech, setHoveredTech] = useState<string | null>(null);
  const [hoveredSegment, setHoveredSegment] = useState<"unread" | "read" | null>(
    null
  );

  // 1. Skills Category Distribution (strictly from real skills)
  const skillStats = useMemo(() => {
    const map = new Map<string, { count: number; totalProf: number }>();
    for (const s of skills) {
      const prev = map.get(s.category) ?? { count: 0, totalProf: 0 };
      map.set(s.category, {
        count: prev.count + 1,
        totalProf: prev.totalProf + s.proficiency,
      });
    }
    const items = Array.from(map.entries()).map(([category, data]) => ({
      category,
      count: data.count,
      avgProf: Math.round(data.totalProf / data.count),
    }));
    items.sort((a, b) => b.count - a.count);
    const maxCount = Math.max(1, ...items.map((i) => i.count));
    return { items, maxCount };
  }, [skills]);

  // 2. Contact Messages Overview (Unread vs Read)
  const messageStats = useMemo(() => {
    const total = messages.length;
    const unread = messages.filter((m) => !m.is_read).length;
    const read = total - unread;
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    const unreadPct = total > 0 ? unread / total : 0;
    const readPct = total > 0 ? read / total : 0;
    return {
      total,
      unread,
      read,
      radius,
      circumference,
      unreadLen: unreadPct * circumference,
      readLen: readPct * circumference,
    };
  }, [messages]);

  // 3. Project Tech Distribution (from real projects.tech_stack)
  const projectTechStats = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of projects) {
      for (const tech of p.tech_stack) {
        map.set(tech, (map.get(tech) ?? 0) + 1);
      }
    }
    const items = Array.from(map.entries())
      .map(([tech, count]) => ({ tech, count }))
      .sort((a, b) => b.count - a.count || a.tech.localeCompare(b.tech))
      .slice(0, 7);
    const maxCount = Math.max(1, ...items.map((i) => i.count));
    return { items, maxCount };
  }, [projects]);

  // 4. Real Recent Activity derived solely from actual record timestamps
  const recentActivity = useMemo(() => {
    type ActivityEntry = {
      id: string;
      label: string;
      detail: string;
      timestamp: string;
      tab: AdminTabId;
      kind: "message" | "project" | "achievement" | "profile";
    };
    const entries: ActivityEntry[] = [];

    for (const m of messages) {
      entries.push({
        id: `msg-${m.id}`,
        label: `Inquiry from ${m.full_name}`,
        detail: m.subject,
        timestamp: m.created_at,
        tab: "messages",
        kind: "message",
      });
    }
    for (const p of projects) {
      entries.push({
        id: `proj-${p.id}`,
        label: `Project: ${p.title}`,
        detail: `${p.tech_stack.length} technologies`,
        timestamp: p.updated_at || p.created_at,
        tab: "projects",
        kind: "project",
      });
    }
    for (const a of achievements) {
      entries.push({
        id: `ach-${a.id}`,
        label: a.title,
        detail: `${a.category} · ${a.year}`,
        timestamp: a.created_at,
        tab: "achievements",
        kind: "achievement",
      });
    }
    if (profile) {
      entries.push({
        id: "profile-upd",
        label: "Portfolio Profile",
        detail: profile.email,
        timestamp: profile.updated_at,
        tab: "profile",
        kind: "profile",
      });
    }

    return entries
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )
      .slice(0, 6);
  }, [messages, projects, achievements, profile]);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Skills Category Distribution */}
      <div className="saas-panel rounded-2xl p-6 lg:col-span-7">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
              <BarChart3 className="h-4 w-4 text-indigo-500 dark:text-cyan-400" />
              Skills Category Distribution
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Live breakdown across {skills.length} configured technical skills
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("skills")}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
          >
            Manage
          </button>
        </div>

        {skillStats.items.length === 0 ? (
          <div className="mt-8 py-10 text-center text-xs text-slate-500 dark:text-slate-400">
            No skills added yet. Add skills to visualize category distribution.
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {skillStats.items.map((item, idx) => {
              const widthPct = Math.round((item.count / skillStats.maxCount) * 100);
              const isHovered = hoveredCategory === item.category;
              return (
                <div
                  key={item.category}
                  onMouseEnter={() => setHoveredCategory(item.category)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  className="relative"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {item.category}
                    </span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {item.count} {item.count === 1 ? "skill" : "skills"} · avg{" "}
                      {item.avgProf}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800/80">
                    <motion.div
                      initial={prefersReduced ? { width: `${widthPct}%` } : { width: 0 }}
                      animate={{ width: `${widthPct}%` }}
                      transition={{
                        duration: 0.7,
                        delay: prefersReduced ? 0 : idx * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`h-full rounded-full bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-400 transition-opacity ${
                        hoveredCategory && !isHovered ? "opacity-50" : "opacity-100"
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Contact Messages Overview */}
      <div className="saas-panel rounded-2xl p-6 lg:col-span-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
              <Inbox className="h-4 w-4 text-purple-500 dark:text-purple-400" />
              Contact Messages Overview
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Inbox read vs. unread distribution
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("messages")}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
          >
            Open Inbox
          </button>
        </div>

        {messageStats.total === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300/80 py-10 text-center dark:border-slate-800">
            <Mail className="h-7 w-7 text-slate-400" />
            <p className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              No contact messages yet
            </p>
            <p className="mt-1 max-w-[220px] text-[11px] text-slate-500 dark:text-slate-400">
              Submitted visitor inquiries will appear here with read/unread breakdown.
            </p>
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
              <svg className="h-36 w-36 -rotate-90" viewBox="0 0 132 132">
                <circle
                  cx="66"
                  cy="66"
                  r={messageStats.radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="12"
                  className="text-slate-200 dark:text-slate-800"
                />
                {messageStats.read > 0 && (
                  <motion.circle
                    cx="66"
                    cy="66"
                    r={messageStats.radius}
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth={hoveredSegment === "read" ? "14" : "12"}
                    strokeLinecap="round"
                    strokeDasharray={`${messageStats.readLen} ${messageStats.circumference}`}
                    initial={
                      prefersReduced
                        ? false
                        : { strokeDashoffset: messageStats.circumference }
                    }
                    animate={{ strokeDashoffset: 0 }}
                    transition={{ duration: 0.7 }}
                    onMouseEnter={() => setHoveredSegment("read")}
                    onMouseLeave={() => setHoveredSegment(null)}
                    className="cursor-pointer transition-all"
                  />
                )}
                {messageStats.unread > 0 && (
                  <motion.circle
                    cx="66"
                    cy="66"
                    r={messageStats.radius}
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth={hoveredSegment === "unread" ? "14" : "12"}
                    strokeLinecap="round"
                    strokeDasharray={`${messageStats.unreadLen} ${messageStats.circumference}`}
                    strokeDashoffset={-messageStats.readLen}
                    initial={prefersReduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                    onMouseEnter={() => setHoveredSegment("unread")}
                    onMouseLeave={() => setHoveredSegment(null)}
                    className="cursor-pointer transition-all"
                  />
                )}
              </svg>
              <div className="absolute text-center">
                <div className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {hoveredSegment === "unread"
                    ? messageStats.unread
                    : hoveredSegment === "read"
                    ? messageStats.read
                    : messageStats.total}
                </div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {hoveredSegment ? hoveredSegment : "total"}
                </div>
              </div>
            </div>

            <div className="w-full space-y-3">
              <div
                onMouseEnter={() => setHoveredSegment("unread")}
                onMouseLeave={() => setHoveredSegment(null)}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200/80 bg-white/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                  <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
                  Unread Messages
                </div>
                <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                  {messageStats.unread}
                </span>
              </div>

              <div
                onMouseEnter={() => setHoveredSegment("read")}
                onMouseLeave={() => setHoveredSegment(null)}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200/80 bg-white/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                  <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                  Read Messages
                </div>
                <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                  {messageStats.read}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Project Stack Distribution */}
      <div className="saas-panel rounded-2xl p-6 lg:col-span-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
              <FolderGit2 className="h-4 w-4 text-blue-500 dark:text-blue-400" />
              Project Distribution
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Technology footprint across {projects.length} portfolio{" "}
              {projects.length === 1 ? "project" : "projects"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("projects")}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
          >
            Projects
          </button>
        </div>

        {projectTechStats.items.length === 0 ? (
          <div className="mt-8 py-10 text-center text-xs text-slate-500 dark:text-slate-400">
            No project technologies available yet.
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-7 items-end gap-2.5 pt-4">
            {projectTechStats.items.map((item, idx) => {
              const heightPct = Math.max(
                18,
                Math.round((item.count / projectTechStats.maxCount) * 100)
              );
              const isHovered = hoveredTech === item.tech;
              return (
                <div
                  key={item.tech}
                  onMouseEnter={() => setHoveredTech(item.tech)}
                  onMouseLeave={() => setHoveredTech(null)}
                  className="group relative flex flex-col items-center"
                >
                  {isHovered && (
                    <div className="absolute -top-8 z-10 whitespace-nowrap rounded-lg bg-slate-900 px-2 py-1 font-mono text-[10px] text-white shadow-lg dark:bg-white dark:text-slate-900">
                      {item.tech}: {item.count}
                    </div>
                  )}
                  <div className="flex h-36 w-full items-end justify-center rounded-xl bg-slate-100/80 p-1.5 dark:bg-slate-900/70">
                    <motion.div
                      initial={prefersReduced ? { height: `${heightPct}%` } : { height: 0 }}
                      animate={{ height: `${heightPct}%` }}
                      transition={{
                        duration: 0.65,
                        delay: prefersReduced ? 0 : idx * 0.05,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="w-full rounded-lg bg-gradient-to-t from-purple-600 via-indigo-500 to-cyan-400 opacity-90 transition group-hover:opacity-100"
                    />
                  </div>
                  <span className="mt-2 w-full truncate text-center font-mono text-[10px] text-slate-600 dark:text-slate-400">
                    {item.tech}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="saas-panel rounded-2xl p-6 lg:col-span-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
              <Activity className="h-4 w-4 text-cyan-500 dark:text-cyan-400" />
              Recent Activity
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Latest timestamped records across portfolio entities
            </p>
          </div>
        </div>

        {recentActivity.length === 0 ? (
          <div className="mt-8 py-10 text-center text-xs text-slate-500 dark:text-slate-400">
            No recorded activity yet.
          </div>
        ) : (
          <div className="mt-5 space-y-2.5">
            {recentActivity.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => onNavigate(entry.tab)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white/75 px-3.5 py-2.5 text-left transition hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900/55 dark:hover:border-cyan-400/40"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500/15 to-cyan-500/15 text-indigo-600 dark:text-cyan-400">
                    {entry.kind === "message" ? (
                      <Mail className="h-3.5 w-3.5" />
                    ) : entry.kind === "project" ? (
                      <Layers className="h-3.5 w-3.5" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                      {entry.label}
                    </div>
                    <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {entry.detail}
                    </div>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-slate-400">
                  {new Date(entry.timestamp).toLocaleDateString()}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
