import React, { useEffect, useState } from "react";
import { FileText, Loader2, RotateCcw, Save, Upload, UserCog } from "lucide-react";
import type { Profile, ProfileUpdatePayload } from "../../types/portfolio";
import { SAAS_INPUT_CLASS } from "./AdminTypes";

interface AdminProfileTabProps {
  profile: Profile | null;
  busy: boolean;
  onSaveProfile: (payload: ProfileUpdatePayload) => Promise<void>;
  onUploadResume: (file: File) => Promise<void>;
  onUploadProfileImage: (file: File) => Promise<void>;
}

export const AdminProfileTab: React.FC<AdminProfileTabProps> = ({
  profile,
  busy,
  onSaveProfile,
  onUploadResume,
  onUploadProfileImage,
}) => {
  const [fullName, setFullName] = useState("");
  const [heroHeading, setHeroHeading] = useState("");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [location, setLocation] = useState("");
  const [email, setEmail] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");

  const syncFromProfile = (prof: Profile | null) => {
    if (!prof) return;
    setFullName(prof.full_name);
    setHeroHeading(prof.hero_heading);
    setTitle(prof.title);
    setSummary(prof.summary);
    setLocation(prof.location);
    setEmail(prof.email);
    setLinkedinUrl(prof.linkedin_url || "");
    setGithubUrl(prof.github_url || "");
  };

  useEffect(() => {
    syncFromProfile(profile);
  }, [profile]);

  if (!profile) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveProfile({
      full_name: fullName.trim(),
      hero_heading: heroHeading.trim(),
      title: title.trim(),
      summary: summary.trim(),
      location: location.trim(),
      email: email.trim(),
      linkedin_url: linkedinUrl.trim() || null,
      github_url: githubUrl.trim() || null,
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="saas-panel space-y-5 rounded-2xl p-6 lg:col-span-7"
      >
        <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4 dark:border-slate-800">
          <UserCog className="h-5 w-5 text-indigo-500 dark:text-cyan-400" />
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Profile Information
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Public hero, biography, email, and social links
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Full Name
            </label>
            <input
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Gunjan Nandeshwar"
              className={SAAS_INPUT_CLASS}
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Hero Heading
            </label>
            <input
              required
              minLength={2}
              value={heroHeading}
              onChange={(e) => setHeroHeading(e.target.value)}
              placeholder="Hi, I'm Gunjan Nandeshwar"
              className={SAAS_INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Professional Title
          </label>
          <input
            required
            minLength={2}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="AI Engineer | Python Developer | RAG & Machine Learning Enthusiast"
            className={SAAS_INPUT_CLASS}
          />
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Summary
          </label>
          <textarea
            required
            minLength={10}
            rows={4}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Professional summary..."
            className={SAAS_INPUT_CLASS}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Location
            </label>
            <input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Nagpur, Maharashtra, India"
              className={SAAS_INPUT_CLASS}
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Public Contact Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="gunjannandeshwar2005@gmail.com"
              className={SAAS_INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              GitHub URL
            </label>
            <input
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/..."
              className={SAAS_INPUT_CLASS}
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              LinkedIn URL
            </label>
            <input
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/..."
              className={SAAS_INPUT_CLASS}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95 disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Changes
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => syncFromProfile(profile)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Cancel
          </button>
        </div>
      </form>

      <div className="space-y-5 lg:col-span-5">
        <div className="saas-panel rounded-2xl p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500/20 to-indigo-500/20 text-indigo-600 dark:text-cyan-400">
              <FileText className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Resume PDF Storage
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Bucket: resumes (max 5 MB PDF)
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-white/70 px-3.5 py-2.5 font-mono text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
            Active file: {profile.resume_filename || "Not uploaded yet"}
          </div>

          <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-4 py-2.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-500/20 dark:border-cyan-400/30 dark:bg-cyan-400/10 dark:text-cyan-300">
            <Upload className="h-4 w-4" />
            Upload / Replace Resume PDF
            <input
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void onUploadResume(file);
              }}
            />
          </label>
        </div>

        <div className="saas-panel rounded-2xl p-6">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Profile Avatar
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Bucket: profile-images (PNG, JPEG, WEBP)
          </p>
          {profile.profile_image_url && (
            <img
              src={profile.profile_image_url}
              alt={profile.full_name}
              className="mt-4 h-20 w-20 rounded-2xl border border-slate-200 object-cover dark:border-slate-700"
            />
          )}
          <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-purple-500/40 bg-purple-500/10 px-4 py-2.5 text-xs font-semibold text-purple-700 transition hover:bg-purple-500/20 dark:text-purple-300">
            <Upload className="h-4 w-4" />
            Upload Profile Photo
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void onUploadProfileImage(file);
              }}
            />
          </label>
        </div>
      </div>
    </div>
  );
};
