import { useCallback, useEffect, useState } from "react";
import { extractErrorMessage, portfolioApi } from "../services/api";
import type {
  Achievement,
  Education,
  Experience,
  Profile,
  Project,
  Skill,
} from "../types/portfolio";

export interface PortfolioState {
  profile: Profile | null;
  skills: Skill[];
  projects: Project[];
  experience: Experience[];
  education: Education[];
  achievements: Achievement[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function usePortfolioData(): PortfolioState {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [prof, sk, proj, exp, edu, ach] = await Promise.all([
        portfolioApi.getProfile(),
        portfolioApi.getSkills(),
        portfolioApi.getProjects(),
        portfolioApi.getExperience(),
        portfolioApi.getEducation(),
        portfolioApi.getAchievements(),
      ]);
      if (
        !prof ||
        typeof prof !== "object" ||
        !Array.isArray(sk) ||
        !Array.isArray(proj)
      ) {
        throw new Error(
          "Received unexpected response format from /api. Ensure VITE_API_BASE_URL or Vite /api proxy points to the FastAPI backend."
        );
      }
      setProfile(prof);
      setSkills(sk);
      setProjects(proj);
      setExperience(exp);
      setEducation(edu);
      setAchievements(ach);
    } catch (err) {
      setError(
        extractErrorMessage(
          err,
          "Unable to load portfolio data from the backend API."
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    profile,
    skills,
    projects,
    experience,
    education,
    achievements,
    loading,
    error,
    refresh,
  };
}
