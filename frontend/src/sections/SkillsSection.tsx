import React, { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Cpu } from "lucide-react";
import { SectionReveal } from "../components/MotionPrimitives";
import type { Skill } from "../types/portfolio";

export const SkillsSection: React.FC<{ skills: Skill[] }> = ({ skills }) => {
  const prefersReduced = useReducedMotion();

  const grouped = useMemo(() => {
    const map = new Map<string, Skill[]>();
    for (const skill of skills) {
      const list = map.get(skill.category) ?? [];
      list.push(skill);
      map.set(skill.category, list);
    }
    return Array.from(map.entries());
  }, [skills]);

  const categories = useMemo(
    () => ["All", ...grouped.map(([category]) => category)],
    [grouped]
  );

  const [activeCategory, setActiveCategory] = useState<string>("All");

  const visibleGroups = useMemo(() => {
    if (activeCategory === "All") return grouped;
    return grouped.filter(([category]) => category === activeCategory);
  }, [grouped, activeCategory]);

  return (
    <section
      id="skills"
      className="w-full bg-[#F4F1FF]/75 transition-colors duration-300 dark:bg-transparent"
    >
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionReveal>
        <div className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-widest text-[#7047EB] dark:text-cyan-400">
          <Cpu className="h-3.5 w-3.5" />
          02 / Skills
        </div>

        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#17152B] dark:text-white sm:text-4xl">
            Technical Stack
          </h2>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => {
              const active = cat === activeCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition duration-200 ${
                    active
                      ? "bg-gradient-to-r from-[#7047EB] via-[#3478F6] to-[#06B6D4] text-white shadow-md shadow-[#7047EB]/25 dark:from-purple-600 dark:via-blue-600 dark:to-cyan-500"
                      : "border border-[#7047EB]/20 bg-white text-[#475569] hover:border-[#7047EB] hover:text-[#7047EB] dark:border-purple-500/25 dark:bg-[#0a1026]/80 dark:text-slate-300 dark:hover:border-cyan-400/60 dark:hover:text-cyan-300"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleGroups.map(([category, items], groupIdx) => (
            <motion.div
              key={category}
              layout={!prefersReduced}
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.35,
                delay: prefersReduced ? 0 : groupIdx * 0.05,
              }}
              className="mono-surface mono-surface-hover rounded-2xl p-6"
            >
              <div className="flex items-center justify-between border-b border-[#7047EB]/15 pb-3 dark:border-purple-500/20">
                <h3 className="font-display text-base font-semibold text-[#17152B] dark:text-white">
                  {category}
                </h3>
                <span className="rounded-full bg-gradient-to-r from-[#7047EB]/12 to-[#3478F6]/12 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#7047EB] dark:from-purple-500/15 dark:to-cyan-500/15 dark:text-cyan-300">
                  {items.length}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {items.map((skill) => (
                  <span
                    key={skill.id}
                    className="rounded-lg border border-[#7047EB]/15 bg-[#F8F9FF] px-2.5 py-1 text-xs font-medium text-[#17152B] transition duration-200 hover:border-[#3478F6] hover:text-[#7047EB] dark:border-purple-500/25 dark:bg-[#080d22]/90 dark:text-slate-200 dark:hover:border-cyan-400/60 dark:hover:text-cyan-300"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </SectionReveal>
      </div>
    </section>
  );
};
