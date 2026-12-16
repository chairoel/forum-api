const jwt = require('jsonwebtoken');
const AuthenticationError = require('../../../../Commons/exceptions/AuthenticationError');
const authentication = require('../authentication');

describe('authentication middleware', () => {
  it('should reject request without authorization header', () => {
    const next = jest.fn();

    authentication({ headers: {} }, {}, next);

    expect(next).toHaveBeenCalledWith(expect.any(AuthenticationError));
    expect(next.mock.calls[0][0].message).toEqual('Missing authentication');
  });

  it('should reject request that does not use Bearer scheme', () => {
    const next = jest.fn();

    authentication({ headers: { authorization: 'Basic abc' } }, {}, next);

    expect(next.mock.calls[0][0].message).toEqual('Missing authentication');
  });

  it('should reject request with invalid access token', () => {
    const next = jest.fn();

    authentication({ headers: { authorization: 'Bearer xxx' } }, {}, next);

    expect(next.mock.calls[0][0].message).toEqual('Missing authentication');
  });

  it('should set request.auth when access token is valid', () => {
    const token = jwt.sign(
      { id: 'user-123', username: 'dicoding' },
      process.env.ACCESS_TOKEN_KEY,
    );
    const request = { headers: { authorization: `Bearer ${token}` } };
    const next = jest.fn();

    authentication(request, {}, next);

    expect(request.auth).toStrictEqual({ id: 'user-123', username: 'dicoding' });
    expect(next).toHaveBeenCalledWith();
  });
});
