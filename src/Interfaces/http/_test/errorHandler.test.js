const InvariantError = require('../../../Commons/exceptions/InvariantError');
const errorHandler = require('../errorHandler');

describe('errorHandler', () => {
  it('should forward the error when headers are already sent', () => {
    const error = new Error('late');
    const response = { headersSent: true };
    const next = jest.fn();

    errorHandler(error, {}, response, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  it('should map ClientError to fail response', () => {
    const json = jest.fn();
    const response = {
      headersSent: false,
      status: jest.fn().mockReturnValue({ json }),
    };

    errorHandler(new InvariantError('payload salah'), {}, response, jest.fn());

    expect(response.status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({
      status: 'fail',
      message: 'payload salah',
    });
  });

  it('should map unknown error to 500', () => {
    const json = jest.fn();
    const response = {
      headersSent: false,
      status: jest.fn().mockReturnValue({ json }),
    };

    errorHandler(new Error('boom'), {}, response, jest.fn());

    expect(response.status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      status: 'error',
      message: 'terjadi kegagalan pada server kami',
    });
  });
});
