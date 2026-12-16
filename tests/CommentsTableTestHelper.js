const pool = require('../src/Infrastructures/database/postgres/pool');

const CommentsTableTestHelper = {
  async addComment({
    id = 'comment-123',
    threadId = 'thread-123',
    content = 'sebuah comment',
    owner = 'user-123',
    date = '2021-08-08T07:22:33.555Z',
    isDelete = false,
  }) {
    const query = {
      text: `INSERT INTO comments (id, thread_id, content, owner, date, is_delete)
             VALUES ($1, $2, $3, $4, $5, $6)`,
      values: [id, threadId, content, owner, date, isDelete],
    };

    await pool.query(query);
  },

  async findCommentById(id) {
    const query = {
      text: `SELECT id, thread_id, content, owner, date, is_delete
             FROM comments WHERE id = $1`,
      values: [id],
    };

    const result = await pool.query(query);
    return result.rows;
  },
};

module.exports = CommentsTableTestHelper;
