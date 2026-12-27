import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { postsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

export function EditPostPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notAuthorized, setNotAuthorized] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadPost() {
      if (!id) return;
      try {
        const data = await postsApi.getById(id);
        if (user && data.post.author_id !== user.id) {
          setNotAuthorized(true);
          setError('You can only edit your own posts.');
          return;
        }
        setTitle(data.post.title);
        setDescription(data.post.description);
        setContent(data.post.content);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load post.');
      } finally {
        setLoading(false);
      }
    }

    loadPost();
  }, [id, user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!id) return;

    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    const cleanContent = content.trim();

    if (cleanTitle.length < 3) {
      setError('Title must be at least 3 characters long.');
      return;
    }
    if (cleanDescription.length < 10) {
      setError('Description must be at least 10 characters long.');
      return;
    }
    if (cleanContent.length < 20) {
      setError('Content must be at least 20 characters long.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await postsApi.update(id, {
        title: cleanTitle,
        description: cleanDescription,
        content: cleanContent,
      });
      navigate(`/posts/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update post.');
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sm text-stone-500">
        Loading post...
      </div>
    );
  }

  if (notAuthorized) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm font-medium text-red-700">{error}</p>
          <Link
            to={`/posts/${id}`}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to post
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-12">
      <Link
        to={`/posts/${id}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to post
      </Link>

      <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
        <h1 className="font-serif text-2xl font-semibold text-stone-900 sm:text-3xl">Edit post</h1>
        <p className="mt-1.5 text-sm text-stone-500">
          Make changes to your post and save when you are ready.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-stone-700">
              Title
            </label>
            <input
              id="title"
              type="text"
              maxLength={180}
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="description" className="block text-sm font-medium text-stone-700">
                Short description
              </label>
              <span className="text-xs text-stone-400">{description.length}/400</span>
            </div>
            <textarea
              id="description"
              rows={2}
              maxLength={400}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full resize-y rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label htmlFor="content" className="block text-sm font-medium text-stone-700">
              Content
            </label>
            <textarea
              id="content"
              rows={10}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="mt-1.5 w-full resize-y rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm leading-relaxed text-stone-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              to={`/posts/${id}`}
              className="rounded-lg border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

