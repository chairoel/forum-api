const InvariantError = require('../../../Commons/exceptions/InvariantError');

class AddComment {
  constructor(payload) {
    this._verifyPayload(payload);

    const { content } = payload;
    this.content = content;
  }

  _verifyPayload(payload) {
    const { content } = payload || {};

    if (!content) {
      throw new InvariantError('tidak dapat membuat komentar baru karena properti yang dibutuhkan tidak ada');
    }

    if (typeof content !== 'string') {
      throw new InvariantError('tidak dapat membuat komentar baru karena tipe data tidak sesuai');
    }
  }
}

module.exports = AddComment;
