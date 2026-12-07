import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Inbox,
  Mail,
  MailOpen,
  Reply,
  Search,
  Trash2,
} from "lucide-react";
import type { ContactMessage } from "../../types/portfolio";
import { SAAS_INPUT_CLASS } from "./AdminTypes";
import { EmptyState } from "./AdminUiPrimitives";

interface AdminMessagesTabProps {
  messages: ContactMessage[];
  onToggleRead: (msg: ContactMessage) => Promise<void>;
  onRequestDelete: (msg: ContactMessage) => void;
}

type FilterMode = "all" | "unread" | "read";

export const AdminMessagesTab: React.FC<AdminMessagesTabProps> = ({
  messages,
  onToggleRead,
  onRequestDelete,
}) => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterMode>("all");
  const [selectedId, setSelectedId] = useState<number | null>(
    messages[0]?.id ?? null
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      if (filter === "unread" && m.is_read) return false;
      if (filter === "read" && !m.is_read) return false;
      if (!q) return true;
      return (
        m.full_name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
      );
    });
  }, [messages, filter, search]);

  const activeMessage = useMemo(() => {
    if (filtered.length === 0) return null;
    return filtered.find((m) => m.id === selectedId) ?? filtered[0];
  }, [filtered, selectedId]);

  const unreadCount = useMemo(
    () => messages.filter((m) => !m.is_read).length,
    [messages]
  );

  if (messages.length === 0) {
    return (
      <EmptyState
        icon={<Inbox className="h-6 w-6" />}
        title="Your Inbox Is Empty"
        description="Messages submitted through your portfolio contact form will appear here for review."
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Search & Filter Toolbar */}
      <div className="saas-panel flex flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by sender, email, subject, or message..."
            className={`${SAAS_INPUT_CLASS} pl-10`}
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: `All (${messages.length})` },
              { id: "unread", label: `Unread (${unreadCount})` },
              { id: "read", label: `Read (${messages.length - unreadCount})` },
            ] as const
          ).map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" />}
          title="No Matching Messages"
          description="Try clearing your search query or switching the status filter."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Message List */}
          <div className="space-y-2.5 lg:col-span-5">
            {filtered.map((msg) => {
              const selected = activeMessage?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => setSelectedId(msg.id)}
                  className={`saas-panel w-full rounded-2xl p-4 text-left transition ${
                    selected
                      ? "border-indigo-500 ring-2 ring-indigo-500/20 dark:border-cyan-400 dark:ring-cyan-400/15"
                      : "hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          msg.is_read
                            ? "bg-slate-300 dark:bg-slate-700"
                            : "bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]"
                        }`}
                      />
                      <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {msg.full_name}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-slate-400">
                      {new Date(msg.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="mt-1 truncate text-xs font-medium text-indigo-600 dark:text-cyan-300">
                    {msg.subject}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                    {msg.message}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Message Detail View */}
          {activeMessage && (
            <div className="saas-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                          activeMessage.is_read
                            ? "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            : "bg-cyan-500/15 text-cyan-600 dark:text-cyan-300"
                        }`}
                      >
                        {activeMessage.is_read ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" /> Read
                          </>
                        ) : (
                          <>
                            <Clock className="h-3 w-3" /> Unread
                          </>
                        )}
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        {new Date(activeMessage.created_at).toLocaleString()}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-white">
                      {activeMessage.subject}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <Mail className="h-3.5 w-3.5 text-indigo-500 dark:text-cyan-400" />
                      <span className="font-semibold">
                        {activeMessage.full_name}
                      </span>
                      <span className="text-slate-400">·</span>
                      <a
                        href={`mailto:${activeMessage.email}`}
                        className="text-indigo-600 hover:underline dark:text-cyan-300"
                      >
                        {activeMessage.email}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="mt-6 rounded-xl border border-slate-200/80 bg-white/70 p-5 dark:border-slate-800 dark:bg-slate-950/60">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {activeMessage.message}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
                <a
                  href={`mailto:${activeMessage.email}?subject=${encodeURIComponent(
                    `Re: ${activeMessage.subject}`
                  )}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:opacity-95"
                >
                  <Reply className="h-3.5 w-3.5" />
                  Reply via Email
                </a>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void onToggleRead(activeMessage)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <MailOpen className="h-3.5 w-3.5" />
                    {activeMessage.is_read ? "Mark as Unread" : "Mark as Read"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestDelete(activeMessage)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
