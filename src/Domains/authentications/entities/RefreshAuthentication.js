const InvariantError = require('../../../Commons/exceptions/InvariantError');

class RefreshAuthentication {
  constructor(payload) {
    this._verifyPayload(payload);

    const { refreshToken } = payload;
    this.refreshToken = refreshToken;
  }

  _verifyPayload(payload) {
    const { refreshToken } = payload || {};

    if (!refreshToken) {
      throw new InvariantError('harus mengirimkan token refresh');
    }

    if (typeof refreshToken !== 'string') {
      throw new InvariantError('refresh token harus string');
    }
  }
}

module.exports = RefreshAuthentication;
