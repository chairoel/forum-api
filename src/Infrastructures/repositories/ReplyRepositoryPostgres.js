const ReplyRepository = require('../../Domains/replies/ReplyRepository');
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
}

module.exports = ReplyRepositoryPostgres;
