import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Download,
  Github,
  Linkedin,
  Loader2,
  MapPin,
} from "lucide-react";
import { extractErrorMessage, portfolioApi } from "../services/api";
import type { Profile } from "../types/portfolio";

interface HeroSectionProps {
  profile: Profile | null;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ profile }) => {
  const prefersReduced = useReducedMotion();
  const [downloading, setDownloading] = useState(false);
  const [resumeNotice, setResumeNotice] = useState<string | null>(null);

  const handleDownloadResume = async () => {
    setDownloading(true);
    setResumeNotice(null);
    try {
      const { blob, filename } = await portfolioApi.downloadResumeFile();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch (err) {
      if (err instanceof Error && err.message && !("isAxiosError" in err)) {
        setResumeNotice(err.message);
      } else {
        setResumeNotice(
          extractErrorMessage(
            err,
            "Resume PDF is not uploaded yet. Upload via Admin Dashboard."
          )
        );
      }
    } finally {
      setDownloading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: prefersReduced ? 0 : 0.08 },
    },
  };

  const itemVariants = {
    hidden: prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <section
      id="home"
      className="relative w-full bg-[#F8F9FF]/70 transition-colors duration-300 dark:bg-transparent"
    >
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6 sm:pt-24 lg:px-8 lg:pb-32">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-8"
        >
          <motion.div variants={itemVariants}>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#7047EB]/25 bg-white px-3.5 py-1.5 font-mono text-xs font-medium text-[#7047EB] shadow-sm shadow-[#7047EB]/10 dark:border-cyan-400/30 dark:bg-[#0a1128]/80 dark:text-cyan-300">
              <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#7047EB] to-[#06B6D4] shadow-[0_0_8px_rgba(6,182,212,0.75)] dark:from-purple-400 dark:to-cyan-400" />
              Available for AI & Backend Engineering
            </span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="mt-7 font-display text-4xl font-bold tracking-tight text-[#17152B] dark:text-white sm:text-6xl lg:text-[4rem] lg:leading-[1.06]"
          >
            {profile?.hero_heading || "Hi, I'm Gunjan Nandeshwar"}
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="aurora-text mt-5 font-display text-lg font-semibold tracking-tight sm:text-2xl"
          >
            {profile?.title ||
              "AI Engineer | Python Developer | RAG & Machine Learning Enthusiast"}
          </motion.p>

          <motion.p
            variants={itemVariants}
            className="mt-5 max-w-2xl text-base leading-relaxed text-[#475569] dark:text-slate-300 sm:text-lg"
          >
            {profile?.summary}
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="mt-5 flex items-center gap-2 text-sm text-[#475569] dark:text-slate-400"
          >
            <MapPin className="h-4 w-4 text-[#06B6D4] dark:text-cyan-400" />
            <span>{profile?.location || "Nagpur, Maharashtra, India"}</span>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7047EB] via-[#3478F6] to-[#06B6D4] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#7047EB]/25 transition duration-300 hover:scale-[1.02] hover:shadow-[#3478F6]/35 dark:from-purple-600 dark:via-blue-600 dark:to-cyan-500"
            >
              View Projects
              <ArrowRight className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={handleDownloadResume}
              disabled={downloading}
              className="inline-flex items-center gap-2 rounded-xl border border-[#7047EB]/25 bg-white px-5 py-3 text-sm font-semibold text-[#17152B] shadow-sm transition duration-200 hover:border-[#7047EB] hover:text-[#7047EB] dark:border-purple-400/30 dark:bg-[#0a1128]/80 dark:text-slate-100 dark:hover:border-cyan-400/70 dark:hover:text-cyan-300 disabled:opacity-60"
            >
              {downloading ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#7047EB] dark:text-cyan-400" />
              ) : (
                <Download className="h-4 w-4 text-[#7047EB] dark:text-cyan-400" />
              )}
              Download Resume
            </button>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-xl border border-transparent px-4 py-3 text-sm font-semibold text-[#475569] transition duration-200 hover:text-[#7047EB] dark:text-slate-300 dark:hover:text-pink-300"
            >
              Contact Me
            </a>
          </motion.div>

          {resumeNotice && (
            <div className="mt-4 max-w-lg rounded-xl border border-[#7047EB]/25 bg-white px-4 py-2.5 text-xs text-[#17152B] shadow-sm dark:border-cyan-400/30 dark:bg-[#0b122b]/90 dark:text-cyan-200">
              {resumeNotice}
            </div>
          )}

          <motion.div
            variants={itemVariants}
            className="mt-8 flex flex-wrap items-center gap-5 border-t border-[#7047EB]/15 pt-6 dark:border-purple-500/20"
          >
            {profile?.github_url && (
              <a
                href={profile.github_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[#475569] transition hover:text-[#7047EB] dark:text-slate-400 dark:hover:text-cyan-300"
              >
                <Github className="h-4 w-4 text-[#7047EB] dark:text-purple-400" />
                github.com/gunjannan2005
              </a>
            )}
            {profile?.linkedin_url && (
              <a
                href={profile.linkedin_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[#475569] transition hover:text-[#3478F6] dark:text-slate-400 dark:hover:text-cyan-300"
              >
                <Linkedin className="h-4 w-4 text-[#3478F6] dark:text-cyan-400" />
                linkedin.com/in/gunjannandeshwar
              </a>
            )}
          </motion.div>
        </motion.div>

        <div className="relative hidden lg:col-span-4 lg:flex lg:items-center lg:justify-center">
          <motion.div
            animate={prefersReduced ? undefined : { y: [-6, 6, -6] }}
            transition={
              prefersReduced
                ? undefined
                : { duration: 6, repeat: Infinity, ease: "easeInOut" }
            }
            className="relative flex h-80 w-80 items-center justify-center"
          >
            <div className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-[#7047EB]/15 via-[#06B6D4]/15 to-[#3478F6]/15 blur-2xl dark:from-purple-500/20 dark:via-cyan-400/15 dark:to-pink-500/20" />
            <div className="absolute inset-0 rounded-full border border-[#7047EB]/20 dark:border-purple-400/25" />
            <div className="absolute inset-6 rounded-full border border-dashed border-[#06B6D4]/35 dark:border-cyan-400/35" />
            <div className="mono-surface aurora-gradient-border relative w-60 rounded-2xl p-6 shadow-xl">
              <div className="font-mono text-[11px] uppercase tracking-widest text-[#7047EB] dark:text-cyan-400">
                Highlights
              </div>
              <div className="mt-4 space-y-3.5">
                <div className="flex items-baseline justify-between border-b border-[#7047EB]/15 pb-2.5 dark:border-purple-500/20">
                  <span className="text-xs text-[#475569] dark:text-slate-400">
                    SIH 2025 Finale
                  </span>
                  <span className="font-display text-sm font-bold text-[#17152B] dark:text-white">
                    Top 5 / 500+
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-b border-[#7047EB]/15 pb-2.5 dark:border-purple-500/20">
                  <span className="text-xs text-[#475569] dark:text-slate-400">
                    PIC 2025
                  </span>
                  <span className="font-display text-sm font-bold text-[#3478F6] dark:text-cyan-300">
                    State Winner
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-b border-[#7047EB]/15 pb-2.5 dark:border-purple-500/20">
                  <span className="text-xs text-[#475569] dark:text-slate-400">
                    Competition Wins
                  </span>
                  <span className="font-display text-sm font-bold text-[#7047EB] dark:text-purple-300">
                    11+
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-[#475569] dark:text-slate-400">
                    B.Tech IT CGPA
                  </span>
                  <span className="font-display text-sm font-bold text-[#06B6D4] dark:text-pink-300">
                    8.21 / 10
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      </div>
    </section>
  );
};
