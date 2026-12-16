const UserRepository = require('../../Domains/users/UserRepository');
const InvariantError = require('../../Commons/exceptions/InvariantError');
const generateId = require('../../Commons/generateId');

class UserRepositoryPostgres extends UserRepository {
  constructor(pool) {
    super();
    this._pool = pool;
  }

  async verifyAvailableUsername(username) {
    const query = {
      text: 'SELECT username FROM users WHERE username = $1',
      values: [username],
    };

    const result = await this._pool.query(query);

    if (result.rowCount) {
      throw new InvariantError('username tidak tersedia');
    }
  }

  async addUser({ username, password, fullname }) {
    const id = generateId('user');
    const query = {
      text: `INSERT INTO users (id, username, password, fullname)
             VALUES ($1, $2, $3, $4)
             RETURNING id, username, fullname`,
      values: [id, username, password, fullname],
    };

    const result = await this._pool.query(query);
    return result.rows[0];
  }

  async getUserCredential(username) {
    const query = {
      text: 'SELECT id, password FROM users WHERE username = $1',
      values: [username],
    };

    const result = await this._pool.query(query);

    if (!result.rowCount) {
      throw new InvariantError('username tidak ditemukan');
    }

    return result.rows[0];
  }
}

module.exports = UserRepositoryPostgres;
