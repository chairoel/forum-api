const BcryptPasswordHash = require('../BcryptPasswordHash');
const AuthenticationError = require('../../../Commons/exceptions/AuthenticationError');

describe('BcryptPasswordHash', () => {
  it('should hash password and compare matching password', async () => {
    const bcryptPasswordHash = new BcryptPasswordHash(1);

    const encrypted = await bcryptPasswordHash.hash('secret');

    await expect(bcryptPasswordHash.compare('secret', encrypted)).resolves.toBeUndefined();
  });

  it('should throw AuthenticationError when password does not match', async () => {
    const bcryptPasswordHash = new BcryptPasswordHash(1);

    const encrypted = await bcryptPasswordHash.hash('secret');

    await expect(bcryptPasswordHash.compare('wrong', encrypted)).rejects.toThrow(AuthenticationError);
  });
});
