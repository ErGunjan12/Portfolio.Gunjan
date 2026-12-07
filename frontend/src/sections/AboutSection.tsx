import React from "react";
import { Mail, MapPin, User } from "lucide-react";
import { SectionReveal } from "../components/MotionPrimitives";
import type { Profile } from "../types/portfolio";

export const AboutSection: React.FC<{ profile: Profile | null }> = ({
  profile,
}) => {
  return (
    <section
      id="about"
      className="w-full border-y border-[#7047EB]/10 bg-white/85 transition-colors duration-300 dark:border-transparent dark:bg-transparent"
    >
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionReveal>
        <div className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-widest text-[#7047EB] dark:text-cyan-400">
          <User className="h-3.5 w-3.5" />
          01 / About
        </div>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#17152B] dark:text-white sm:text-4xl">
          Building Practical, Evaluation-Driven AI Systems
        </h2>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <div className="mono-surface aurora-gradient-border rounded-2xl p-6 sm:p-8 lg:col-span-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              {profile?.profile_image_url ? (
                <img
                  src={profile.profile_image_url}
                  alt={profile.full_name}
                  className="h-20 w-20 shrink-0 rounded-2xl border border-[#7047EB]/30 object-cover shadow-lg shadow-[#7047EB]/15 dark:border-purple-400/40 dark:shadow-purple-500/20"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7047EB] via-[#3478F6] to-[#06B6D4] font-display text-xl font-bold text-white shadow-lg shadow-[#7047EB]/25 dark:from-purple-600 dark:via-blue-600 dark:to-cyan-400">
                  GN
                </div>
              )}

              <div>
                <h3 className="font-display text-xl font-semibold text-[#17152B] dark:text-white">
                  {profile?.full_name || "Gunjan Nandeshwar"}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#7047EB] dark:text-cyan-300">
                  {profile?.title ||
                    "AI Engineer | Python Developer | RAG & Machine Learning Enthusiast"}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#475569] dark:text-slate-300 sm:text-base">
                  {profile?.summary}
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-4 border-t border-[#7047EB]/15 pt-6 dark:border-purple-500/20 sm:grid-cols-2">
              <div className="flex items-center gap-3 text-sm">
                <span className="rounded-lg border border-[#06B6D4]/25 bg-[#06B6D4]/10 p-2 text-[#06B6D4] dark:text-cyan-400">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-xs text-[#475569] dark:text-slate-400">
                    Location
                  </div>
                  <div className="font-medium text-[#17152B] dark:text-white">
                    {profile?.location || "Nagpur, Maharashtra, India"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <span className="rounded-lg border border-[#7047EB]/25 bg-[#7047EB]/10 p-2 text-[#7047EB] dark:text-purple-400">
                  <Mail className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-xs text-[#475569] dark:text-slate-400">
                    Email
                  </div>
                  <a
                    href={`mailto:${profile?.email || "gunjannandeshwar2005@gmail.com"}`}
                    className="break-all font-medium text-[#17152B] hover:text-[#7047EB] dark:text-white dark:hover:text-cyan-300"
                  >
                    {profile?.email || "gunjannandeshwar2005@gmail.com"}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:col-span-4">
            <div className="mono-surface mono-surface-hover rounded-2xl p-5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#7047EB] dark:text-purple-400">
                Focus 01
              </div>
              <h4 className="mt-1 font-display text-base font-semibold text-[#17152B] dark:text-white">
                Document Intelligence
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                Dual-engine extraction pipelines for medical lab reports,
                institutional accreditation records, and statutory compliance.
              </p>
            </div>

            <div className="mono-surface mono-surface-hover rounded-2xl p-5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#3478F6] dark:text-cyan-400">
                Focus 02
              </div>
              <h4 className="mt-1 font-display text-base font-semibold text-[#17152B] dark:text-white">
                Retrieval & Evaluation
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                End-to-end RAG workflows focused on structured extraction,
                reranking accuracy, and measurable output quality.
              </p>
            </div>

            <div className="mono-surface mono-surface-hover rounded-2xl p-5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#06B6D4] dark:text-pink-400">
                Focus 03
              </div>
              <h4 className="mt-1 font-display text-base font-semibold text-[#17152B] dark:text-white">
                Backend AI Systems
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                Reliable Python APIs backed by automated testing, regression
                validation, and clean data models.
              </p>
            </div>
          </div>
        </div>
      </SectionReveal>
      </div>
    </section>
  );
};
