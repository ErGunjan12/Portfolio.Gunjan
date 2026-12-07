import React, { useState } from "react";
import { Menu, Moon, ShieldCheck, Sun, X } from "lucide-react";
import { Link } from "react-router-dom";
import type { ThemeMode } from "../hooks/useTheme";

const NAV_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Education", href: "#education" },
  { label: "Achievements", href: "#achievements" },
  { label: "Contact", href: "#contact" },
];

interface NavbarProps {
  fullName?: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  fullName = "Gunjan Nandeshwar",
  theme,
  onToggleTheme,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#7047EB]/15 bg-[#F8F9FF]/85 backdrop-blur-xl transition-colors duration-300 dark:border-purple-500/20 dark:bg-[#040714]/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <a
          href="#home"
          className="group flex items-center gap-2.5 font-display text-base font-semibold tracking-tight text-[#17152B] dark:text-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#7047EB] via-[#3478F6] to-[#06B6D4] font-mono text-xs font-bold text-white shadow-md shadow-[#7047EB]/25 transition duration-300 group-hover:scale-105 group-hover:shadow-[#06B6D4]/35 dark:from-purple-600 dark:via-blue-600 dark:to-cyan-400">
            GN
          </span>
          <span className="hidden sm:inline">{fullName}</span>
        </a>

        <nav className="hidden items-center gap-0.5 lg:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-1.5 text-xs font-medium tracking-wide text-[#475569] transition-colors duration-200 hover:bg-[#7047EB]/10 hover:text-[#7047EB] dark:text-slate-300 dark:hover:bg-purple-500/15 dark:hover:text-cyan-300"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            title={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#7047EB]/20 bg-white text-[#17152B] shadow-sm transition duration-200 hover:border-[#7047EB] hover:text-[#7047EB] dark:border-purple-500/25 dark:bg-[#0a1026]/80 dark:text-slate-300 dark:hover:border-cyan-400/60 dark:hover:text-cyan-300"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#7047EB]/25 bg-[#7047EB]/10 px-3 py-1.5 text-xs font-semibold text-[#7047EB] transition duration-200 hover:border-[#3478F6]/60 hover:bg-gradient-to-r hover:from-[#7047EB]/15 hover:to-[#3478F6]/15 dark:border-purple-400/30 dark:bg-purple-500/15 dark:text-cyan-200 dark:hover:border-cyan-400/60"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#7047EB]/20 bg-white text-[#17152B] hover:bg-[#7047EB]/10 dark:border-purple-500/25 dark:bg-[#0a1026]/80 dark:text-slate-300 dark:hover:bg-purple-500/15 lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="border-t border-[#7047EB]/15 bg-white/95 px-4 py-3 dark:border-purple-500/20 dark:bg-[#060a1c]/95 lg:hidden">
          <div className="grid grid-cols-2 gap-1.5">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#475569] hover:bg-[#7047EB]/10 hover:text-[#7047EB] dark:text-slate-300 dark:hover:bg-purple-500/15 dark:hover:text-cyan-300"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};
