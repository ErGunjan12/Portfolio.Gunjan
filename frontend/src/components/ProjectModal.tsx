import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ExternalLink, Github, Layers, X } from "lucide-react";
import type { Project } from "../types/portfolio";

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
}) => {
  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="mono-surface aurora-gradient-border relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute right-4 top-4 rounded-lg border border-[#7047EB]/20 bg-[#F8F9FF] p-2 text-[#475569] transition hover:border-[#7047EB] hover:text-[#7047EB] dark:border-purple-500/30 dark:bg-[#0a1026]/80 dark:text-slate-300 dark:hover:text-cyan-300"
            >
              <X className="h-4 w-4" />
            </button>

            {project.image_url && (
              <div className="mb-5 overflow-hidden rounded-xl border border-[#7047EB]/20 dark:border-purple-500/25">
                <img
                  src={project.image_url}
                  alt={project.title}
                  className="h-56 w-full object-cover"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pr-8">
              {project.badge && (
                <span className="rounded-full border border-[#7047EB]/30 bg-gradient-to-r from-[#7047EB]/10 to-[#3478F6]/10 px-3 py-1 font-mono text-xs font-medium text-[#7047EB] dark:border-purple-500/35 dark:from-purple-500/15 dark:to-cyan-500/15 dark:text-cyan-300">
                  {project.badge}
                </span>
              )}
              {project.subtitle && (
                <span className="text-xs font-medium text-[#3478F6] dark:text-purple-300">
                  {project.subtitle}
                </span>
              )}
            </div>

            <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#17152B] dark:text-white">
              {project.title}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
              {project.summary}
            </p>

            {project.highlights.length > 0 && (
              <div className="mt-6">
                <h4 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#7047EB] dark:text-cyan-400">
                  <Layers className="h-3.5 w-3.5" />
                  Technical Implementation
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {project.highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#475569] dark:text-slate-300"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#06B6D4] dark:text-cyan-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6">
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-slate-400">
                Technologies
              </h4>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {project.tech_stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[#7047EB]/20 bg-[#F4F1FF] px-2.5 py-1 font-mono text-xs font-medium text-[#17152B] dark:border-purple-500/25 dark:bg-[#0a1026]/80 dark:text-cyan-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3 border-t border-[#7047EB]/15 pt-5 dark:border-purple-500/20">
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7047EB] via-[#3478F6] to-[#06B6D4] px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-[#7047EB]/25 transition hover:opacity-95 dark:from-purple-600 dark:via-blue-600 dark:to-cyan-500"
                >
                  <Github className="h-4 w-4" />
                  View Source on GitHub
                </a>
              )}
              {project.live_url && (
                <a
                  href={project.live_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#7047EB]/25 bg-white px-4 py-2.5 text-sm font-medium text-[#17152B] transition hover:border-[#3478F6] dark:border-purple-500/30 dark:bg-[#0a1026]/80 dark:text-slate-200 dark:hover:border-cyan-400"
                >
                  <ExternalLink className="h-4 w-4" />
                  Live Deployment
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
