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
 * GET /api/posts/:postId/comments
 * Public endpoint: returns all comments for a given blog post (oldest first).
 */
router.get('/posts/:postId/comments', async (req, res, next) => {
  try {
    const postId = parseId(req.params.postId);
    if (!postId) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    // Confirm the post exists first
    const postCheck = await pool.query('SELECT id FROM posts WHERE id = $1', [postId]);
    if (postCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const result = await pool.query(
      `SELECT
         c.id,
         c.content,
         c.post_id,
         c.author_id,
         u.name AS author_name,
         c.created_at
       FROM comments c
       JOIN users u ON u.id = c.author_id
       WHERE c.post_id = $1
       ORDER BY c.created_at ASC`,
      [postId]
    );

    return res.status(200).json({ comments: result.rows });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/posts/:postId/comments
 * Protected endpoint: adds a new comment to a blog post.
 */
router.post('/posts/:postId/comments', requireAuth, async (req, res, next) => {
  try {
    const postId = parseId(req.params.postId);
    if (!postId) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const content = (req.body.content || '').trim();
    if (!content) {
      return res.status(400).json({ message: 'Comment cannot be empty.' });
    }
    if (content.length > 1000) {
      return res.status(400).json({ message: 'Comment cannot exceed 1000 characters.' });
    }

    // Confirm the post exists before adding a comment
    const postCheck = await pool.query('SELECT id FROM posts WHERE id = $1', [postId]);
    if (postCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const result = await pool.query(
      `INSERT INTO comments (content, post_id, author_id)
       VALUES ($1, $2, $3)
       RETURNING id, content, post_id, author_id, created_at`,
      [content, postId, req.user.id]
    );

    const comment = {
      ...result.rows[0],
      author_name: req.user.name,
    };

    return res.status(201).json({
      message: 'Comment added successfully.',
      comment,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * DELETE /api/comments/:id
 * Protected endpoint: deletes a comment if the logged-in user wrote it.
 */
router.delete('/comments/:id', requireAuth, async (req, res, next) => {
  try {
    const commentId = parseId(req.params.id);
    if (!commentId) {
      return res.status(400).json({ message: 'Invalid comment ID.' });
    }

    const existing = await pool.query('SELECT author_id FROM comments WHERE id = $1', [commentId]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ message: 'Comment not found.' });
    }
    if (existing.rows[0].author_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only delete your own comments.' });
    }

    await pool.query('DELETE FROM comments WHERE id = $1', [commentId]);

    return res.status(200).json({ message: 'Comment deleted successfully.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;

