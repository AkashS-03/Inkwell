import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PenSquare } from 'lucide-react';
import { postsApi } from '../services/api';
import type { Post } from '../types';
import { BlogCard } from '../components/BlogCard';

export function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadPosts() {
      try {
        setError('');
        const data = await postsApi.getAll();
        setPosts(data.posts);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load blog posts.');
      } finally {
        setLoading(false);
      }
    }

    loadPosts();
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Clean editorial header */}
      <section className="mb-10 flex flex-col justify-between gap-4 border-b border-stone-200 pb-8 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
            Stories, ideas &amp; notes
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-600 sm:text-base">
            Read articles written by the community, share your own perspective, and join the
            conversation below every post.
          </p>
        </div>

        <Link
          to="/create"
          className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
        >
          <PenSquare className="h-4 w-4" />
          Write a post
        </Link>
      </section>

      {/* Error banner */}
      {error && (
        <div
          role="alert"
          className="mb-8 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Loading skeleton */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-52 animate-pulse rounded-2xl border border-stone-200 bg-white p-6"
            >
              <div className="h-5 w-3/4 rounded bg-stone-200" />
              <div className="mt-4 h-3 w-full rounded bg-stone-100" />
              <div className="mt-2 h-3 w-5/6 rounded bg-stone-100" />
              <div className="mt-16 h-4 w-1/2 rounded bg-stone-100" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 && !error ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
          <h2 className="font-serif text-xl font-medium text-stone-900">No posts published yet</h2>
          <p className="mt-2 text-sm text-stone-500">
            Be the first to share something with the community.
          </p>
          <Link
            to="/create"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <PenSquare className="h-4 w-4" />
            Create your first post
          </Link>
        </div>
      ) : (
        <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </section>
      )}
    </div>
  );
}

