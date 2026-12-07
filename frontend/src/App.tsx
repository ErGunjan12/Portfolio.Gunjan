import React from "react";
import { MotionConfig } from "framer-motion";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useAuth } from "./hooks/useAuth";
import { useTheme } from "./hooks/useTheme";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { AdminLoginPage } from "./pages/AdminLoginPage";
import { PortfolioPage } from "./pages/PortfolioPage";

export const App: React.FC = () => {
  const { admin, checking, error, login, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={<PortfolioPage theme={theme} onToggleTheme={toggleTheme} />}
          />
          <Route
            path="/admin/login"
            element={
              <AdminLoginPage
                admin={admin}
                error={error}
                onLogin={login}
                theme={theme}
                onToggleTheme={toggleTheme}
              />
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute admin={admin} checking={checking}>
                {admin && (
                  <AdminDashboardPage
                    admin={admin}
                    onLogout={logout}
                    theme={theme}
                    onToggleTheme={toggleTheme}
                  />
                )}
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
};

export default App;
