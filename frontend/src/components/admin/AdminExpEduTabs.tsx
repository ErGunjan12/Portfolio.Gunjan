import React, { useState } from "react";
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Edit3,
  GraduationCap,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type {
  Education,
  EducationPayload,
  Experience,
  ExperiencePayload,
} from "../../types/portfolio";
import { SAAS_INPUT_CLASS } from "./AdminTypes";
import { EmptyState } from "./AdminUiPrimitives";

interface AdminExperienceTabProps {
  experience: Experience[];
  busy: boolean;
  onSaveExperience: (
    payload: ExperiencePayload,
    editingId: number | null
  ) => Promise<boolean>;
  onRequestDelete: (item: Experience) => void;
}

export const AdminExperienceTab: React.FC<AdminExperienceTabProps> = ({
  experience,
  busy,
  onSaveExperience,
  onRequestDelete,
}) => {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [duration, setDuration] = useState("");
  const [highlights, setHighlights] = useState("");
  const [displayOrder, setDisplayOrder] = useState(experience.length + 1);

  const resetForm = () => {
    setEditingId(null);
    setRole("");
    setCompany("");
    setLocation("");
    setDuration("");
    setHighlights("");
    setDisplayOrder(experience.length + 1);
  };

  const startEdit = (item: Experience) => {
    setEditingId(item.id);
    setRole(item.role);
    setCompany(item.company);
    setLocation(item.location || "");
    setDuration(item.duration);
    setHighlights(item.highlights.join("\n"));
    setDisplayOrder(item.display_order);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onSaveExperience(
      {
        role: role.trim(),
        company: company.trim(),
        location: location.trim() || null,
        duration: duration.trim(),
        highlights: highlights
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        display_order: Number(displayOrder) || 0,
      },
      editingId
    );
    if (ok) resetForm();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="saas-panel h-fit space-y-4 rounded-2xl p-6 lg:col-span-5"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {editingId ? "Edit Experience" : "Add Experience"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-cyan-300"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
          )}
        </div>

        <input
          required
          minLength={2}
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="Role (e.g. Intern)"
          className={SAAS_INPUT_CLASS}
        />
        <input
          required
          minLength={2}
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Company Name"
          className={SAAS_INPUT_CLASS}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (optional)"
            className={SAAS_INPUT_CLASS}
          />
          <input
            required
            minLength={2}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="Duration (e.g. Feb 2026 – Mar 2026)"
            className={SAAS_INPUT_CLASS}
          />
        </div>
        <textarea
          rows={4}
          value={highlights}
          onChange={(e) => setHighlights(e.target.value)}
          placeholder="Key responsibilities (one bullet per line)"
          className={SAAS_INPUT_CLASS}
        />
        <input
          type="number"
          min={0}
          value={displayOrder}
          onChange={(e) => setDisplayOrder(Number(e.target.value))}
          placeholder="Display order"
          className={SAAS_INPUT_CLASS}
        />

        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95 disabled:opacity-60"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          {editingId ? "Update Experience" : "Add Experience"}
        </button>
      </form>

      <div className="space-y-4 lg:col-span-7">
        {experience.length === 0 ? (
          <EmptyState
            icon={<Briefcase className="h-6 w-6" />}
            title="No Experience Entries"
            description="Add internships or work experience to build your career timeline."
          />
        ) : (
          <div className="relative space-y-5 pl-6 before:absolute before:bottom-3 before:left-2 before:top-3 before:w-0.5 before:bg-gradient-to-b before:from-purple-500 before:via-indigo-500 before:to-cyan-400">
            {experience.map((item) => (
              <div
                key={item.id}
                className="saas-panel saas-panel-hover relative rounded-2xl p-5"
              >
                <span className="absolute -left-[22px] top-6 h-3 w-3 rounded-full border-2 border-white bg-cyan-400 shadow dark:border-[#050816]" />
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {item.role} · {item.company}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 font-mono text-indigo-600 dark:text-cyan-300">
                        <Calendar className="h-3.5 w-3.5" />
                        {item.duration}
                      </span>
                      {item.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {item.location}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDelete(item)}
                      className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-600 dark:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {item.highlights.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {item.highlights.map((bullet, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500 dark:text-cyan-400" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface AdminEducationTabProps {
  education: Education[];
  busy: boolean;
  onSaveEducation: (
    payload: EducationPayload,
    editingId: number | null
  ) => Promise<boolean>;
  onRequestDelete: (item: Education) => void;
}

export const AdminEducationTab: React.FC<AdminEducationTabProps> = ({
  education,
  busy,
  onSaveEducation,
  onRequestDelete,
}) => {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [degree, setDegree] = useState("");
  const [institution, setInstitution] = useState("");
  const [duration, setDuration] = useState("");
  const [grade, setGrade] = useState("");
  const [description, setDescription] = useState("");
  const [displayOrder, setDisplayOrder] = useState(education.length + 1);

  const resetForm = () => {
    setEditingId(null);
    setDegree("");
    setInstitution("");
    setDuration("");
    setGrade("");
    setDescription("");
    setDisplayOrder(education.length + 1);
  };

  const startEdit = (item: Education) => {
    setEditingId(item.id);
    setDegree(item.degree);
    setInstitution(item.institution);
    setDuration(item.duration);
    setGrade(item.grade || "");
    setDescription(item.description || "");
    setDisplayOrder(item.display_order);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onSaveEducation(
      {
        degree: degree.trim(),
        institution: institution.trim(),
        duration: duration.trim(),
        grade: grade.trim() || null,
        description: description.trim() || null,
        display_order: Number(displayOrder) || 0,
      },
      editingId
    );
    if (ok) resetForm();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="saas-panel h-fit space-y-4 rounded-2xl p-6 lg:col-span-5"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {editingId ? "Edit Education" : "Add Education"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-cyan-300"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
          )}
        </div>

        <input
          required
          minLength={2}
          value={degree}
          onChange={(e) => setDegree(e.target.value)}
          placeholder="Degree (e.g. B.Tech — Information Technology)"
          className={SAAS_INPUT_CLASS}
        />
        <input
          required
          minLength={2}
          value={institution}
          onChange={(e) => setInstitution(e.target.value)}
          placeholder="Institution / University"
          className={SAAS_INPUT_CLASS}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            required
            minLength={2}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="Duration (e.g. Sep 2023 — Sep 2027)"
            className={SAAS_INPUT_CLASS}
          />
          <input
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            placeholder="Grade (e.g. CGPA: 8.21 / 10)"
            className={SAAS_INPUT_CLASS}
          />
        </div>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Academic coursework or focus (optional)"
          className={SAAS_INPUT_CLASS}
        />
        <input
          type="number"
          min={0}
          value={displayOrder}
          onChange={(e) => setDisplayOrder(Number(e.target.value))}
          placeholder="Display order"
          className={SAAS_INPUT_CLASS}
        />

        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95 disabled:opacity-60"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          {editingId ? "Update Education" : "Add Education"}
        </button>
      </form>

      <div className="space-y-4 lg:col-span-7">
        {education.length === 0 ? (
          <EmptyState
            icon={<GraduationCap className="h-6 w-6" />}
            title="No Education Entries"
            description="Add your degree, institution, and academic results."
          />
        ) : (
          <div className="relative space-y-5 pl-6 before:absolute before:bottom-3 before:left-2 before:top-3 before:w-0.5 before:bg-gradient-to-b before:from-blue-500 before:via-indigo-500 before:to-purple-500">
            {education.map((edu) => (
              <div
                key={edu.id}
                className="saas-panel saas-panel-hover relative rounded-2xl p-5"
              >
                <span className="absolute -left-[22px] top-6 h-3 w-3 rounded-full border-2 border-white bg-indigo-500 shadow dark:border-[#050816]" />
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {edu.degree}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-indigo-600 dark:text-cyan-300">
                      {edu.institution}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                        <Calendar className="h-3 w-3" />
                        {edu.duration}
                      </span>
                      {edu.grade && (
                        <span className="rounded-full bg-purple-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-purple-600 dark:text-purple-300">
                          {edu.grade}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(edu)}
                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDelete(edu)}
                      className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-600 dark:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {edu.description && (
                  <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {edu.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
