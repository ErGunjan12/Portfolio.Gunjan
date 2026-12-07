import React from "react";
import { Github, Linkedin, Mail, MapPin } from "lucide-react";
import type { Profile } from "../types/portfolio";

export const Footer: React.FC<{ profile: Profile | null }> = ({ profile }) => {
  return (
    <footer className="border-t border-[#7047EB]/15 bg-white/90 py-10 transition-colors duration-300 dark:border-purple-500/20 dark:bg-[#040714]/90">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
        <div className="text-center sm:text-left">
          <p className="font-display text-sm font-semibold text-[#17152B] dark:text-white">
            {profile?.full_name || "Gunjan Nandeshwar"}
          </p>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-[#475569] dark:text-slate-400 sm:justify-start">
            <MapPin className="h-3.5 w-3.5 text-[#06B6D4] dark:text-cyan-400" />
            {profile?.location || "Nagpur, Maharashtra, India"}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {profile?.github_url && (
            <a
              href={profile.github_url}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="rounded-lg border border-[#7047EB]/20 bg-[#F8F9FF] p-2 text-[#7047EB] transition duration-200 hover:border-[#7047EB] hover:bg-[#7047EB]/10 dark:border-purple-500/25 dark:bg-[#0a1026]/80 dark:text-slate-300 dark:hover:border-cyan-400/60 dark:hover:text-cyan-300"
            >
              <Github className="h-4 w-4" />
            </a>
          )}
          {profile?.linkedin_url && (
            <a
              href={profile.linkedin_url}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="rounded-lg border border-[#3478F6]/20 bg-[#F8F9FF] p-2 text-[#3478F6] transition duration-200 hover:border-[#3478F6] hover:bg-[#3478F6]/10 dark:border-purple-500/25 dark:bg-[#0a1026]/80 dark:text-slate-300 dark:hover:border-cyan-400/60 dark:hover:text-cyan-300"
            >
              <Linkedin className="h-4 w-4" />
            </a>
          )}
          {profile?.email && (
            <a
              href={`mailto:${profile.email}`}
              aria-label="Email"
              className="rounded-lg border border-[#7047EB]/20 bg-[#F8F9FF] p-2 text-[#7047EB] transition duration-200 hover:border-[#06B6D4] hover:text-[#06B6D4] dark:border-purple-500/25 dark:bg-[#0a1026]/80 dark:text-slate-300 dark:hover:border-cyan-400/60 dark:hover:text-cyan-300"
            >
              <Mail className="h-4 w-4" />
            </a>
          )}
        </div>

        <p className="text-xs text-[#475569] dark:text-slate-400">
          © {new Date().getFullYear()} {profile?.full_name || "Gunjan Nandeshwar"}
        </p>
      </div>
    </footer>
  );
};
