const GetThreadDetailUseCase = require('../GetThreadDetailUseCase');
const NotFoundError = require('../../../Commons/exceptions/NotFoundError');

describe('GetThreadDetailUseCase', () => {
  it('should mask deleted comment and keep the active comment', async () => {
    const mockThreadRepository = {
      getThreadById: jest.fn().mockResolvedValue({
        id: 'thread-123',
        title: 'sebuah thread',
        body: 'sebuah body thread',
        date: new Date('2021-08-08T07:19:09.775Z'),
        username: 'dicoding',
      }),
    };
    const mockCommentRepository = {
      getCommentsByThreadId: jest.fn().mockResolvedValue([
        {
          id: 'comment-123',
          username: 'johndoe',
          date: new Date('2021-08-08T07:22:33.555Z'),
          content: 'sebuah comment',
          isDelete: false,
        },
        {
          id: 'comment-456',
          username: 'dicoding',
          date: new Date('2021-08-08T07:26:21.338Z'),
          content: 'asli',
          isDelete: true,
        },
      ]),
    };
    const getThreadDetailUseCase = new GetThreadDetailUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
    });

    const thread = await getThreadDetailUseCase.execute({ threadId: 'thread-123' });

    expect(mockThreadRepository.getThreadById).toHaveBeenCalledWith('thread-123');
    expect(mockCommentRepository.getCommentsByThreadId).toHaveBeenCalledWith('thread-123');
    expect(thread.comments[0].content).toEqual('sebuah comment');
    expect(thread.comments[1].content).toEqual('**komentar telah dihapus**');
    expect(thread.comments[0].isDelete).toBeUndefined();
    expect(thread.comments[1].isDelete).toBeUndefined();
    expect(thread.comments.map((comment) => comment.id)).toEqual(['comment-123', 'comment-456']);
    expect(thread.date).toEqual('2021-08-08T07:19:09.775Z');
  });

  it('should not get comments when thread does not exist', async () => {
    const mockThreadRepository = {
      getThreadById: jest.fn().mockRejectedValue(new NotFoundError('thread tidak ditemukan')),
    };
    const mockCommentRepository = {
      getCommentsByThreadId: jest.fn(),
    };
    const getThreadDetailUseCase = new GetThreadDetailUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
    });

    await expect(getThreadDetailUseCase.execute({ threadId: 'thread-xxx' }))
      .rejects.toThrow(NotFoundError);
    expect(mockCommentRepository.getCommentsByThreadId).not.toHaveBeenCalled();
  });
});
