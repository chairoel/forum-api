const InvariantError = require('../../../Commons/exceptions/InvariantError');

class AddThread {
  constructor(payload) {
    this._verifyPayload(payload);

    const { title, body } = payload;
    this.title = title;
    this.body = body;
  }

  _verifyPayload(payload) {
    const { title, body } = payload || {};

    if (!title || !body) {
      throw new InvariantError('tidak dapat membuat thread baru karena properti yang dibutuhkan tidak ada');
    }

    if (typeof title !== 'string' || typeof body !== 'string') {
      throw new InvariantError('tidak dapat membuat thread baru karena tipe data tidak sesuai');
    }
  }
}

module.exports = AddThread;
