const ThreadRepository = require('../../Domains/threads/ThreadRepository');
const generateId = require('../../Commons/generateId');

class ThreadRepositoryPostgres extends ThreadRepository {
  constructor(pool) {
    super();
    this._pool = pool;
  }

  async addThread(addThread, owner) {
    const id = generateId('thread');
    const query = {
      text: `INSERT INTO threads (id, title, body, owner)
             VALUES ($1, $2, $3, $4)
             RETURNING id, title, owner`,
      values: [id, addThread.title, addThread.body, owner],
    };

    const result = await this._pool.query(query);

    return result.rows[0];
  }
}

module.exports = ThreadRepositoryPostgres;
