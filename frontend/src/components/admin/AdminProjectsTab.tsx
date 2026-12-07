import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Edit3,
  ExternalLink,
  FolderGit2,
  Github,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { Project, ProjectPayload } from "../../types/portfolio";
import { SAAS_INPUT_CLASS } from "./AdminTypes";
import { EmptyState } from "./AdminUiPrimitives";

interface AdminProjectsTabProps {
  projects: Project[];
  busy: boolean;
  onSaveProject: (
    payload: ProjectPayload,
    editingId: number | null
  ) => Promise<boolean>;
  onRequestDelete: (project: Project) => void;
  onUploadProjectImage: (projectId: number, file: File) => Promise<void>;
}

export const AdminProjectsTab: React.FC<AdminProjectsTabProps> = ({
  projects,
  busy,
  onSaveProject,
  onRequestDelete,
  onUploadProjectImage,
}) => {
  const prefersReduced = useReducedMotion();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [badge, setBadge] = useState("");
  const [summary, setSummary] = useState("");
  const [highlights, setHighlights] = useState("");
  const [techStack, setTechStack] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [displayOrder, setDisplayOrder] = useState(projects.length + 1);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSubtitle("");
    setBadge("");
    setSummary("");
    setHighlights("");
    setTechStack("");
    setGithubUrl("");
    setLiveUrl("");
    setDisplayOrder(projects.length + 1);
  };

  const startEdit = (p: Project) => {
    setEditingId(p.id);
    setTitle(p.title);
    setSubtitle(p.subtitle || "");
    setBadge(p.badge || "");
    setSummary(p.summary);
    setHighlights(p.highlights.join("\n"));
    setTechStack(p.tech_stack.join(", "));
    setGithubUrl(p.github_url || "");
    setLiveUrl(p.live_url || "");
    setDisplayOrder(p.display_order);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onSaveProject(
      {
        title: title.trim(),
        subtitle: subtitle.trim() || null,
        badge: badge.trim() || null,
        summary: summary.trim(),
        highlights: highlights
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        tech_stack: techStack
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        github_url: githubUrl.trim() || null,
        live_url: liveUrl.trim() || null,
        featured: true,
        display_order: Number(displayOrder) || 0,
      },
      editingId
    );
    if (ok) resetForm();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="saas-panel h-fit space-y-4 rounded-2xl p-6 lg:col-span-5"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {editingId ? "Edit Project" : "Add Project"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-cyan-300"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
          )}
        </div>

        <input
          required
          minLength={2}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Project Title"
          className={SAAS_INPUT_CLASS}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="Subtitle (optional)"
            className={SAAS_INPUT_CLASS}
          />
          <input
            value={badge}
            onChange={(e) => setBadge(e.target.value)}
            placeholder="Badge (e.g. SIH 2025)"
            className={SAAS_INPUT_CLASS}
          />
        </div>

        <textarea
          required
          minLength={10}
          rows={3}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Project summary (min 10 chars)..."
          className={SAAS_INPUT_CLASS}
        />

        <textarea
          rows={3}
          value={highlights}
          onChange={(e) => setHighlights(e.target.value)}
          placeholder="Technical highlights (one bullet per line)"
          className={SAAS_INPUT_CLASS}
        />

        <input
          value={techStack}
          onChange={(e) => setTechStack(e.target.value)}
          placeholder="Tech stack (comma-separated: FastAPI, React, FAISS)"
          className={SAAS_INPUT_CLASS}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="https://github.com/..."
            className={SAAS_INPUT_CLASS}
          />
          <input
            value={liveUrl}
            onChange={(e) => setLiveUrl(e.target.value)}
            placeholder="Live URL (optional)"
            className={SAAS_INPUT_CLASS}
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Display Order
          </label>
          <input
            type="number"
            min={0}
            value={displayOrder}
            onChange={(e) => setDisplayOrder(Number(e.target.value))}
            className={SAAS_INPUT_CLASS}
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95 disabled:opacity-60"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          {editingId ? "Update Project" : "Create Project"}
        </button>
      </form>

      <div className="space-y-4 lg:col-span-7">
        {projects.length === 0 ? (
          <EmptyState
            icon={<FolderGit2 className="h-6 w-6" />}
            title="No Projects Found"
            description="Create your first featured AI project using the form on the left."
          />
        ) : (
          projects.map((p, idx) => (
            <motion.div
              key={p.id}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.25,
                delay: prefersReduced ? 0 : idx * 0.04,
              }}
              className="saas-panel saas-panel-hover rounded-2xl p-5"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-600 dark:bg-cyan-400/10 dark:text-cyan-300">
                      #{p.display_order}
                    </span>
                    {p.badge && (
                      <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-purple-600 dark:text-purple-300">
                        {p.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">
                    {p.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {p.summary}
                  </p>

                  {p.tech_stack.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {p.tech_stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                    {p.github_url && (
                      <a
                        href={p.github_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-cyan-300"
                      >
                        <Github className="h-3.5 w-3.5" />
                        GitHub Repo
                      </a>
                    )}
                    {p.live_url && (
                      <a
                        href={p.live_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-slate-600 hover:underline dark:text-slate-300"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Live Demo
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-700 transition hover:bg-indigo-500/20 dark:border-cyan-400/30 dark:bg-cyan-400/10 dark:text-cyan-300">
                    <Upload className="h-3.5 w-3.5" />
                    Image
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void onUploadProjectImage(p.id, file);
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => startEdit(p)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestDelete(p)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};
