const JwtTokenManager = require('../JwtTokenManager');
const InvariantError = require('../../../Commons/exceptions/InvariantError');

describe('JwtTokenManager', () => {
  it('should create access token and refresh token that can be decoded', async () => {
    const jwtTokenManager = new JwtTokenManager();
    const payload = { username: 'dicoding', id: 'user-123' };

    const accessToken = await jwtTokenManager.createAccessToken(payload);
    const refreshToken = await jwtTokenManager.createRefreshToken(payload);

    await expect(jwtTokenManager.verifyRefreshToken(refreshToken)).resolves.toBeUndefined();
    await expect(jwtTokenManager.decodePayload(refreshToken)).resolves.toStrictEqual(payload);
    expect(typeof accessToken).toEqual('string');
    expect(accessToken).not.toEqual('');
  });

  it('should throw InvariantError when refresh token is invalid', async () => {
    const jwtTokenManager = new JwtTokenManager();

    await expect(jwtTokenManager.verifyRefreshToken('xxx'))
      .rejects.toThrow(InvariantError);
    await expect(jwtTokenManager.verifyRefreshToken('xxx'))
      .rejects.toThrow('refresh token tidak valid');
  });
});
