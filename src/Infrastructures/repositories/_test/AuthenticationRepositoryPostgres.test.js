const pool = require('../../database/postgres/pool');
const AuthenticationRepositoryPostgres = require('../AuthenticationRepositoryPostgres');
const AuthenticationsTableTestHelper = require('../../../../tests/AuthenticationsTableTestHelper');
const truncateTables = require('../../../../tests/truncateTables');
const InvariantError = require('../../../Commons/exceptions/InvariantError');

describe('AuthenticationRepositoryPostgres', () => {
  afterEach(async () => {
    await truncateTables();
  });

  afterAll(async () => {
    await pool.end();
  });

  it('should persist refresh token', async () => {
    const authenticationRepository = new AuthenticationRepositoryPostgres(pool);

    await authenticationRepository.addToken('refresh_token');
    const tokens = await AuthenticationsTableTestHelper.findToken('refresh_token');

    expect(tokens).toHaveLength(1);
    expect(tokens[0].token).toEqual('refresh_token');
  });

  it('should not throw when token is available in database', async () => {
    await AuthenticationsTableTestHelper.addToken('refresh_token');
    const authenticationRepository = new AuthenticationRepositoryPostgres(pool);

    await expect(authenticationRepository.checkAvailabilityToken('refresh_token'))
      .resolves.toBeUndefined();
  });

  it('should throw InvariantError when token is not available in database', async () => {
    const authenticationRepository = new AuthenticationRepositoryPostgres(pool);

    await expect(authenticationRepository.checkAvailabilityToken('refresh_token'))
      .rejects.toThrow(new InvariantError('refresh token tidak ditemukan di database'));
  });

  it('should delete token from database', async () => {
    await AuthenticationsTableTestHelper.addToken('refresh_token');
    const authenticationRepository = new AuthenticationRepositoryPostgres(pool);

    await authenticationRepository.deleteToken('refresh_token');
    const tokens = await AuthenticationsTableTestHelper.findToken('refresh_token');

    expect(tokens).toHaveLength(0);
  });
});
