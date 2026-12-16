const RefreshAuthentication = require('../RefreshAuthentication');
const InvariantError = require('../../../../Commons/exceptions/InvariantError');

describe('RefreshAuthentication entities', () => {
  it('should create RefreshAuthentication correctly', () => {
    const payload = { refreshToken: 'refresh_token' };

    const refreshAuthentication = new RefreshAuthentication(payload);

    expect(refreshAuthentication.refreshToken).toEqual(payload.refreshToken);
  });

  it.each([
    [undefined],
    [{}],
  ])('should throw InvariantError when refresh token is missing %#', (payload) => {
    expect(() => new RefreshAuthentication(payload)).toThrow(InvariantError);
  });

  it('should throw InvariantError when refresh token is not a string', () => {
    expect(() => new RefreshAuthentication({ refreshToken: 123 })).toThrow(InvariantError);
  });
});
