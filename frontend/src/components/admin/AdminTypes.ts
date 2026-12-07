export type AdminTabId =
  | "overview"
  | "profile"
  | "skills"
  | "projects"
  | "experience"
  | "education"
  | "achievements"
  | "messages"
  | "settings";

export interface ToastItem {
  id: string;
  type: "success" | "error" | "info";
  title: string;
  message: string;
}

export interface ConfirmState {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void> | void;
}

export const SAAS_INPUT_CLASS =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-[#080d1e]/90 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-cyan-400 dark:focus:ring-cyan-400/15";
