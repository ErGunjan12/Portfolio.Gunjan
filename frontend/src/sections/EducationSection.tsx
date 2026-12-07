import React from "react";
import { Calendar, GraduationCap } from "lucide-react";
import { SectionReveal } from "../components/MotionPrimitives";
import type { Education } from "../types/portfolio";

export const EducationSection: React.FC<{ education: Education[] }> = ({
  education,
}) => {
  return (
    <section
      id="education"
      className="w-full border-y border-[#7047EB]/10 bg-white/85 transition-colors duration-300 dark:border-transparent dark:bg-transparent"
    >
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionReveal>
        <div className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-widest text-[#7047EB] dark:text-cyan-400">
          <GraduationCap className="h-3.5 w-3.5" />
          05 / Education
        </div>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#17152B] dark:text-white sm:text-4xl">
          Academic Background
        </h2>

        <div className="mt-10 grid gap-6">
          {education.map((edu) => (
            <div
              key={edu.id}
              className="mono-surface mono-surface-hover aurora-gradient-border rounded-2xl p-6 sm:p-8"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#17152B] dark:text-white">
                    {edu.degree}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#7047EB] dark:text-cyan-300">
                    {edu.institution}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {edu.grade && (
                    <span className="rounded-full bg-gradient-to-r from-[#7047EB] via-[#3478F6] to-[#06B6D4] px-3.5 py-1 font-mono text-xs font-semibold text-white shadow-md shadow-[#7047EB]/25 dark:from-purple-600 dark:via-blue-600 dark:to-cyan-500">
                      {edu.grade}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7047EB]/25 bg-[#F4F1FF] px-3.5 py-1 font-mono text-xs text-[#17152B] dark:border-purple-500/30 dark:bg-[#0a1026]/80 dark:text-slate-200">
                    <Calendar className="h-3.5 w-3.5 text-[#3478F6] dark:text-cyan-400" />
                    {edu.duration}
                  </span>
                </div>
              </div>

              {edu.description && (
                <p className="mt-4 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                  {edu.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </SectionReveal>
      </div>
    </section>
  );
};
