const ThreadsHandler = require('../handler');
const InvariantError = require('../../../../../Commons/exceptions/InvariantError');

describe('ThreadsHandler', () => {
  it('should respond 201 with added thread', async () => {
    const addedThread = {
      id: 'thread-123',
      title: 'sebuah thread',
      owner: 'user-123',
    };
    const execute = jest.fn().mockResolvedValue(addedThread);
    const container = {
      getInstance: jest.fn().mockReturnValue({ execute }),
    };
    const handler = new ThreadsHandler(container);
    const json = jest.fn();
    const response = {
      status: jest.fn().mockReturnValue({ json }),
    };
    const next = jest.fn();

    await handler.postThreadHandler({
      auth: { id: 'user-123' },
      body: { title: 'sebuah thread', body: 'sebuah body thread' },
    }, response, next);

    expect(execute).toHaveBeenCalledWith({
      title: 'sebuah thread',
      body: 'sebuah body thread',
      owner: 'user-123',
    });
    expect(response.status).toHaveBeenCalledWith(201);
    expect(json).toHaveBeenCalledWith({
      status: 'success',
      data: { addedThread },
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('should forward error to next', async () => {
    const error = new InvariantError('payload salah');
    const container = {
      getInstance: jest.fn().mockReturnValue({
        execute: jest.fn().mockRejectedValue(error),
      }),
    };
    const handler = new ThreadsHandler(container);
    const next = jest.fn();

    await handler.postThreadHandler({
      auth: { id: 'user-123' },
      body: {},
    }, {}, next);

    expect(next).toHaveBeenCalledWith(error);
  });
});
