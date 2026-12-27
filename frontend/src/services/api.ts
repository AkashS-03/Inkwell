import type { AuthResponse, Comment, Post, User } from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(
  /\/+$/,
  ''
);
const TOKEN_STORAGE_KEY = 'blog_platform_token';

// Helper functions to read/write the JWT token in localStorage
export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

// Generic fetch wrapper that attaches JSON headers and the JWT token if available
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Cannot reach the server. Please make sure the backend is running.');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong. Please try again.');
  }

  return data as T;
}

// Auth API
export const authApi = {
  register: (payload: { name: string; email: string; password: string }) =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: () => request<{ user: User }>('/auth/me'),
};

// Posts API
export const postsApi = {
  getAll: () => request<{ posts: Post[] }>('/posts'),

  getById: (id: number | string) => request<{ post: Post }>(`/posts/${id}`),

  create: (payload: { title: string; description: string; content: string }) =>
    request<{ message: string; post: Post }>('/posts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number | string, payload: { title: string; description: string; content: string }) =>
    request<{ message: string; post: Post }>(`/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  remove: (id: number | string) =>
    request<{ message: string }>(`/posts/${id}`, {
      method: 'DELETE',
    }),
};

// Comments API
export const commentsApi = {
  getByPostId: (postId: number | string) =>
    request<{ comments: Comment[] }>(`/posts/${postId}/comments`),

  create: (postId: number | string, content: string) =>
    request<{ message: string; comment: Comment }>(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  remove: (commentId: number) =>
    request<{ message: string }>(`/comments/${commentId}`, {
      method: 'DELETE',
    }),
};

