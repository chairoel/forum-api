const UserLogin = require('../UserLogin');
const InvariantError = require('../../../../Commons/exceptions/InvariantError');

describe('UserLogin entities', () => {
  it('should create UserLogin correctly', () => {
    const payload = {
      username: 'dicoding',
      password: 'secret',
    };

    const userLogin = new UserLogin(payload);

    expect(userLogin.username).toEqual(payload.username);
    expect(userLogin.password).toEqual(payload.password);
  });

  it.each([
    [undefined],
    [{}],
    [{ password: 'secret' }],
    [{ username: 'dicoding' }],
  ])('should throw InvariantError when payload is incomplete %#', (payload) => {
    expect(() => new UserLogin(payload)).toThrow(InvariantError);
  });

  it('should throw InvariantError when payload does not meet data type', () => {
    const payload = {
      username: 123,
      password: 'secret',
    };

    expect(() => new UserLogin(payload)).toThrow(InvariantError);
  });
});
