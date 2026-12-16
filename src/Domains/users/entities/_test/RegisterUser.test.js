const RegisterUser = require('../RegisterUser');
const InvariantError = require('../../../../Commons/exceptions/InvariantError');

describe('RegisterUser entities', () => {
  it('should create RegisterUser correctly', () => {
    const payload = {
      username: 'dicoding',
      password: 'secret',
      fullname: 'Dicoding Indonesia',
    };

    const registerUser = new RegisterUser(payload);

    expect(registerUser.username).toEqual(payload.username);
    expect(registerUser.password).toEqual(payload.password);
    expect(registerUser.fullname).toEqual(payload.fullname);
  });

  it.each([
    [undefined],
    [{}],
    [{ password: 'secret', fullname: 'Dicoding Indonesia' }],
    [{ username: 'dicoding', fullname: 'Dicoding Indonesia' }],
    [{ username: 'dicoding', password: 'secret' }],
  ])('should throw InvariantError when payload is incomplete %#', (payload) => {
    expect(() => new RegisterUser(payload)).toThrow(InvariantError);
  });

  it('should throw InvariantError when payload does not meet data type', () => {
    const payload = {
      username: 123,
      password: true,
      fullname: [],
    };

    expect(() => new RegisterUser(payload)).toThrow(InvariantError);
  });

  it('should throw InvariantError when username exceeds 50 characters', () => {
    const payload = {
      username: 'd'.repeat(51),
      password: 'secret',
      fullname: 'Dicoding Indonesia',
    };

    expect(() => new RegisterUser(payload)).toThrow(InvariantError);
  });

  it('should throw InvariantError when username contains restricted character', () => {
    const payload = {
      username: 'dico ding',
      password: 'secret',
      fullname: 'Dicoding Indonesia',
    };

    expect(() => new RegisterUser(payload))
      .toThrow('tidak dapat membuat user baru karena username mengandung karakter terlarang');
  });
});
