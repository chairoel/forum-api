const AddReplyUseCase = require('../AddReplyUseCase');
const AddedReply = require('../../../Domains/replies/entities/AddedReply');
const InvariantError = require('../../../Commons/exceptions/InvariantError');
const NotFoundError = require('../../../Commons/exceptions/NotFoundError');

describe('AddReplyUseCase', () => {
  it('should orchestrate the add reply action correctly', async () => {
    const useCasePayload = {
      content: 'sebuah balasan',
      threadId: 'thread-123',
      commentId: 'comment-123',
      owner: 'user-123',
    };
    const mockThreadRepository = {
      verifyThreadExists: jest.fn().mockResolvedValue(),
    };
    const mockCommentRepository = {
      verifyCommentOwner: jest.fn().mockResolvedValue('user-456'),
    };
    const mockReplyRepository = {
      addReply: jest.fn().mockImplementation(() => Promise.resolve({
        id: 'reply-123',
        content: 'sebuah balasan',
        owner: 'user-123',
      })),
    };
    const addReplyUseCase = new AddReplyUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      replyRepository: mockReplyRepository,
    });

    const addedReply = await addReplyUseCase.execute(useCasePayload);

    expect(addedReply).toStrictEqual(new AddedReply({
      id: 'reply-123',
      content: 'sebuah balasan',
      owner: 'user-123',
    }));
    expect(mockThreadRepository.verifyThreadExists).toHaveBeenCalledWith('thread-123');
    expect(mockCommentRepository.verifyCommentOwner).toHaveBeenCalledWith({
      commentId: 'comment-123',
      threadId: 'thread-123',
    });
    expect(mockReplyRepository.addReply).toHaveBeenCalledWith({
      content: 'sebuah balasan',
      commentId: 'comment-123',
      owner: 'user-123',
    });
  });

  it('should not call comment or reply repository when thread does not exist', async () => {
    const mockThreadRepository = {
      verifyThreadExists: jest.fn()
        .mockRejectedValue(new NotFoundError('thread tidak ditemukan')),
    };
    const mockCommentRepository = { verifyCommentOwner: jest.fn() };
    const mockReplyRepository = { addReply: jest.fn() };
    const addReplyUseCase = new AddReplyUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      replyRepository: mockReplyRepository,
    });

    await expect(addReplyUseCase.execute({
      content: 'sebuah balasan',
      threadId: 'thread-xxx',
      commentId: 'comment-123',
      owner: 'user-123',
    })).rejects.toThrow(NotFoundError);
    expect(mockCommentRepository.verifyCommentOwner).not.toHaveBeenCalled();
    expect(mockReplyRepository.addReply).not.toHaveBeenCalled();
  });

  it('should not add reply when comment is not on the thread', async () => {
    const mockThreadRepository = {
      verifyThreadExists: jest.fn().mockResolvedValue(),
    };
    const mockCommentRepository = {
      verifyCommentOwner: jest.fn()
        .mockRejectedValue(new NotFoundError('komentar tidak ditemukan')),
    };
    const mockReplyRepository = { addReply: jest.fn() };
    const addReplyUseCase = new AddReplyUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      replyRepository: mockReplyRepository,
    });

    await expect(addReplyUseCase.execute({
      content: 'sebuah balasan',
      threadId: 'thread-123',
      commentId: 'comment-xxx',
      owner: 'user-123',
    })).rejects.toThrow(NotFoundError);
    expect(mockReplyRepository.addReply).not.toHaveBeenCalled();
  });

  it.each([
    [{ threadId: 'thread-123', commentId: 'comment-123', owner: 'user-123' }],
    [{
      content: 123, threadId: 'thread-123', commentId: 'comment-123', owner: 'user-123',
    }],
  ])('should not call repository when content is invalid %#', async (payload) => {
    const mockThreadRepository = { verifyThreadExists: jest.fn() };
    const mockCommentRepository = { verifyCommentOwner: jest.fn() };
    const mockReplyRepository = { addReply: jest.fn() };
    const addReplyUseCase = new AddReplyUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      replyRepository: mockReplyRepository,
    });

    await expect(addReplyUseCase.execute(payload)).rejects.toThrow(InvariantError);
    expect(mockThreadRepository.verifyThreadExists).not.toHaveBeenCalled();
    expect(mockCommentRepository.verifyCommentOwner).not.toHaveBeenCalled();
    expect(mockReplyRepository.addReply).not.toHaveBeenCalled();
  });
});
