export interface User {
  id: number;
  name: string;
  email: string;
  created_at?: string;
}

export interface Post {
  id: number;
  title: string;
  description: string;
  content: string;
  author_id: number;
  author_name: string;
  created_at: string;
  updated_at: string;
  comment_count?: number;
}

export interface Comment {
  id: number;
  content: string;
  post_id: number;
  author_id: number;
  author_name: string;
  created_at: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

