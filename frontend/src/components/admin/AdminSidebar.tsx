import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
  Trophy,
  UserCog,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { AdminTabId } from "./AdminTypes";

interface NavItem {
  id: AdminTabId;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface AdminSidebarProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  unreadCount: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => Promise<void>;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  onSelectTab,
  unreadCount,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onLogout,
}) => {
  const navItems: NavItem[] = [
    {
      id: "overview",
      label: "Dashboard Overview",
      icon: <LayoutDashboard className="h-4 w-4 shrink-0" />,
    },
    {
      id: "profile",
      label: "Profile Management",
      icon: <UserCog className="h-4 w-4 shrink-0" />,
    },
    {
      id: "skills",
      label: "Skills Management",
      icon: <Cpu className="h-4 w-4 shrink-0" />,
    },
    {
      id: "projects",
      label: "Projects Management",
      icon: <FolderGit2 className="h-4 w-4 shrink-0" />,
    },
    {
      id: "experience",
      label: "Experience Management",
      icon: <Briefcase className="h-4 w-4 shrink-0" />,
    },
    {
      id: "education",
      label: "Education Management",
      icon: <GraduationCap className="h-4 w-4 shrink-0" />,
    },
    {
      id: "achievements",
      label: "Achievements Management",
      icon: <Trophy className="h-4 w-4 shrink-0" />,
    },
    {
      id: "messages",
      label: "Contact Messages",
      icon: <Inbox className="h-4 w-4 shrink-0" />,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    {
      id: "settings",
      label: "Settings",
      icon: <Settings className="h-4 w-4 shrink-0" />,
    },
  ];

  const renderNavList = (isCollapsed: boolean) => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div
          className={`flex items-center border-b border-slate-200/80 px-4 py-4 dark:border-slate-800/80 ${
            isCollapsed ? "justify-center" : "justify-between"
          }`}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 via-indigo-600 to-cyan-500 text-white shadow-lg shadow-indigo-500/25">
              <Sparkles className="h-4 w-4" />
            </span>
            {!isCollapsed && (
              <div className="min-w-0">
                <div className="truncate font-display text-sm font-bold text-slate-900 dark:text-white">
                  GN Studio
                </div>
                <div className="truncate font-mono text-[10px] uppercase tracking-wider text-indigo-600 dark:text-cyan-400">
                  AI Admin Console
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-white lg:inline-flex"
          >
            {isCollapsed ? (
              <ChevronRight className="h-3.5 w-3.5" />
            ) : (
              <ChevronLeft className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation drawer"
            className="rounded-lg p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="space-y-1 p-3" aria-label="Admin navigation">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={isCollapsed ? item.label : undefined}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition ${
                  isCollapsed ? "justify-center" : ""
                } ${
                  active
                    ? "text-white"
                    : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="adminActiveNav"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 shadow-lg shadow-indigo-500/25"
                  />
                )}
                <span className="relative z-10 flex items-center gap-3">
                  {item.icon}
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </span>

                {item.badge !== undefined && !isCollapsed && (
                  <span
                    className={`relative z-10 ml-auto rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-indigo-500/15 text-indigo-600 dark:bg-cyan-400/15 dark:text-cyan-300"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                {item.badge !== undefined && isCollapsed && (
                  <span className="absolute right-2 top-2 z-10 h-2 w-2 rounded-full bg-cyan-400" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1.5 border-t border-slate-200/80 p-3 dark:border-slate-800/80">
        <Link
          to="/"
          title={isCollapsed ? "View Public Portfolio" : undefined}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-200/70 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          {!isCollapsed && <span>Public Portfolio</span>}
        </Link>

        <button
          type="button"
          title={isCollapsed ? "Logout" : undefined}
          onClick={() => void onLogout()}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-300 ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`saas-panel sticky top-0 hidden h-screen shrink-0 transition-[width] duration-300 lg:block ${
          collapsed ? "w-[78px]" : "w-64"
        }`}
      >
        {renderNavList(collapsed)}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCloseMobile}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm lg:hidden"
          >
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 340, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="saas-panel h-full w-72"
            >
              {renderNavList(false)}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
