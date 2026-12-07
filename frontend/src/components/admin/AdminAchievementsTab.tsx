import React, { useState } from "react";
import { Edit3, Loader2, Plus, Trash2, Trophy, X } from "lucide-react";
import type { Achievement, AchievementPayload } from "../../types/portfolio";
import { SAAS_INPUT_CLASS } from "./AdminTypes";
import { EmptyState } from "./AdminUiPrimitives";

interface AdminAchievementsTabProps {
  achievements: Achievement[];
  busy: boolean;
  onSaveAchievement: (
    payload: AchievementPayload,
    editingId: number | null
  ) => Promise<boolean>;
  onRequestDelete: (item: Achievement) => void;
}

export const AdminAchievementsTab: React.FC<AdminAchievementsTabProps> = ({
  achievements,
  busy,
  onSaveAchievement,
  onRequestDelete,
}) => {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Hackathon");
  const [year, setYear] = useState("2026");
  const [highlightMetric, setHighlightMetric] = useState("");
  const [displayOrder, setDisplayOrder] = useState(achievements.length + 1);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setCategory("Hackathon");
    setYear("2026");
    setHighlightMetric("");
    setDisplayOrder(achievements.length + 1);
  };

  const startEdit = (a: Achievement) => {
    setEditingId(a.id);
    setTitle(a.title);
    setDescription(a.description);
    setCategory(a.category);
    setYear(a.year);
    setHighlightMetric(a.highlight_metric || "");
    setDisplayOrder(a.display_order);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onSaveAchievement(
      {
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        year: year.trim(),
        highlight_metric: highlightMetric.trim() || null,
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
        className="saas-panel h-fit space-y-4 rounded-2xl p-6 lg:col-span-4"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {editingId ? "Edit Achievement" : "Add Achievement"}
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
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Achievement Title"
          className={SAAS_INPUT_CLASS}
        />

        <textarea
          required
          minLength={5}
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description..."
          className={SAAS_INPUT_CLASS}
        />

        <div className="grid grid-cols-2 gap-3">
          <input
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category"
            className={SAAS_INPUT_CLASS}
          />
          <input
            required
            value={year}
            onChange={(e) => setYear(e.target.value)}
            placeholder="Year"
            className={SAAS_INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <input
            value={highlightMetric}
            onChange={(e) => setHighlightMetric(e.target.value)}
            placeholder="Highlight Metric"
            className={SAAS_INPUT_CLASS}
          />
          <input
            type="number"
            min={0}
            value={displayOrder}
            onChange={(e) => setDisplayOrder(Number(e.target.value))}
            placeholder="Order"
            className={SAAS_INPUT_CLASS}
          />
        </div>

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
          {editingId ? "Update Achievement" : "Add Achievement"}
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
        {achievements.length === 0 ? (
          <div className="sm:col-span-2">
            <EmptyState
              icon={<Trophy className="h-6 w-6" />}
              title="No Achievements Found"
              description="Add hackathon awards, patents, or recognitions."
            />
          </div>
        ) : (
          achievements.map((a) => (
            <div
              key={a.id}
              className="saas-panel saas-panel-hover flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-600 dark:bg-cyan-400/10 dark:text-cyan-300">
                    {a.category}
                  </span>
                  <span className="font-mono text-xs text-slate-400">
                    {a.year}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-sm font-bold text-slate-900 dark:text-white">
                  {a.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {a.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-800">
                <span className="font-mono text-[11px] font-semibold text-purple-600 dark:text-purple-300">
                  {a.highlight_metric || `#${a.display_order}`}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => startEdit(a)}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestDelete(a)}
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-600 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
