const ClientError = require('../../Commons/exceptions/ClientError');

const errorHandler = (error, request, response, next) => {
  if (response.headersSent) {
    return next(error);
  }

  if (error instanceof ClientError) {
    return response.status(error.statusCode).json({
      status: 'fail',
      message: error.message,
    });
  }

  return response.status(500).json({
    status: 'error',
    message: 'terjadi kegagalan pada server kami',
  });
};

module.exports = errorHandler;
