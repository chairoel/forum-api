const RegisteredUser = require('../RegisteredUser');
const InvariantError = require('../../../../Commons/exceptions/InvariantError');

describe('RegisteredUser entities', () => {
  it('should create RegisteredUser correctly', () => {
    const payload = {
      id: 'user-123',
      username: 'dicoding',
      fullname: 'Dicoding Indonesia',
    };

    const registeredUser = new RegisteredUser(payload);

    expect(registeredUser.id).toEqual(payload.id);
    expect(registeredUser.username).toEqual(payload.username);
    expect(registeredUser.fullname).toEqual(payload.fullname);
  });

  it.each([
    [undefined],
    [{}],
    [{ username: 'dicoding', fullname: 'Dicoding Indonesia' }],
    [{ id: 'user-123', fullname: 'Dicoding Indonesia' }],
    [{ id: 'user-123', username: 'dicoding' }],
  ])('should throw InvariantError when payload is incomplete %#', (payload) => {
    expect(() => new RegisteredUser(payload)).toThrow(InvariantError);
  });

  it('should throw InvariantError when payload does not meet data type', () => {
    const payload = {
      id: 123,
      username: 'dicoding',
      fullname: 'Dicoding Indonesia',
    };

    expect(() => new RegisteredUser(payload)).toThrow(InvariantError);
  });
});
