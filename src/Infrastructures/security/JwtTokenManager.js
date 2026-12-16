const jwt = require('jsonwebtoken');
const AuthenticationTokenManager = require('../../Applications/security/AuthenticationTokenManager');
const InvariantError = require('../../Commons/exceptions/InvariantError');

class JwtTokenManager extends AuthenticationTokenManager {
  async createAccessToken(payload) {
    return jwt.sign(payload, process.env.ACCESS_TOKEN_KEY);
  }

  async createRefreshToken(payload) {
    return jwt.sign(payload, process.env.REFRESH_TOKEN_KEY);
  }

  async verifyRefreshToken(token) {
    try {
      jwt.verify(token, process.env.REFRESH_TOKEN_KEY);
    } catch {
      throw new InvariantError('refresh token tidak valid');
    }
  }

  async decodePayload(token) {
    const decoded = jwt.decode(token);
    return {
      id: decoded.id,
      username: decoded.username,
    };
  }
}

module.exports = JwtTokenManager;
