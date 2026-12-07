export interface Profile {
  id: number;
  full_name: string;
  hero_heading: string;
  title: string;
  summary: string;
  location: string;
  email: string;
  linkedin_url: string | null;
  github_url: string | null;
  profile_image_url: string | null;
  resume_url: string | null;
  resume_filename: string | null;
  updated_at: string;
}

export interface ProfileUpdatePayload {
  full_name: string;
  hero_heading: string;
  title: string;
  summary: string;
  location: string;
  email: string;
  linkedin_url?: string | null;
  github_url?: string | null;
}

export interface Skill {
  id: number;
  name: string;
  category: string;
  proficiency: number;
  display_order: number;
  created_at: string;
}

export interface SkillPayload {
  name: string;
  category: string;
  proficiency: number;
  display_order: number;
}

export interface Project {
  id: number;
  title: string;
  subtitle: string | null;
  badge: string | null;
  summary: string;
  highlights: string[];
  tech_stack: string[];
  github_url: string | null;
  live_url: string | null;
  image_url: string | null;
  image_path: string | null;
  featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectPayload {
  title: string;
  subtitle?: string | null;
  badge?: string | null;
  summary: string;
  highlights: string[];
  tech_stack: string[];
  github_url?: string | null;
  live_url?: string | null;
  image_url?: string | null;
  featured: boolean;
  display_order: number;
}

export interface Experience {
  id: number;
  role: string;
  company: string;
  location: string | null;
  duration: string;
  highlights: string[];
  display_order: number;
  created_at: string;
}

export interface ExperiencePayload {
  role: string;
  company: string;
  location?: string | null;
  duration: string;
  highlights: string[];
  display_order: number;
}

export interface Education {
  id: number;
  degree: string;
  institution: string;
  duration: string;
  grade: string | null;
  description: string | null;
  display_order: number;
  created_at: string;
}

export interface EducationPayload {
  degree: string;
  institution: string;
  duration: string;
  grade?: string | null;
  description?: string | null;
  display_order: number;
}

export interface Achievement {
  id: number;
  title: string;
  description: string;
  category: string;
  year: string;
  highlight_metric: string | null;
  display_order: number;
  created_at: string;
}

export interface AchievementPayload {
  title: string;
  description: string;
  category: string;
  year: string;
  highlight_metric?: string | null;
  display_order: number;
}

export interface ContactPayload {
  full_name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactCreateResponse {
  id: number;
  message: string;
  email_notification_sent: boolean;
  created_at: string;
}

export interface ContactMessage {
  id: number;
  full_name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  is_active: boolean;
  last_login_at: string | null;
}

export interface AdminLoginResponse {
  access_token: string;
  token_type: string;
  expires_at: string;
  admin: AdminUser;
}

export interface AdminOverview {
  projects_count: number;
  skills_count: number;
  achievements_count: number;
  experience_count: number;
  education_count: number;
  total_messages: number;
  unread_messages: number;
  supabase_configured: boolean;
  smtp_configured: boolean;
  resume_uploaded: boolean;
  resume_filename: string | null;
}

export interface ResumeDownloadResponse {
  download_url: string;
  filename: string;
  is_signed: boolean;
}

export interface UploadResult {
  bucket: string;
  path: string;
  url: string;
  filename: string;
  content_type: string;
  size_bytes: number;
}
