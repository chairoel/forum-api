const jwt = require('jsonwebtoken');
const AuthenticationError = require('../../../Commons/exceptions/AuthenticationError');

const authentication = (request, response, next) => {
  const { authorization } = request.headers;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return next(new AuthenticationError('Missing authentication'));
  }

  const token = authorization.slice(7);

  try {
    const payload = jwt.verify(token, process.env.ACCESS_TOKEN_KEY);
    request.auth = {
      id: payload.id,
      username: payload.username,
    };
    return next();
  } catch {
    return next(new AuthenticationError('Missing authentication'));
  }
};

module.exports = authentication;
