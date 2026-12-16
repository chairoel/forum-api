const bcrypt = require('bcryptjs');
const PasswordHash = require('../../Applications/security/PasswordHash');
const AuthenticationError = require('../../Commons/exceptions/AuthenticationError');

class BcryptPasswordHash extends PasswordHash {
  constructor(saltRound) {
    super();
    this._saltRound = saltRound;
  }

  async hash(password) {
    return bcrypt.hash(password, this._saltRound);
  }

  async compare(password, hashedPassword) {
    const result = await bcrypt.compare(password, hashedPassword);

    if (!result) {
      throw new AuthenticationError('kredensial yang Anda masukkan salah');
    }
  }
}

module.exports = BcryptPasswordHash;
