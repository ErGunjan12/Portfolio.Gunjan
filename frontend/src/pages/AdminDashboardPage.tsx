import React, { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bell, Menu, Moon, RefreshCw, Sun } from "lucide-react";
import { AdminAchievementsTab } from "../components/admin/AdminAchievementsTab";
import {
  AdminEducationTab,
  AdminExperienceTab,
} from "../components/admin/AdminExpEduTabs";
import { AdminMessagesTab } from "../components/admin/AdminMessagesTab";
import { AdminOverviewTab } from "../components/admin/AdminOverviewTab";
import { AdminProfileTab } from "../components/admin/AdminProfileTab";
import { AdminProjectsTab } from "../components/admin/AdminProjectsTab";
import { AdminSettingsTab } from "../components/admin/AdminSettingsTab";
import { AdminSidebar } from "../components/admin/AdminSidebar";
import { AdminSkillsTab } from "../components/admin/AdminSkillsTab";
import type {
  AdminTabId,
  ConfirmState,
  ToastItem,
} from "../components/admin/AdminTypes";
import {
  AdminSaasBackground,
  ConfirmDialog,
  DashboardSkeleton,
  ToastStack,
} from "../components/admin/AdminUiPrimitives";
import type { ThemeMode } from "../hooks/useTheme";
import { adminApi, extractErrorMessage, portfolioApi } from "../services/api";
import type {
  Achievement,
  AchievementPayload,
  AdminOverview,
  AdminUser,
  ContactMessage,
  Education,
  EducationPayload,
  Experience,
  ExperiencePayload,
  Profile,
  ProfileUpdatePayload,
  Project,
  ProjectPayload,
  Skill,
  SkillPayload,
} from "../types/portfolio";

interface AdminDashboardPageProps {
  admin: AdminUser;
  onLogout: () => Promise<void>;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const TAB_META: Record<AdminTabId, { title: string; subtitle: string }> = {
  overview: {
    title: "Dashboard Overview",
    subtitle: "Portfolio metrics, analytics, and recent activity",
  },
  profile: {
    title: "Profile Management",
    subtitle: "Personal details, resume PDF, and avatar media",
  },
  skills: {
    title: "Skills Management",
    subtitle: "Categorized technical capabilities and proficiency",
  },
  projects: {
    title: "Projects Management",
    subtitle: "Featured AI builds, tech stacks, and media",
  },
  experience: {
    title: "Experience Management",
    subtitle: "Internships and engineering career timeline",
  },
  education: {
    title: "Education Management",
    subtitle: "Academic degrees, institutions, and grades",
  },
  achievements: {
    title: "Achievements Management",
    subtitle: "Hackathon placements, patents, and awards",
  },
  messages: {
    title: "Contact Messages",
    subtitle: "Visitor inquiries, read tracking, and responses",
  },
  settings: {
    title: "Settings",
    subtitle: "Workspace theme, session details, and integrations",
  },
};

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  admin,
  onLogout,
  theme,
  onToggleTheme,
}) => {
  const prefersReduced = useReducedMotion();

  const [activeTab, setActiveTab] = useState<AdminTabId>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyAction, setBusyAction] = useState(false);
  const [resumeUploadProgress, setResumeUploadProgress] = useState<
    number | null
  >(null);

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);

  const pushToast = useCallback(
    (type: ToastItem["type"], title: string, message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadAll = useCallback(
    async (silent = false) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      try {
        const [ov, msgs, projs, sks, exps, edus, achs, prof] = await Promise.all([
          adminApi.overview(),
          adminApi.listMessages(),
          portfolioApi.getProjects(),
          portfolioApi.getSkills(),
          portfolioApi.getExperience(),
          portfolioApi.getEducation(),
          portfolioApi.getAchievements(),
          portfolioApi.getProfile(),
        ]);
        setOverview(ov);
        setMessages(msgs);
        setProjects(projs);
        setSkills(sks);
        setExperience(exps);
        setEducation(edus);
        setAchievements(achs);
        setProfile(prof);
      } catch (err) {
        pushToast(
          "error",
          "Sync Failed",
          extractErrorMessage(err, "Unable to fetch admin dashboard data.")
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [pushToast]
  );

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const runMutation = async (
    action: () => Promise<void>,
    successTitle: string,
    successMsg: string
  ): Promise<boolean> => {
    setBusyAction(true);
    try {
      await action();
      pushToast("success", successTitle, successMsg);
      await loadAll(true);
      return true;
    } catch (err) {
      pushToast("error", "Action Failed", extractErrorMessage(err));
      return false;
    } finally {
      setBusyAction(false);
    }
  };

  // ---------------- Handlers ----------------

  const handleSaveProfile = async (payload: ProfileUpdatePayload) => {
    await runMutation(
      async () => {
        await adminApi.updateProfile(payload);
      },
      "Profile Saved",
      "Your public portfolio profile has been updated."
    );
  };

  const handleUploadResume = async (file: File): Promise<boolean> => {
    setResumeUploadProgress(0);
    try {
      return await runMutation(
        async () => {
          await adminApi.uploadResume(file, (percent) => {
            setResumeUploadProgress(percent);
          });
        },
        "Resume Uploaded",
        `Uploaded '${file.name}' to Supabase Storage bucket 'resumes'.`
      );
    } finally {
      setResumeUploadProgress(null);
    }
  };

  const handleUploadProfileImage = async (file: File) => {
    await runMutation(
      async () => {
        await adminApi.uploadProfileImage(file);
      },
      "Avatar Updated",
      `Uploaded '${file.name}' to cloud storage.`
    );
  };

  const handleSaveProject = async (
    payload: ProjectPayload,
    editingId: number | null
  ) =>
    runMutation(
      async () => {
        if (editingId !== null) {
          await adminApi.updateProject(editingId, payload);
        } else {
          await adminApi.createProject(payload);
        }
      },
      editingId !== null ? "Project Updated" : "Project Created",
      `Saved '${payload.title}'.`
    );

  const handleUploadProjectImage = async (projectId: number, file: File) => {
    await runMutation(
      async () => {
        await adminApi.uploadProjectImage(file, projectId);
      },
      "Project Image Updated",
      `Uploaded '${file.name}' for project #${projectId}.`
    );
  };

  const handleSaveSkill = async (
    payload: SkillPayload,
    editingId: number | null
  ) =>
    runMutation(
      async () => {
        if (editingId !== null) {
          await adminApi.updateSkill(editingId, payload);
        } else {
          await adminApi.createSkill(payload);
        }
      },
      editingId !== null ? "Skill Updated" : "Skill Added",
      `Saved '${payload.name}' under ${payload.category}.`
    );

  const handleSaveExperience = async (
    payload: ExperiencePayload,
    editingId: number | null
  ) =>
    runMutation(
      async () => {
        if (editingId !== null) {
          await adminApi.updateExperience(editingId, payload);
        } else {
          await adminApi.createExperience(payload);
        }
      },
      editingId !== null ? "Experience Updated" : "Experience Added",
      `Saved '${payload.role} · ${payload.company}'.`
    );

  const handleSaveEducation = async (
    payload: EducationPayload,
    editingId: number | null
  ) =>
    runMutation(
      async () => {
        if (editingId !== null) {
          await adminApi.updateEducation(editingId, payload);
        } else {
          await adminApi.createEducation(payload);
        }
      },
      editingId !== null ? "Education Updated" : "Education Added",
      `Saved '${payload.degree}'.`
    );

  const handleSaveAchievement = async (
    payload: AchievementPayload,
    editingId: number | null
  ) =>
    runMutation(
      async () => {
        if (editingId !== null) {
          await adminApi.updateAchievement(editingId, payload);
        } else {
          await adminApi.createAchievement(payload);
        }
      },
      editingId !== null ? "Achievement Updated" : "Achievement Added",
      `Saved '${payload.title}'.`
    );

  const handleToggleRead = async (msg: ContactMessage) => {
    await runMutation(
      async () => {
        await adminApi.markMessageRead(msg.id, !msg.is_read);
      },
      "Status Updated",
      msg.is_read ? "Marked message as unread." : "Marked message as read."
    );
  };

  const requestDelete = (
    title: string,
    description: string,
    onDelete: () => Promise<void>,
    successMsg: string
  ) => {
    setConfirmState({
      open: true,
      title,
      description,
      confirmLabel: "Delete Permanently",
      onConfirm: async () => {
        await runMutation(onDelete, "Deleted", successMsg);
        setConfirmState(null);
      },
    });
  };

  const activeMeta = TAB_META[activeTab];

  return (
    <div className="relative flex min-h-screen text-slate-900 transition-colors duration-300 dark:text-slate-100">
      <AdminSaasBackground />

      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        unreadCount={overview?.unread_messages || 0}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogout={onLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-slate-50/80 px-4 py-3.5 backdrop-blur-xl dark:border-slate-800/80 dark:bg-[#050816]/80 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation sidebar"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <h1 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  {activeMeta.title}
                </h1>
                <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
                  {activeMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void loadAll(true)}
                disabled={refreshing}
                aria-label="Refresh dashboard data"
                title="Refresh data"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
              >
                <RefreshCw
                  className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("messages")}
                aria-label="Open contact messages"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
              >
                <Bell className="h-4 w-4" />
                {(overview?.unread_messages || 0) > 0 && (
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-cyan-400" />
                )}
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={
                  theme === "dark"
                    ? "Switch to light theme"
                    : "Switch to dark theme"
                }
                title={
                  theme === "dark"
                    ? "Switch to light theme"
                    : "Switch to dark theme"
                }
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>

              <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 dark:border-slate-800 dark:bg-slate-900 sm:flex">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="font-mono text-xs font-medium text-slate-700 dark:text-slate-200">
                  {admin.username}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {loading || !overview ? (
            <DashboardSkeleton />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
              >
                {activeTab === "overview" && (
                  <AdminOverviewTab
                    admin={admin}
                    overview={overview}
                    profile={profile}
                    skills={skills}
                    projects={projects}
                    messages={messages}
                    achievements={achievements}
                    onNavigate={setActiveTab}
                  />
                )}

                {activeTab === "profile" && (
                  <AdminProfileTab
                    profile={profile}
                    busy={busyAction}
                    supabaseConfigured={overview.supabase_configured}
                    resumeUploadProgress={resumeUploadProgress}
                    onSaveProfile={handleSaveProfile}
                    onUploadResume={handleUploadResume}
                    onUploadProfileImage={handleUploadProfileImage}
                  />
                )}

                {activeTab === "skills" && (
                  <AdminSkillsTab
                    skills={skills}
                    busy={busyAction}
                    onSaveSkill={handleSaveSkill}
                    onRequestDelete={(skill) =>
                      requestDelete(
                        "Delete Technical Skill",
                        `Remove "${skill.name}" from ${skill.category}?`,
                        () => adminApi.deleteSkill(skill.id),
                        `Deleted '${skill.name}'.`
                      )
                    }
                  />
                )}

                {activeTab === "projects" && (
                  <AdminProjectsTab
                    projects={projects}
                    busy={busyAction}
                    onSaveProject={handleSaveProject}
                    onUploadProjectImage={handleUploadProjectImage}
                    onRequestDelete={(proj) =>
                      requestDelete(
                        "Delete Project",
                        `Permanently remove "${proj.title}" from your portfolio?`,
                        () => adminApi.deleteProject(proj.id),
                        `Deleted '${proj.title}'.`
                      )
                    }
                  />
                )}

                {activeTab === "experience" && (
                  <AdminExperienceTab
                    experience={experience}
                    busy={busyAction}
                    onSaveExperience={handleSaveExperience}
                    onRequestDelete={(exp) =>
                      requestDelete(
                        "Delete Experience Entry",
                        `Remove "${exp.role} · ${exp.company}"?`,
                        () => adminApi.deleteExperience(exp.id),
                        `Deleted '${exp.role}'.`
                      )
                    }
                  />
                )}

                {activeTab === "education" && (
                  <AdminEducationTab
                    education={education}
                    busy={busyAction}
                    onSaveEducation={handleSaveEducation}
                    onRequestDelete={(edu) =>
                      requestDelete(
                        "Delete Education Entry",
                        `Remove "${edu.degree}" from your academic timeline?`,
                        () => adminApi.deleteEducation(edu.id),
                        `Deleted '${edu.degree}'.`
                      )
                    }
                  />
                )}

                {activeTab === "achievements" && (
                  <AdminAchievementsTab
                    achievements={achievements}
                    busy={busyAction}
                    onSaveAchievement={handleSaveAchievement}
                    onRequestDelete={(ach) =>
                      requestDelete(
                        "Delete Achievement",
                        `Remove "${ach.title}" from achievements?`,
                        () => adminApi.deleteAchievement(ach.id),
                        `Deleted '${ach.title}'.`
                      )
                    }
                  />
                )}

                {activeTab === "messages" && (
                  <AdminMessagesTab
                    messages={messages}
                    onToggleRead={handleToggleRead}
                    onRequestDelete={(msg) =>
                      requestDelete(
                        "Delete Contact Message",
                        `Delete message "${msg.subject}" from ${msg.full_name}?`,
                        () => adminApi.deleteMessage(msg.id),
                        "Contact message deleted."
                      )
                    }
                  />
                )}

                {activeTab === "settings" && (
                  <AdminSettingsTab
                    admin={admin}
                    overview={overview}
                    theme={theme}
                    onToggleTheme={onToggleTheme}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>

      <ConfirmDialog
        state={confirmState}
        busy={busyAction}
        onCancel={() => setConfirmState(null)}
      />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
