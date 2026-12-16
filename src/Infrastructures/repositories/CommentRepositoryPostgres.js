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
}

module.exports = CommentRepositoryPostgres;
