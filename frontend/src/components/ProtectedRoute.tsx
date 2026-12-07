import React from "react";
import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import type { AdminUser } from "../types/portfolio";

interface ProtectedRouteProps {
  admin: AdminUser | null;
  checking: boolean;
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  admin,
  checking,
  children,
}) => {
  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-zinc-700 dark:bg-black dark:text-zinc-300">
        <div className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-950">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm font-medium">
            Verifying administrator session...
          </span>
        </div>
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
};
