import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Trophy } from "lucide-react";
import { AnimatedCounter, SectionReveal } from "../components/MotionPrimitives";
import type { Achievement } from "../types/portfolio";

export const AchievementsSection: React.FC<{ achievements: Achievement[] }> = ({
  achievements,
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="achievements"
      className="w-full bg-[#F4F1FF]/75 transition-colors duration-300 dark:bg-transparent"
    >
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionReveal>
        <div className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-widest text-[#7047EB] dark:text-cyan-400">
          <Trophy className="h-3.5 w-3.5" />
          06 / Achievements
        </div>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#17152B] dark:text-white sm:text-4xl">
          Recognitions & Milestones
        </h2>

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="mono-surface mono-surface-hover relative overflow-hidden rounded-2xl p-5">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#7047EB] to-[#3478F6] dark:from-purple-500 dark:to-blue-500" />
            <div className="aurora-text font-display text-3xl font-bold tracking-tight">
              Top <AnimatedCounter target={5} />
            </div>
            <div className="mt-1 text-xs text-[#475569] dark:text-slate-400">
              SIH 2025 Grand Finale (500+ Teams)
            </div>
          </div>
          <div className="mono-surface mono-surface-hover relative overflow-hidden rounded-2xl p-5">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#3478F6] to-[#06B6D4] dark:from-blue-500 dark:to-cyan-400" />
            <div className="aurora-text font-display text-3xl font-bold tracking-tight">
              <AnimatedCounter target={11} suffix="+" />
            </div>
            <div className="mt-1 text-xs text-[#475569] dark:text-slate-400">
              National Competition Wins
            </div>
          </div>
          <div className="mono-surface mono-surface-hover relative overflow-hidden rounded-2xl p-5">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#06B6D4] to-[#7047EB] dark:from-cyan-400 dark:to-purple-500" />
            <div className="aurora-text font-display text-3xl font-bold tracking-tight">
              <AnimatedCounter target={500} suffix="+" />
            </div>
            <div className="mt-1 text-xs text-[#475569] dark:text-slate-400">
              Competing Teams at SIH 2025
            </div>
          </div>
          <div className="mono-surface mono-surface-hover relative overflow-hidden rounded-2xl p-5">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#7047EB] to-[#06B6D4] dark:from-pink-500 dark:to-purple-500" />
            <div className="aurora-text font-display text-3xl font-bold tracking-tight">
              <AnimatedCounter target={8.21} decimals={2} />
            </div>
            <div className="mt-1 text-xs text-[#475569] dark:text-slate-400">
              B.Tech IT CGPA / 10
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{
                duration: 0.35,
                delay: prefersReduced ? 0 : idx * 0.05,
              }}
              className="mono-surface mono-surface-hover flex flex-col rounded-2xl p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-[#7047EB]/25 bg-[#F4F1FF] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#7047EB] dark:border-cyan-400/30 dark:bg-cyan-400/10 dark:text-cyan-300">
                  {item.category}
                </span>
                <span className="font-mono text-xs text-[#475569] dark:text-slate-400">
                  {item.year}
                </span>
              </div>

              <h3 className="mt-3 font-display text-base font-bold text-[#17152B] dark:text-white">
                {item.title}
              </h3>

              <p className="mt-2 flex-1 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                {item.description}
              </p>

              {item.highlight_metric && (
                <div className="mt-4 border-t border-[#7047EB]/15 pt-3 font-mono text-xs font-semibold text-[#3478F6] dark:border-purple-500/20 dark:text-pink-300">
                  {item.highlight_metric}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </SectionReveal>
      </div>
    </section>
  );
};
