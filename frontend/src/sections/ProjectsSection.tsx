import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, FolderGit2, Github, Layers } from "lucide-react";
import { SectionReveal } from "../components/MotionPrimitives";
import { ProjectModal } from "../components/ProjectModal";
import type { Project } from "../types/portfolio";

export const ProjectsSection: React.FC<{ projects: Project[] }> = ({
  projects,
}) => {
  const prefersReduced = useReducedMotion();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  return (
    <section
      id="projects"
      className="w-full bg-[#EEF5FF]/80 transition-colors duration-300 dark:bg-transparent"
    >
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionReveal>
        <div className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-widest text-[#7047EB] dark:text-cyan-400">
          <FolderGit2 className="h-3.5 w-3.5" />
          04 / Projects
        </div>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#17152B] dark:text-white sm:text-4xl">
          Selected Engineering Work
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-[#475569] dark:text-slate-400">
          Detailed technical implementations spanning multi-modal document
          intelligence, automated compliance scoring, and field inspection AI.
        </p>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {projects.map((project, index) => (
            <motion.article
              key={project.id}
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{
                duration: 0.4,
                delay: prefersReduced ? 0 : index * 0.08,
              }}
              onClick={() => setSelectedProject(project)}
              className="mono-surface mono-surface-hover aurora-gradient-border group flex cursor-pointer flex-col overflow-hidden rounded-2xl"
            >
              {project.image_url ? (
                <div className="relative h-44 overflow-hidden border-b border-[#7047EB]/15 dark:border-purple-500/20">
                  <img
                    src={project.image_url}
                    alt={project.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
              ) : (
                <div className="relative flex h-36 flex-col justify-between overflow-hidden border-b border-[#7047EB]/15 bg-gradient-to-br from-[#F4F1FF] via-[#EEF5FF] to-[#ECFEFF] p-5 dark:border-purple-500/20 dark:from-purple-950/60 dark:via-[#09122e] dark:to-cyan-950/50">
                  <div className="bg-editorial-grid absolute inset-0 opacity-60" />
                  <div className="relative flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold text-[#7047EB] dark:text-cyan-300">
                      0{index + 1}
                    </span>
                    {project.badge && (
                      <span className="rounded-full border border-[#7047EB]/25 bg-white px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#7047EB] shadow-sm dark:border-cyan-400/35 dark:bg-[#070d22]/85 dark:text-cyan-300">
                        {project.badge}
                      </span>
                    )}
                  </div>
                  <div className="relative flex items-center justify-between">
                    <Layers className="h-5 w-5 text-[#3478F6] dark:text-cyan-400" />
                    <span className="font-mono text-[11px] font-medium text-[#475569] dark:text-slate-300">
                      {project.tech_stack.length} technologies
                    </span>
                  </div>
                </div>
              )}

              <div className="flex flex-1 flex-col p-6">
                {project.image_url && project.badge && (
                  <span className="mb-2.5 w-fit rounded-full border border-[#7047EB]/25 bg-[#F4F1FF] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#7047EB] dark:border-cyan-400/35 dark:bg-cyan-400/10 dark:text-cyan-300">
                    {project.badge}
                  </span>
                )}

                <h3 className="font-display text-lg font-bold tracking-tight text-[#17152B] transition group-hover:text-[#7047EB] dark:text-white dark:group-hover:text-cyan-300">
                  {project.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                  {project.summary}
                </p>

                {project.highlights[0] && (
                  <p className="mt-3 line-clamp-3 border-l-2 border-[#7047EB]/40 pl-3 text-xs leading-relaxed text-[#475569] dark:border-cyan-400/45 dark:text-slate-400">
                    {project.highlights[0]}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.tech_stack.slice(0, 5).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[#7047EB]/15 bg-[#F4F1FF] px-2 py-0.5 font-mono text-[11px] font-medium text-[#17152B] dark:border-purple-500/25 dark:bg-[#080d22]/90 dark:text-cyan-200"
                    >
                      {tech}
                    </span>
                  ))}
                  {project.tech_stack.length > 5 && (
                    <span className="rounded-md border border-[#7047EB]/15 bg-[#F4F1FF] px-2 py-0.5 font-mono text-[11px] text-[#475569] dark:border-purple-500/25 dark:bg-[#080d22]/90 dark:text-slate-400">
                      +{project.tech_stack.length - 5}
                    </span>
                  )}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-[#7047EB]/15 pt-4 text-xs font-medium dark:border-purple-500/20">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#7047EB] dark:text-cyan-300">
                    View Details
                    <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>

                  {project.github_url && (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#7047EB]/20 bg-[#F8F9FF] px-2.5 py-1 text-[#17152B] transition hover:border-[#7047EB] hover:text-[#7047EB] dark:border-purple-500/30 dark:bg-[#0a1026]/80 dark:text-slate-200 dark:hover:border-cyan-400/70 dark:hover:text-cyan-300"
                    >
                      <Github className="h-3.5 w-3.5" />
                      GitHub
                    </a>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </SectionReveal>
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
};
