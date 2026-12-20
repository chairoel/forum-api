const CommentRepository = require('../../Domains/comments/CommentRepository');
const NotFoundError = require('../../Commons/exceptions/NotFoundError');
const generateId = require('../../Commons/generateId');

class CommentRepositoryPostgres extends CommentRepository {
  constructor(pool) {
    super();
    this._pool = pool;
  }

  async addComment({ content, threadId, owner }) {
    const id = generateId('comment');
    const query = {
      text: `INSERT INTO comments (id, thread_id, content, owner)
             VALUES ($1, $2, $3, $4)
             RETURNING id, content, owner`,
      values: [id, threadId, content, owner],
    };

    const result = await this._pool.query(query);
    return result.rows[0];
  }

  async verifyCommentOwner({ commentId, threadId }) {
    const query = {
      text: 'SELECT owner FROM comments WHERE id = $1 AND thread_id = $2',
      values: [commentId, threadId],
    };

    const result = await this._pool.query(query);

    if (!result.rowCount) {
      throw new NotFoundError('komentar tidak ditemukan');
    }

    return result.rows[0].owner;
  }

  async deleteComment(commentId) {
    const query = {
      text: 'UPDATE comments SET is_delete = TRUE WHERE id = $1',
      values: [commentId],
    };

    await this._pool.query(query);
  }

  async getCommentsByThreadId(threadId) {
    const query = {
      text: `SELECT comments.id, users.username, comments.date, comments.content,
                    comments.is_delete, COUNT(likes.id)::int AS like_count
             FROM comments
             INNER JOIN users ON users.id = comments.owner
             LEFT JOIN likes ON likes.comment_id = comments.id
             WHERE comments.thread_id = $1
             GROUP BY comments.id, users.username, comments.date, comments.content, comments.is_delete
             ORDER BY comments.date ASC`,
      values: [threadId],
    };

    const result = await this._pool.query(query);

    return result.rows.map((row) => ({
      id: row.id,
      username: row.username,
      date: row.date,
      content: row.content,
      isDelete: row.is_delete,
      likeCount: row.like_count,
    }));
  }
}

module.exports = CommentRepositoryPostgres;
