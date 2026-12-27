import { Link } from 'react-router-dom';
import { Calendar, MessageSquare } from 'lucide-react';
import type { Post } from '../types';

interface BlogCardProps {
  post: Post;
}

// Formats an ISO date string into a readable short date (e.g. "Dec 27, 2026")
function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function BlogCard({ post }: BlogCardProps) {
  const authorInitial = post.author_name ? post.author_name.charAt(0).toUpperCase() : '?';

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
      <div>
        <Link to={`/posts/${post.id}`} className="block">
          <h2 className="font-serif text-xl font-semibold leading-snug text-stone-900 transition-colors group-hover:text-indigo-600">
            {post.title}
          </h2>
          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-stone-600">
            {post.description}
          </p>
        </Link>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4 text-xs text-stone-500">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[11px] font-semibold text-indigo-700">
            {authorInitial}
          </span>
          <span className="truncate font-medium text-stone-700">{post.author_name}</span>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(post.created_at)}
          </span>
          <span
            className="inline-flex items-center gap-1"
            title={`${post.comment_count ?? 0} comments`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            {post.comment_count ?? 0}
          </span>
        </div>
      </div>
    </article>
  );
}

