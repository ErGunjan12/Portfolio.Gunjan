import React from "react";
import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { NeuralBackground } from "../components/NeuralBackground";
import { usePortfolioData } from "../hooks/usePortfolioData";
import type { ThemeMode } from "../hooks/useTheme";
import { AboutSection } from "../sections/AboutSection";
import { AchievementsSection } from "../sections/AchievementsSection";
import { ContactSection } from "../sections/ContactSection";
import { EducationSection } from "../sections/EducationSection";
import { ExperienceSection } from "../sections/ExperienceSection";
import { HeroSection } from "../sections/HeroSection";
import { ProjectsSection } from "../sections/ProjectsSection";
import { SkillsSection } from "../sections/SkillsSection";

interface PortfolioPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export const PortfolioPage: React.FC<PortfolioPageProps> = ({
  theme,
  onToggleTheme,
}) => {
  const {
    profile,
    skills,
    projects,
    experience,
    education,
    achievements,
    loading,
    error,
    refresh,
  } = usePortfolioData();

  if (loading) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#F8F9FF] text-[#475569] dark:bg-[#040714] dark:text-slate-300">
        <NeuralBackground />
        <Loader2 className="h-7 w-7 animate-spin text-[#7047EB] dark:text-cyan-400" />
        <p className="mt-4 font-mono text-xs uppercase tracking-widest text-[#7047EB] dark:text-cyan-300">
          Loading portfolio...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#F8F9FF] px-4 text-[#17152B] dark:bg-[#040714] dark:text-slate-200">
        <NeuralBackground />
        <div className="mono-surface aurora-gradient-border max-w-md rounded-2xl p-8 text-center">
          <AlertTriangle className="mx-auto h-9 w-9 text-[#7047EB] dark:text-pink-400" />
          <h1 className="mt-4 font-display text-xl font-bold text-[#17152B] dark:text-white">
            Backend Connection Unavailable
          </h1>
          <p className="mt-2 text-sm text-[#475569] dark:text-slate-300">
            {error}
          </p>
          <button
            type="button"
            onClick={() => void refresh()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7047EB] via-[#3478F6] to-[#06B6D4] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#7047EB]/25 transition hover:opacity-95 dark:from-purple-600 dark:via-blue-600 dark:to-cyan-500"
          >
            <RefreshCw className="h-4 w-4" />
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <NeuralBackground />
      <Navbar
        fullName={profile?.full_name}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />
      <main>
        <HeroSection profile={profile} />
        <AboutSection profile={profile} />
        <SkillsSection skills={skills} />
        <ExperienceSection experience={experience} />
        <ProjectsSection projects={projects} />
        <EducationSection education={education} />
        <AchievementsSection achievements={achievements} />
        <ContactSection profile={profile} />
      </main>
      <Footer profile={profile} />
    </div>
  );
};
