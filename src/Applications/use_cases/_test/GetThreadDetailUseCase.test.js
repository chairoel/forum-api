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
          likeCount: 1,
        },
        {
          id: 'comment-456',
          username: 'dicoding',
          date: new Date('2021-08-08T07:26:21.338Z'),
          content: 'asli',
          isDelete: true,
          likeCount: 0,
        },
      ]),
    };
    const mockReplyRepository = {
      getRepliesByThreadId: jest.fn().mockResolvedValue([]),
    };
    const getThreadDetailUseCase = new GetThreadDetailUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      replyRepository: mockReplyRepository,
    });

    const thread = await getThreadDetailUseCase.execute({ threadId: 'thread-123' });

    expect(mockThreadRepository.getThreadById).toHaveBeenCalledWith('thread-123');
    expect(mockCommentRepository.getCommentsByThreadId).toHaveBeenCalledWith('thread-123');
    expect(thread.comments[0].content).toEqual('sebuah comment');
    expect(thread.comments[1].content).toEqual('**komentar telah dihapus**');
    expect(thread.comments[0].likeCount).toEqual(1);
    expect(thread.comments[1].likeCount).toEqual(0);
    expect(thread.comments[0].isDelete).toBeUndefined();
    expect(thread.comments[1].isDelete).toBeUndefined();
    expect(thread.comments.map((comment) => comment.id)).toEqual(['comment-123', 'comment-456']);
    expect(thread.comments[0].replies).toEqual([]);
    expect(thread.comments[1].replies).toEqual([]);
    expect(thread.date).toEqual('2021-08-08T07:19:09.775Z');
  });

  it('should group replies onto their comments and mask a deleted reply', async () => {
    const mockThreadRepository = {
      getThreadById: jest.fn().mockResolvedValue({
        id: 'thread-123',
        title: 'sebuah thread',
        body: 'sebuah body thread',
        date: '2021-08-08T07:19:09.775Z',
        username: 'dicoding',
      }),
    };
    const mockCommentRepository = {
      getCommentsByThreadId: jest.fn().mockResolvedValue([
        {
          id: 'comment-123',
          username: 'johndoe',
          date: '2021-08-08T07:22:33.555Z',
          content: 'sebuah comment',
          isDelete: false,
          likeCount: 0,
        },
        {
          id: 'comment-456',
          username: 'dicoding',
          date: '2021-08-08T07:26:21.338Z',
          content: 'komentar lain',
          isDelete: false,
          likeCount: 0,
        },
      ]),
    };
    const mockReplyRepository = {
      getRepliesByThreadId: jest.fn().mockResolvedValue([
        {
          id: 'reply-123',
          commentId: 'comment-123',
          username: 'dicoding',
          date: new Date('2021-08-08T07:59:18.982Z'),
          content: 'sebuah balasan',
          isDelete: false,
        },
        {
          id: 'reply-456',
          commentId: 'comment-123',
          username: 'johndoe',
          date: new Date('2021-08-08T07:59:48.766Z'),
          content: 'asli',
          isDelete: true,
        },
      ]),
    };
    const getThreadDetailUseCase = new GetThreadDetailUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      replyRepository: mockReplyRepository,
    });

    const thread = await getThreadDetailUseCase.execute({ threadId: 'thread-123' });

    expect(thread.comments[0].replies).toHaveLength(2);
    expect(thread.comments[0].replies[0].content).toEqual('sebuah balasan');
    expect(thread.comments[0].replies[1].content).toEqual('**balasan telah dihapus**');
    expect(thread.comments[0].replies[0].commentId).toBeUndefined();
    expect(thread.comments[0].replies[0].isDelete).toBeUndefined();
    expect(thread.comments[1].replies).toEqual([]);
  });

  it('should not get comments when thread does not exist', async () => {
    const mockThreadRepository = {
      getThreadById: jest.fn().mockRejectedValue(new NotFoundError('thread tidak ditemukan')),
    };
    const mockCommentRepository = {
      getCommentsByThreadId: jest.fn(),
    };
    const mockReplyRepository = {
      getRepliesByThreadId: jest.fn(),
    };
    const getThreadDetailUseCase = new GetThreadDetailUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      replyRepository: mockReplyRepository,
    });

    await expect(getThreadDetailUseCase.execute({ threadId: 'thread-xxx' }))
      .rejects.toThrow(NotFoundError);
    expect(mockCommentRepository.getCommentsByThreadId).not.toHaveBeenCalled();
    expect(mockReplyRepository.getRepliesByThreadId).not.toHaveBeenCalled();
  });
});
