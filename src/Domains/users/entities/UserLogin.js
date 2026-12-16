const InvariantError = require('../../../Commons/exceptions/InvariantError');

class UserLogin {
  constructor(payload) {
    this._verifyPayload(payload);

    const { username, password } = payload;
    this.username = username;
    this.password = password;
  }

  _verifyPayload(payload) {
    const { username, password } = payload || {};

    if (!username || !password) {
      throw new InvariantError('username dan password harus diisi');
    }

    if (typeof username !== 'string' || typeof password !== 'string') {
      throw new InvariantError('username dan password harus string');
    }
  }
}

module.exports = UserLogin;
