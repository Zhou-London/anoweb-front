// TypeScript mirrors of the backend DTOs (Go structs' json tags).

/** Envelope the list endpoints return when the request carries ?page=
 * (util.PagedResponse in Go). Without ?page= they still answer with a bare
 * array of every row — that's what the sitemap, the home page and the admin
 * managers fetch. */
export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface Fan {
  id: number;
  username: string;
  email: string;
  is_admin: boolean;
  profile_photo: string;
  bio: string;
  email_verified: boolean;
  oauth_provider?: string;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: number;
  name: string;
  email: string;
  github: string;
  linkedin: string;
  bio: string;
}

/** GET /api/resume/downloads and POST /api/resume/download. */
export interface ResumeStats {
  downloads: number;
}

export interface Experience {
  id: number;
  company: string;
  position: string;
  start_date: string;
  end_date: string | null;
  present: boolean;
  description: string;
  image_url: string;
  order_index: number;
  bullet_points: string[] | null;
}

export interface Education {
  id: number;
  school: string;
  degree: string;
  start_date: string | null;
  end_date: string | null;
  link: string;
  image_url: string;
  bullet_points: string[] | null;
}

export interface Project {
  id: number;
  name: string;
  description: string;
  link: string;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export interface CoreSkill {
  id: number;
  name: string;
  bullet_points: string[];
  order_index: number;
  created_at: string;
  updated_at: string;
}

/** How a post/blog body is stored: markdown as written, or HTML the backend
 * sanitised at save time. Missing on rows cached before the field existed. */
export type ContentFormat = "markdown" | "html";

export interface Blog {
  id: number;
  title: string;
  content_md: string;
  format?: ContentFormat;
  image_url: string;
  views: number;
  likes_count: number;
  created_at: string;
  updated_at: string;
}

export interface BlogShort {
  id: number;
  title: string;
  image_url: string;
  views: number;
  likes_count: number;
  created_at: string;
  updated_at: string;
}

export interface BlogWithLikeStatus extends Blog {
  has_liked: boolean;
}

export interface Post {
  id: number;
  parent_id: number;
  parent_type: string; // "project" | "general"
  name: string;
  content_md: string;
  format?: ContentFormat;
  author_id: number | null;
  author_name: string;
  author_photo: string;
  created_at: string;
  updated_at: string;
}

export interface PostShort {
  id: number;
  parent_id: number;
  parent_type: string;
  name: string;
  author_name: string;
  author_photo: string;
  updated_at: string;
}

export interface Announcement {
  id: number;
  title: string;
  content_md: string;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export interface GuestPopupConfig {
  id: number;
  title: string;
  benefits: string; // JSON array of benefit strings
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MysteryCode {
  id: number;
  code: string;
  is_used: boolean;
  used_by: number | null;
  used_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TrackingRecord {
  id: number;
  user_id: number | null;
  session_id: string;
  start_time: string;
  end_time: string | null;
  duration: number; // seconds
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: number;
  post_id: number;
  parent_id: number | null;
  author_id: number;
  author_name: string;
  author_photo: string;
  content: string;
  likes_count: number;
  has_liked: boolean;
  created_at: string;
  updated_at: string;
}

/** Bearer token for the MCP endpoint (/api/auth/tokens). The secret is only
 * in the create response. */
export interface ApiToken {
  id: number;
  name: string;
  prefix: string;
  /** "pat" (dashboard) or "oauth" (a connector such as claude.ai). */
  kind: "pat" | "oauth";
  expires_at: string | null;
  last_used_at: string | null;
  revoked_at: string | null;
  created_at: string;
}

/** GET /api/oauth/client/:id — the client named on the consent page. */
export interface OAuthClient {
  client_id: string;
  client_name: string;
}
