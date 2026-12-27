const express = require('express');
const pool = require('../config/db');
const requireAuth = require('../middleware/auth');

const router = express.Router();

// Helper to parse and validate positive integer route params
function parseId(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
}

/**
 * GET /api/posts
 * Public endpoint: returns all blog posts (newest first) with author info and comment count.
 */
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT
         p.id,
         p.title,
         p.description,
         p.content,
         p.author_id,
         u.name AS author_name,
         p.created_at,
         p.updated_at,
         COUNT(c.id)::int AS comment_count
       FROM posts p
       JOIN users u ON u.id = p.author_id
       LEFT JOIN comments c ON c.post_id = p.id
       GROUP BY p.id, u.name
       ORDER BY p.created_at DESC`
    );

    return res.status(200).json({ posts: result.rows });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/posts/:id
 * Public endpoint: returns a single blog post with author info.
 */
router.get('/:id', async (req, res, next) => {
  try {
    const postId = parseId(req.params.id);
    if (!postId) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const result = await pool.query(
      `SELECT
         p.id,
         p.title,
         p.description,
         p.content,
         p.author_id,
         u.name AS author_name,
         p.created_at,
         p.updated_at
       FROM posts p
       JOIN users u ON u.id = p.author_id
       WHERE p.id = $1`,
      [postId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    return res.status(200).json({ post: result.rows[0] });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/posts
 * Protected endpoint: creates a new blog post owned by the authenticated user.
 */
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const title = (req.body.title || '').trim();
    const description = (req.body.description || '').trim();
    const content = (req.body.content || '').trim();

    if (!title || title.length < 3) {
      return res.status(400).json({ message: 'Title must be at least 3 characters long.' });
    }
    if (title.length > 180) {
      return res.status(400).json({ message: 'Title cannot exceed 180 characters.' });
    }
    if (!description || description.length < 10) {
      return res.status(400).json({ message: 'Description must be at least 10 characters long.' });
    }
    if (description.length > 400) {
      return res.status(400).json({ message: 'Description cannot exceed 400 characters.' });
    }
    if (!content || content.length < 20) {
      return res.status(400).json({ message: 'Content must be at least 20 characters long.' });
    }

    const result = await pool.query(
      `INSERT INTO posts (title, description, content, author_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, title, description, content, author_id, created_at, updated_at`,
      [title, description, content, req.user.id]
    );

    const post = {
      ...result.rows[0],
      author_name: req.user.name,
      comment_count: 0,
    };

    return res.status(201).json({
      message: 'Post created successfully.',
      post,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * PUT /api/posts/:id
 * Protected endpoint: updates a blog post only if the logged-in user is its author.
 */
router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const postId = parseId(req.params.id);
    if (!postId) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const title = (req.body.title || '').trim();
    const description = (req.body.description || '').trim();
    const content = (req.body.content || '').trim();

    if (!title || title.length < 3) {
      return res.status(400).json({ message: 'Title must be at least 3 characters long.' });
    }
    if (title.length > 180) {
      return res.status(400).json({ message: 'Title cannot exceed 180 characters.' });
    }
    if (!description || description.length < 10) {
      return res.status(400).json({ message: 'Description must be at least 10 characters long.' });
    }
    if (description.length > 400) {
      return res.status(400).json({ message: 'Description cannot exceed 400 characters.' });
    }
    if (!content || content.length < 20) {
      return res.status(400).json({ message: 'Content must be at least 20 characters long.' });
    }

    // Check post existence and ownership
    const existing = await pool.query('SELECT author_id FROM posts WHERE id = $1', [postId]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ message: 'Post not found.' });
    }
    if (existing.rows[0].author_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only edit your own posts.' });
    }

    const result = await pool.query(
      `UPDATE posts
       SET title = $1, description = $2, content = $3, updated_at = NOW()
       WHERE id = $4
       RETURNING id, title, description, content, author_id, created_at, updated_at`,
      [title, description, content, postId]
    );

    const post = {
      ...result.rows[0],
      author_name: req.user.name,
    };

    return res.status(200).json({
      message: 'Post updated successfully.',
      post,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * DELETE /api/posts/:id
 * Protected endpoint: deletes a blog post only if the logged-in user is its author.
 */
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const postId = parseId(req.params.id);
    if (!postId) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const existing = await pool.query('SELECT author_id FROM posts WHERE id = $1', [postId]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ message: 'Post not found.' });
    }
    if (existing.rows[0].author_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only delete your own posts.' });
    }

    await pool.query('DELETE FROM posts WHERE id = $1', [postId]);

    return res.status(200).json({ message: 'Post deleted successfully.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;

