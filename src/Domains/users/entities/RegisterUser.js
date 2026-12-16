const InvariantError = require('../../../Commons/exceptions/InvariantError');

class RegisterUser {
  constructor(payload) {
    this._verifyPayload(payload);

    const { username, password, fullname } = payload;
    this.username = username;
    this.password = password;
    this.fullname = fullname;
  }

  _verifyPayload(payload) {
    const { username, password, fullname } = payload || {};

    if (!username || !password || !fullname) {
      throw new InvariantError('tidak dapat membuat user baru karena properti yang dibutuhkan tidak ada');
    }

    if (typeof username !== 'string' || typeof password !== 'string' || typeof fullname !== 'string') {
      throw new InvariantError('tidak dapat membuat user baru karena tipe data tidak sesuai');
    }

    if (username.length > 50) {
      throw new InvariantError('tidak dapat membuat user baru karena karakter username melebihi batas limit');
    }

    if (!username.match(/^[\w]+$/)) {
      throw new InvariantError('tidak dapat membuat user baru karena username mengandung karakter terlarang');
    }
  }
}

module.exports = RegisterUser;
