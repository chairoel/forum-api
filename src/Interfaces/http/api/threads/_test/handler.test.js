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

  it('should respond 201 with added comment', async () => {
    const addedComment = {
      id: 'comment-123',
      content: 'sebuah comment',
      owner: 'user-123',
    };
    const execute = jest.fn().mockResolvedValue(addedComment);
    const container = {
      getInstance: jest.fn().mockReturnValue({ execute }),
    };
    const handler = new ThreadsHandler(container);
    const json = jest.fn();
    const response = {
      status: jest.fn().mockReturnValue({ json }),
    };

    await handler.postCommentHandler({
      auth: { id: 'user-123' },
      params: { threadId: 'thread-123' },
      body: { content: 'sebuah comment' },
    }, response, jest.fn());

    expect(execute).toHaveBeenCalledWith({
      content: 'sebuah comment',
      threadId: 'thread-123',
      owner: 'user-123',
    });
    expect(response.status).toHaveBeenCalledWith(201);
    expect(json).toHaveBeenCalledWith({
      status: 'success',
      data: { addedComment },
    });
  });

  it('should forward comment error to next', async () => {
    const error = new InvariantError('payload salah');
    const container = {
      getInstance: jest.fn().mockReturnValue({
        execute: jest.fn().mockRejectedValue(error),
      }),
    };
    const handler = new ThreadsHandler(container);
    const next = jest.fn();

    await handler.postCommentHandler({
      auth: { id: 'user-123' },
      params: { threadId: 'thread-123' },
      body: {},
    }, {}, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  it('should respond 200 when deleting a comment', async () => {
    const execute = jest.fn().mockResolvedValue();
    const container = {
      getInstance: jest.fn().mockReturnValue({ execute }),
    };
    const handler = new ThreadsHandler(container);
    const json = jest.fn();
    const response = {
      status: jest.fn().mockReturnValue({ json }),
    };

    await handler.deleteCommentHandler({
      auth: { id: 'user-123' },
      params: { threadId: 'thread-123', commentId: 'comment-123' },
    }, response, jest.fn());

    expect(execute).toHaveBeenCalledWith({
      threadId: 'thread-123',
      commentId: 'comment-123',
      owner: 'user-123',
    });
    expect(response.status).toHaveBeenCalledWith(200);
    expect(json).toHaveBeenCalledWith({ status: 'success' });
  });

  it('should forward delete comment error to next', async () => {
    const error = new InvariantError('tidak ditemukan');
    const container = {
      getInstance: jest.fn().mockReturnValue({
        execute: jest.fn().mockRejectedValue(error),
      }),
    };
    const handler = new ThreadsHandler(container);
    const next = jest.fn();

    await handler.deleteCommentHandler({
      auth: { id: 'user-123' },
      params: { threadId: 'thread-123', commentId: 'comment-xxx' },
    }, {}, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  it('should respond 200 with thread detail', async () => {
    const thread = {
      id: 'thread-123',
      title: 'sebuah thread',
      body: 'sebuah body thread',
      date: '2021-08-08T07:19:09.775Z',
      username: 'dicoding',
      comments: [],
    };
    const execute = jest.fn().mockResolvedValue(thread);
    const container = {
      getInstance: jest.fn().mockReturnValue({ execute }),
    };
    const handler = new ThreadsHandler(container);
    const json = jest.fn();
    const response = {
      status: jest.fn().mockReturnValue({ json }),
    };

    await handler.getThreadHandler({
      params: { threadId: 'thread-123' },
    }, response, jest.fn());

    expect(execute).toHaveBeenCalledWith({ threadId: 'thread-123' });
    expect(response.status).toHaveBeenCalledWith(200);
    expect(json).toHaveBeenCalledWith({
      status: 'success',
      data: { thread },
    });
  });

  it('should forward get thread error to next', async () => {
    const error = new InvariantError('thread tidak ditemukan');
    const container = {
      getInstance: jest.fn().mockReturnValue({
        execute: jest.fn().mockRejectedValue(error),
      }),
    };
    const handler = new ThreadsHandler(container);
    const next = jest.fn();

    await handler.getThreadHandler({
      params: { threadId: 'thread-xxx' },
    }, {}, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  it('should respond 201 with added reply', async () => {
    const addedReply = {
      id: 'reply-123',
      content: 'sebuah balasan',
      owner: 'user-123',
    };
    const execute = jest.fn().mockResolvedValue(addedReply);
    const container = {
      getInstance: jest.fn().mockReturnValue({ execute }),
    };
    const handler = new ThreadsHandler(container);
    const json = jest.fn();
    const response = {
      status: jest.fn().mockReturnValue({ json }),
    };

    await handler.postReplyHandler({
      auth: { id: 'user-123' },
      params: { threadId: 'thread-123', commentId: 'comment-123' },
      body: { content: 'sebuah balasan' },
    }, response, jest.fn());

    expect(execute).toHaveBeenCalledWith({
      content: 'sebuah balasan',
      threadId: 'thread-123',
      commentId: 'comment-123',
      owner: 'user-123',
    });
    expect(response.status).toHaveBeenCalledWith(201);
    expect(json).toHaveBeenCalledWith({
      status: 'success',
      data: { addedReply },
    });
  });

  it('should forward add reply error to next', async () => {
    const error = new InvariantError('tidak dapat membuat balasan baru');
    const container = {
      getInstance: jest.fn().mockReturnValue({
        execute: jest.fn().mockRejectedValue(error),
      }),
    };
    const handler = new ThreadsHandler(container);
    const next = jest.fn();

    await handler.postReplyHandler({
      auth: { id: 'user-123' },
      params: { threadId: 'thread-123', commentId: 'comment-123' },
      body: {},
    }, {}, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  it('should respond 200 when deleting a reply', async () => {
    const execute = jest.fn().mockResolvedValue();
    const container = {
      getInstance: jest.fn().mockReturnValue({ execute }),
    };
    const handler = new ThreadsHandler(container);
    const json = jest.fn();
    const response = {
      status: jest.fn().mockReturnValue({ json }),
    };

    await handler.deleteReplyHandler({
      auth: { id: 'user-123' },
      params: {
        threadId: 'thread-123',
        commentId: 'comment-123',
        replyId: 'reply-123',
      },
    }, response, jest.fn());

    expect(execute).toHaveBeenCalledWith({
      threadId: 'thread-123',
      commentId: 'comment-123',
      replyId: 'reply-123',
      owner: 'user-123',
    });
    expect(response.status).toHaveBeenCalledWith(200);
    expect(json).toHaveBeenCalledWith({ status: 'success' });
  });

  it('should forward delete reply error to next', async () => {
    const error = new InvariantError('balasan tidak ditemukan');
    const container = {
      getInstance: jest.fn().mockReturnValue({
        execute: jest.fn().mockRejectedValue(error),
      }),
    };
    const handler = new ThreadsHandler(container);
    const next = jest.fn();

    await handler.deleteReplyHandler({
      auth: { id: 'user-123' },
      params: {
        threadId: 'thread-123',
        commentId: 'comment-123',
        replyId: 'reply-xxx',
      },
    }, {}, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  it('should respond 200 when toggling a like', async () => {
    const execute = jest.fn().mockResolvedValue();
    const container = {
      getInstance: jest.fn().mockReturnValue({ execute }),
    };
    const handler = new ThreadsHandler(container);
    const json = jest.fn();
    const response = {
      status: jest.fn().mockReturnValue({ json }),
    };

    await handler.putLikeHandler({
      auth: { id: 'user-123' },
      params: { threadId: 'thread-123', commentId: 'comment-123' },
    }, response, jest.fn());

    expect(execute).toHaveBeenCalledWith({
      threadId: 'thread-123',
      commentId: 'comment-123',
      userId: 'user-123',
    });
    expect(response.status).toHaveBeenCalledWith(200);
    expect(json).toHaveBeenCalledWith({ status: 'success' });
  });

  it('should forward toggle like error to next', async () => {
    const error = new InvariantError('komentar tidak ditemukan');
    const container = {
      getInstance: jest.fn().mockReturnValue({
        execute: jest.fn().mockRejectedValue(error),
      }),
    };
    const handler = new ThreadsHandler(container);
    const next = jest.fn();

    await handler.putLikeHandler({
      auth: { id: 'user-123' },
      params: { threadId: 'thread-123', commentId: 'comment-xxx' },
    }, {}, next);

    expect(next).toHaveBeenCalledWith(error);
  });
});
