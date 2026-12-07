import axios, { AxiosError } from "axios";
import type {
  Achievement,
  AchievementPayload,
  AdminLoginResponse,
  AdminOverview,
  AdminUser,
  ContactCreateResponse,
  ContactMessage,
  ContactPayload,
  Education,
  EducationPayload,
  Experience,
  ExperiencePayload,
  Profile,
  ProfileUpdatePayload,
  Project,
  ProjectPayload,
  ResumeDownloadResponse,
  Skill,
  SkillPayload,
  UploadResult,
} from "../types/portfolio";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "") || "/api";

const TOKEN_SESSION_KEY = "gunjan_portfolio_admin_token";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(TOKEN_SESSION_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function setAuthToken(token: string | null): void {
  if (token) {
    sessionStorage.setItem(TOKEN_SESSION_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_SESSION_KEY);
  }
}

export function extractErrorMessage(err: unknown, fallback = "Something went wrong."): string {
  if (axios.isAxiosError(err)) {
    const axiosErr = err as AxiosError<{ detail?: string | Array<{ msg?: string }> }>;
    const detail = axiosErr.response?.data?.detail;
    if (typeof detail === "string") {
      return detail;
    }
    if (Array.isArray(detail) && detail.length > 0) {
      return detail.map((item) => item.msg || "Validation error").join("; ");
    }
    if (axiosErr.message) {
      return axiosErr.message;
    }
  }
  return fallback;
}

// ---------------- Public Portfolio APIs ----------------

export const portfolioApi = {
  getProfile: async (): Promise<Profile> => {
    const { data } = await apiClient.get<Profile>("/profile");
    return data;
  },
  getSkills: async (): Promise<Skill[]> => {
    const { data } = await apiClient.get<Skill[]>("/skills");
    return data;
  },
  getProjects: async (): Promise<Project[]> => {
    const { data } = await apiClient.get<Project[]>("/projects");
    return data;
  },
  getExperience: async (): Promise<Experience[]> => {
    const { data } = await apiClient.get<Experience[]>("/experience");
    return data;
  },
  getEducation: async (): Promise<Education[]> => {
    const { data } = await apiClient.get<Education[]>("/education");
    return data;
  },
  getAchievements: async (): Promise<Achievement[]> => {
    const { data } = await apiClient.get<Achievement[]>("/achievements");
    return data;
  },
  getResumeDownload: async (): Promise<ResumeDownloadResponse> => {
    const { data } = await apiClient.get<ResumeDownloadResponse>("/resume/download");
    return data;
  },
  downloadResumeFile: async (): Promise<{ blob: Blob; filename: string }> => {
    try {
      const response = await apiClient.get<Blob>("/resume/file", {
        responseType: "blob",
        headers: { "Cache-Control": "no-cache" },
      });
      const disposition = String(response.headers["content-disposition"] || "");
      const match = disposition.match(/filename="?([^"]+)"?/i);
      const filename = match?.[1] || "Gunjan_Nandeshwar_Resume.pdf";
      return { blob: response.data, filename };
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data instanceof Blob) {
        try {
          const text = await err.response.data.text();
          const parsed = JSON.parse(text) as { detail?: string };
          if (parsed.detail) {
            throw new Error(parsed.detail);
          }
        } catch (parseErr) {
          if (parseErr instanceof Error && parseErr.message !== "Unexpected token") {
            throw parseErr;
          }
        }
      }
      throw err;
    }
  },
  submitContact: async (payload: ContactPayload): Promise<ContactCreateResponse> => {
    const { data } = await apiClient.post<ContactCreateResponse>("/contact", payload);
    return data;
  },
};

// ---------------- Admin APIs ----------------

export const adminApi = {
  login: async (username: string, password: string): Promise<AdminLoginResponse> => {
    const { data } = await apiClient.post<AdminLoginResponse>("/admin/login", {
      username,
      password,
    });
    setAuthToken(data.access_token);
    return data;
  },
  logout: async (): Promise<void> => {
    try {
      await apiClient.post("/admin/logout");
    } finally {
      setAuthToken(null);
    }
  },
  me: async (): Promise<AdminUser> => {
    const { data } = await apiClient.get<AdminUser>("/admin/me");
    return data;
  },
  overview: async (): Promise<AdminOverview> => {
    const { data } = await apiClient.get<AdminOverview>("/admin/overview");
    return data;
  },
  updateProfile: async (payload: ProfileUpdatePayload): Promise<Profile> => {
    const { data } = await apiClient.put<Profile>("/admin/profile", payload);
    return data;
  },

  // Contact messages
  listMessages: async (): Promise<ContactMessage[]> => {
    const { data } = await apiClient.get<ContactMessage[]>("/contact");
    return data;
  },
  markMessageRead: async (id: number, is_read: boolean): Promise<ContactMessage> => {
    const { data } = await apiClient.patch<ContactMessage>(`/contact/${id}/read`, {
      is_read,
    });
    return data;
  },
  deleteMessage: async (id: number): Promise<void> => {
    await apiClient.delete(`/contact/${id}`);
  },

  // Projects
  createProject: async (payload: ProjectPayload): Promise<Project> => {
    const { data } = await apiClient.post<Project>("/admin/projects", payload);
    return data;
  },
  updateProject: async (
    id: number,
    payload: Partial<ProjectPayload>
  ): Promise<Project> => {
    const { data } = await apiClient.put<Project>(`/admin/projects/${id}`, payload);
    return data;
  },
  deleteProject: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/projects/${id}`);
  },

  // Skills
  createSkill: async (payload: SkillPayload): Promise<Skill> => {
    const { data } = await apiClient.post<Skill>("/admin/skills", payload);
    return data;
  },
  updateSkill: async (id: number, payload: Partial<SkillPayload>): Promise<Skill> => {
    const { data } = await apiClient.put<Skill>(`/admin/skills/${id}`, payload);
    return data;
  },
  deleteSkill: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/skills/${id}`);
  },

  // Achievements
  createAchievement: async (payload: AchievementPayload): Promise<Achievement> => {
    const { data } = await apiClient.post<Achievement>("/admin/achievements", payload);
    return data;
  },
  updateAchievement: async (
    id: number,
    payload: Partial<AchievementPayload>
  ): Promise<Achievement> => {
    const { data } = await apiClient.put<Achievement>(
      `/admin/achievements/${id}`,
      payload
    );
    return data;
  },
  deleteAchievement: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/achievements/${id}`);
  },

  // Experience
  createExperience: async (payload: ExperiencePayload): Promise<Experience> => {
    const { data } = await apiClient.post<Experience>("/admin/experience", payload);
    return data;
  },
  updateExperience: async (
    id: number,
    payload: Partial<ExperiencePayload>
  ): Promise<Experience> => {
    const { data } = await apiClient.put<Experience>(
      `/admin/experience/${id}`,
      payload
    );
    return data;
  },
  deleteExperience: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/experience/${id}`);
  },

  // Education
  createEducation: async (payload: EducationPayload): Promise<Education> => {
    const { data } = await apiClient.post<Education>("/admin/education", payload);
    return data;
  },
  updateEducation: async (
    id: number,
    payload: Partial<EducationPayload>
  ): Promise<Education> => {
    const { data } = await apiClient.put<Education>(
      `/admin/education/${id}`,
      payload
    );
    return data;
  },
  deleteEducation: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/education/${id}`);
  },

  // Supabase Storage Uploads
  uploadResume: async (
    file: File,
    onProgress?: (percent: number) => void
  ): Promise<UploadResult> => {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await apiClient.postForm<UploadResult>(
      "/admin/upload/resume",
      formData,
      {
        onUploadProgress: (evt) => {
          if (!onProgress) return;
          if (evt.total && evt.total > 0) {
            onProgress(Math.min(100, Math.round((evt.loaded * 100) / evt.total)));
          }
        },
      }
    );
    return data;
  },
  uploadProjectImage: async (file: File, projectId?: number): Promise<UploadResult> => {
    const formData = new FormData();
    formData.append("file", file);
    if (projectId !== undefined) {
      formData.append("project_id", String(projectId));
    }
    const { data } = await apiClient.postForm<UploadResult>(
      "/admin/upload/project-image",
      formData
    );
    return data;
  },
  uploadProfileImage: async (file: File): Promise<UploadResult> => {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await apiClient.postForm<UploadResult>(
      "/admin/upload/profile-image",
      formData
    );
    return data;
  },
};
