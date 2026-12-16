const NewAuth = require('../NewAuth');
const InvariantError = require('../../../../Commons/exceptions/InvariantError');

describe('NewAuth entities', () => {
  it('should create NewAuth correctly', () => {
    const payload = {
      accessToken: 'access_token',
      refreshToken: 'refresh_token',
    };

    const newAuth = new NewAuth(payload);

    expect(newAuth.accessToken).toEqual(payload.accessToken);
    expect(newAuth.refreshToken).toEqual(payload.refreshToken);
  });

  it.each([
    [undefined],
    [{}],
    [{ refreshToken: 'refresh_token' }],
    [{ accessToken: 'access_token' }],
  ])('should throw InvariantError when payload is incomplete %#', (payload) => {
    expect(() => new NewAuth(payload)).toThrow(InvariantError);
  });

  it('should throw InvariantError when payload does not meet data type', () => {
    const payload = {
      accessToken: 123,
      refreshToken: 'refresh_token',
    };

    expect(() => new NewAuth(payload)).toThrow(InvariantError);
  });
});
