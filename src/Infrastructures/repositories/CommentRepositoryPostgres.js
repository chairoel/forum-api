const CommentRepository = require('../../Domains/comments/CommentRepository');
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
}

module.exports = CommentRepositoryPostgres;
