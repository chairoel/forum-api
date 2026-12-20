const LikeRepository = require('../../Domains/likes/LikeRepository');
const generateId = require('../../Commons/generateId');

class LikeRepositoryPostgres extends LikeRepository {
  constructor(pool) {
    super();
    this._pool = pool;
  }

  async addLike({ commentId, userId }) {
    const id = generateId('like');
    const query = {
      text: `INSERT INTO likes (id, comment_id, user_id)
             VALUES ($1, $2, $3)`,
      values: [id, commentId, userId],
    };

    await this._pool.query(query);
  }

  async deleteLike({ commentId, userId }) {
    const query = {
      text: 'DELETE FROM likes WHERE comment_id = $1 AND user_id = $2',
      values: [commentId, userId],
    };

    await this._pool.query(query);
  }

  async verifyLike({ commentId, userId }) {
    const query = {
      text: 'SELECT id FROM likes WHERE comment_id = $1 AND user_id = $2',
      values: [commentId, userId],
    };

    const result = await this._pool.query(query);
    return result.rowCount > 0;
  }

  async getLikeCountByCommentId(commentId) {
    const query = {
      text: 'SELECT COUNT(id)::int AS count FROM likes WHERE comment_id = $1',
      values: [commentId],
    };

    const result = await this._pool.query(query);
    return result.rows[0].count;
  }
}

module.exports = LikeRepositoryPostgres;
