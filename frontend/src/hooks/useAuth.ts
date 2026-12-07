import { useCallback, useEffect, useState } from "react";
import { adminApi, extractErrorMessage, setAuthToken } from "../services/api";
import type { AdminUser } from "../types/portfolio";

export function useAuth() {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const checkSession = useCallback(async () => {
    setChecking(true);
    try {
      const user = await adminApi.me();
      setAdmin(user);
      setError(null);
    } catch {
      setAdmin(null);
      setAuthToken(null);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  const login = async (username: string, password: string): Promise<boolean> => {
    setError(null);
    try {
      const res = await adminApi.login(username, password);
      setAdmin(res.admin);
      return true;
    } catch (err) {
      setError(extractErrorMessage(err, "Invalid username or password."));
      return false;
    }
  };

  const logout = async (): Promise<void> => {
    await adminApi.logout();
    setAdmin(null);
  };

  return {
    admin,
    checking,
    error,
    login,
    logout,
    checkSession,
  };
}
