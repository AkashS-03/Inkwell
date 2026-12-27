import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, MessageSquare, Pencil, Trash2 } from 'lucide-react';
import { commentsApi, postsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { Comment, Post } from '../types';

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Comment form state
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  // Delete state
  const [deletingPost, setDeletingPost] = useState(false);

  useEffect(() => {
    async function loadPostAndComments() {
      if (!id) return;
      try {
        setLoading(true);
        setError('');
        const [postData, commentsData] = await Promise.all([
          postsApi.getById(id),
          commentsApi.getByPostId(id),
        ]);
        setPost(postData.post);
        setComments(commentsData.comments);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load this post.');
      } finally {
        setLoading(false);
      }
    }

    loadPostAndComments();
  }, [id]);

  async function handleDeletePost() {
    if (!post) return;
    const confirmed = window.confirm('Are you sure you want to delete this post? This cannot be undone.');
    if (!confirmed) return;

    try {
      setDeletingPost(true);
      await postsApi.remove(post.id);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete post.');
      setDeletingPost(false);
    }
  }

  async function handleAddComment(e: FormEvent) {
    e.preventDefault();
    if (!post) return;

    const trimmed = commentText.trim();
    if (!trimmed) {
      setCommentError('Please write a comment before posting.');
      return;
    }
    if (trimmed.length > 1000) {
      setCommentError('Comment cannot exceed 1000 characters.');
      return;
    }

    try {
      setSubmittingComment(true);
      setCommentError('');
      const data = await commentsApi.create(post.id, trimmed);
      setComments((prev) => [...prev, data.comment]);
      setCommentText('');
    } catch (err) {
      setCommentError(err instanceof Error ? err.message : 'Failed to add comment.');
    } finally {
      setSubmittingComment(false);
    }
  }

  async function handleDeleteComment(commentId: number) {
    const confirmed = window.confirm('Delete this comment?');
    if (!confirmed) return;

    try {
      await commentsApi.remove(commentId);
      setComments((prev) => prev.filter((item) => item.id !== commentId));
    } catch (err) {
      setCommentError(err instanceof Error ? err.message : 'Failed to delete comment.');
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="h-4 w-28 animate-pulse rounded bg-stone-200" />
        <div className="mt-8 h-10 w-4/5 animate-pulse rounded bg-stone-200" />
        <div className="mt-4 h-4 w-1/3 animate-pulse rounded bg-stone-100" />
        <div className="mt-10 space-y-3">
          <div className="h-4 w-full animate-pulse rounded bg-stone-100" />
          <div className="h-4 w-full animate-pulse rounded bg-stone-100" />
          <div className="h-4 w-3/4 animate-pulse rounded bg-stone-100" />
        </div>
      </div>
    );
  }

  if (error && !post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm font-medium text-red-700">{error}</p>
          <Link
            to="/"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to all posts
          </Link>
        </div>
      </div>
    );
  }

  if (!post) return null;

  const isOwner = user?.id === post.author_id;
  const wasUpdated = post.updated_at !== post.created_at;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 transition-colors hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Blog article */}
      <article className="mt-6 rounded-2xl border border-stone-200 bg-white p-6 sm:p-10">
        <header className="border-b border-stone-100 pb-6">
          <h1 className="font-serif text-3xl font-semibold leading-tight text-stone-900 sm:text-4xl">
            {post.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-stone-600">{post.description}</p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-sm text-stone-500">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                {post.author_name.charAt(0).toUpperCase()}
              </span>
              <div>
                <p className="font-medium text-stone-900">{post.author_name}</p>
                <p className="inline-flex items-center gap-1 text-xs text-stone-500">
                  <Calendar className="h-3 w-3" />
                  {formatDate(post.created_at)}
                  {wasUpdated && <span> · Updated {formatDate(post.updated_at)}</span>}
                </p>
              </div>
            </div>

            {isOwner && (
              <div className="flex items-center gap-2">
                <Link
                  to={`/posts/${post.id}/edit`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={handleDeletePost}
                  disabled={deletingPost}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {deletingPost ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="mt-8 whitespace-pre-line text-base leading-8 text-stone-800">
          {post.content}
        </div>
      </article>

      {/* Comments section */}
      <section className="mt-10 rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
        <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-stone-900">
          <MessageSquare className="h-5 w-5 text-indigo-600" />
          Comments ({comments.length})
        </h2>

        {/* Add comment form */}
        {user ? (
          <form onSubmit={handleAddComment} className="mt-5">
            <label htmlFor="comment" className="sr-only">
              Write a comment
            </label>
            <textarea
              id="comment"
              rows={3}
              value={commentText}
              onChange={(e) => {
                setCommentText(e.target.value);
                if (commentError) setCommentError('');
              }}
              placeholder="Share your thoughts on this post..."
              className="w-full resize-y rounded-xl border border-stone-300 bg-stone-50/50 px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />

            {commentError && (
              <p role="alert" className="mt-2 text-sm text-red-600">
                {commentError}
              </p>
            )}

            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-stone-400">{commentText.length}/1000</span>
              <button
                type="submit"
                disabled={submittingComment}
                className="cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
              >
                {submittingComment ? 'Posting...' : 'Post Comment'}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 rounded-xl border border-stone-200 bg-stone-50 px-4 py-4 text-sm text-stone-600">
            <Link to="/login" className="font-medium text-indigo-600 hover:underline">
              Log in
            </Link>{' '}
            or{' '}
            <Link to="/register" className="font-medium text-indigo-600 hover:underline">
              create an account
            </Link>{' '}
            to leave a comment.
          </div>
        )}

        {/* Comments list */}
        <div className="mt-8 space-y-4">
          {comments.length === 0 ? (
            <p className="text-sm text-stone-500">No comments yet. Start the conversation!</p>
          ) : (
            comments.map((comment) => (
              <div
                key={comment.id}
                className="rounded-xl border border-stone-100 bg-stone-50/70 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-semibold text-stone-700 ring-1 ring-stone-200">
                      {comment.author_name.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-stone-900">{comment.author_name}</p>
                      <p className="text-xs text-stone-400">{formatDateTime(comment.created_at)}</p>
                    </div>
                  </div>

                  {user?.id === comment.author_id && (
                    <button
                      type="button"
                      onClick={() => handleDeleteComment(comment.id)}
                      className="cursor-pointer rounded-md p-1 text-stone-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      title="Delete comment"
                      aria-label="Delete comment"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-stone-700">
                  {comment.content}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

