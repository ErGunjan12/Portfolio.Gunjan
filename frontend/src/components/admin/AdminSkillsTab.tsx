import React, { useMemo, useState } from "react";
import { Cpu, Edit3, Loader2, Plus, Trash2, X } from "lucide-react";
import type { Skill, SkillPayload } from "../../types/portfolio";
import { SAAS_INPUT_CLASS } from "./AdminTypes";
import { EmptyState } from "./AdminUiPrimitives";

interface AdminSkillsTabProps {
  skills: Skill[];
  busy: boolean;
  onSaveSkill: (
    payload: SkillPayload,
    editingId: number | null
  ) => Promise<boolean>;
  onRequestDelete: (skill: Skill) => void;
}

export const AdminSkillsTab: React.FC<AdminSkillsTabProps> = ({
  skills,
  busy,
  onSaveSkill,
  onRequestDelete,
}) => {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("AI / RAG");
  const [proficiency, setProficiency] = useState(85);
  const [displayOrder, setDisplayOrder] = useState(skills.length + 1);
  const [filterCat, setFilterCat] = useState("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(skills.map((s) => s.category)));
    return ["All", ...unique];
  }, [skills]);

  const grouped = useMemo(() => {
    const filtered =
      filterCat === "All"
        ? skills
        : skills.filter((s) => s.category === filterCat);
    const map = new Map<string, Skill[]>();
    for (const s of filtered) {
      const arr = map.get(s.category) ?? [];
      arr.push(s);
      map.set(s.category, arr);
    }
    return Array.from(map.entries());
  }, [skills, filterCat]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setCategory("AI / RAG");
    setProficiency(85);
    setDisplayOrder(skills.length + 1);
  };

  const startEdit = (s: Skill) => {
    setEditingId(s.id);
    setName(s.name);
    setCategory(s.category);
    setProficiency(s.proficiency);
    setDisplayOrder(s.display_order);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onSaveSkill(
      {
        name: name.trim(),
        category: category.trim(),
        proficiency: Number(proficiency),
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
            {editingId ? "Edit Skill" : "Add Skill"}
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
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Skill Name (e.g. PyTorch)"
          className={SAAS_INPUT_CLASS}
        />

        <input
          required
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category (e.g. AI / RAG, Backend)"
          className={SAAS_INPUT_CLASS}
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block font-mono text-[11px] uppercase text-slate-500 dark:text-slate-400">
              Proficiency (%)
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={proficiency}
              onChange={(e) => setProficiency(Number(e.target.value))}
              className={SAAS_INPUT_CLASS}
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[11px] uppercase text-slate-500 dark:text-slate-400">
              Order
            </label>
            <input
              type="number"
              min={0}
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className={SAAS_INPUT_CLASS}
            />
          </div>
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
          {editingId ? "Update Skill" : "Add Skill"}
        </button>
      </form>

      <div className="space-y-5 lg:col-span-8">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => {
            const active = filterCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {grouped.length === 0 ? (
          <EmptyState
            icon={<Cpu className="h-6 w-6" />}
            title="No Skills Found"
            description="Add technical skills to organize them by category."
          />
        ) : (
          grouped.map(([catName, items]) => (
            <div key={catName} className="saas-panel rounded-2xl p-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  {catName}
                </h3>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  {items.length}
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {items.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white/75 p-3.5 dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                          {s.name}
                        </span>
                        <span className="font-mono text-[11px] text-indigo-600 dark:text-cyan-300">
                          {s.proficiency}%
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-400"
                          style={{ width: `${s.proficiency}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(s)}
                        aria-label={`Edit ${s.name}`}
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestDelete(s)}
                        aria-label={`Delete ${s.name}`}
                        className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
