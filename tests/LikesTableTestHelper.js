const pool = require('../src/Infrastructures/database/postgres/pool');

const LikesTableTestHelper = {
  async addLike({
    id = 'like-123',
    commentId = 'comment-123',
    userId = 'user-123',
  }) {
    const query = {
      text: `INSERT INTO likes (id, comment_id, user_id)
             VALUES ($1, $2, $3)`,
      values: [id, commentId, userId],
    };

    await pool.query(query);
  },

  async findLikeById(id) {
    const query = {
      text: `SELECT id, comment_id, user_id
             FROM likes WHERE id = $1`,
      values: [id],
    };

    const result = await pool.query(query);
    return result.rows;
  },

  async findLikesByCommentIdAndUserId({ commentId, userId }) {
    const query = {
      text: `SELECT id, comment_id, user_id
             FROM likes WHERE comment_id = $1 AND user_id = $2`,
      values: [commentId, userId],
    };

    const result = await pool.query(query);
    return result.rows;
  },
};

module.exports = LikesTableTestHelper;
