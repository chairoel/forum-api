const ReplyRepository = require('../../Domains/replies/ReplyRepository');
const NotFoundError = require('../../Commons/exceptions/NotFoundError');
const generateId = require('../../Commons/generateId');

class ReplyRepositoryPostgres extends ReplyRepository {
  constructor(pool) {
    super();
    this._pool = pool;
  }

  async addReply({ content, commentId, owner }) {
    const id = generateId('reply');
    const query = {
      text: `INSERT INTO replies (id, comment_id, content, owner)
             VALUES ($1, $2, $3, $4)
             RETURNING id, content, owner`,
      values: [id, commentId, content, owner],
    };

    const result = await this._pool.query(query);
    return result.rows[0];
  }

  async verifyReplyOwner({ replyId, commentId }) {
    const query = {
      text: 'SELECT owner FROM replies WHERE id = $1 AND comment_id = $2',
      values: [replyId, commentId],
    };

    const result = await this._pool.query(query);

    if (!result.rowCount) {
      throw new NotFoundError('balasan tidak ditemukan');
    }

    return result.rows[0].owner;
  }

  async deleteReply(replyId) {
    await this._pool.query({
      text: 'UPDATE replies SET is_delete = TRUE WHERE id = $1',
      values: [replyId],
    });
  }

  async getRepliesByThreadId(threadId) {
    const query = {
      text: `SELECT replies.id, replies.comment_id, replies.content,
                    replies.date, replies.is_delete, users.username
             FROM replies
             INNER JOIN comments ON comments.id = replies.comment_id
             INNER JOIN users ON users.id = replies.owner
             WHERE comments.thread_id = $1
             ORDER BY replies.date ASC`,
      values: [threadId],
    };

    const result = await this._pool.query(query);

    return result.rows.map((row) => ({
      id: row.id,
      commentId: row.comment_id,
      content: row.content,
      date: row.date,
      isDelete: row.is_delete,
      username: row.username,
    }));
  }
}

module.exports = ReplyRepositoryPostgres;
