const InvariantError = require('../InvariantError');
const NotFoundError = require('../NotFoundError');
const AuthenticationError = require('../AuthenticationError');
const AuthorizationError = require('../AuthorizationError');

describe('ClientError subclasses', () => {
  it('should create client errors with the expected status code', () => {
    expect(new InvariantError('bad').statusCode).toEqual(400);
    expect(new InvariantError('bad').name).toEqual('InvariantError');
    expect(new NotFoundError('missing').statusCode).toEqual(404);
    expect(new AuthenticationError('denied').statusCode).toEqual(401);
    expect(new AuthorizationError('forbidden').statusCode).toEqual(403);
    expect(new AuthorizationError('forbidden').message).toEqual('forbidden');
  });
});
