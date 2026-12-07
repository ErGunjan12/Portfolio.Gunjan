import React from "react";
import { Briefcase, Calendar, Check, MapPin } from "lucide-react";
import { SectionReveal } from "../components/MotionPrimitives";
import type { Experience } from "../types/portfolio";

export const ExperienceSection: React.FC<{ experience: Experience[] }> = ({
  experience,
}) => {
  return (
    <section
      id="experience"
      className="w-full border-y border-[#3478F6]/10 bg-white/85 transition-colors duration-300 dark:border-transparent dark:bg-transparent"
    >
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionReveal>
        <div className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-widest text-[#7047EB] dark:text-cyan-400">
          <Briefcase className="h-3.5 w-3.5" />
          03 / Experience
        </div>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#17152B] dark:text-white sm:text-4xl">
          Professional Experience
        </h2>

        <div className="mt-10 space-y-6">
          {experience.map((item) => (
            <div
              key={item.id}
              className="mono-surface mono-surface-hover aurora-gradient-border rounded-2xl p-6 sm:p-8"
            >
              <div className="flex flex-col justify-between gap-3 border-b border-[#7047EB]/15 pb-5 dark:border-purple-500/20 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#17152B] dark:text-white">
                    {item.role} ·{" "}
                    <span className="aurora-text">{item.company}</span>
                  </h3>
                  {item.location && (
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-[#475569] dark:text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-[#06B6D4] dark:text-cyan-400" />
                      {item.location}
                    </p>
                  )}
                </div>

                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#7047EB]/25 bg-gradient-to-r from-[#7047EB]/10 to-[#3478F6]/10 px-3.5 py-1 font-mono text-xs font-medium text-[#7047EB] dark:border-purple-500/30 dark:from-purple-500/10 dark:to-cyan-500/10 dark:text-cyan-300">
                  <Calendar className="h-3.5 w-3.5" />
                  {item.duration}
                </span>
              </div>

              <ul className="mt-5 space-y-3">
                {item.highlights.map((bullet, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[#475569] dark:text-slate-300"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#06B6D4] dark:text-cyan-400" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </SectionReveal>
      </div>
    </section>
  );
};
