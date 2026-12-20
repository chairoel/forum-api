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
    const mockAddedReply = {
      id: 'reply-123',
      content: 'konten-dari-repository',
      owner: 'user-dari-repository',
    };
    const expectedAddedReply = new AddedReply({
      id: mockAddedReply.id,
      content: useCasePayload.content,
      owner: useCasePayload.owner,
    });
    const mockThreadRepository = {
      verifyThreadExists: jest.fn().mockResolvedValue(),
    };
    const mockCommentRepository = {
      verifyCommentOwner: jest.fn().mockResolvedValue('user-456'),
    };
    const mockReplyRepository = {
      addReply: jest.fn().mockResolvedValue(mockAddedReply),
    };
    const addReplyUseCase = new AddReplyUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      replyRepository: mockReplyRepository,
    });

    const addedReply = await addReplyUseCase.execute(useCasePayload);

    expect(addedReply).toStrictEqual(expectedAddedReply);
    expect(mockThreadRepository.verifyThreadExists)
      .toHaveBeenCalledWith(useCasePayload.threadId);
    expect(mockCommentRepository.verifyCommentOwner).toHaveBeenCalledWith({
      commentId: useCasePayload.commentId,
      threadId: useCasePayload.threadId,
    });
    expect(mockReplyRepository.addReply).toHaveBeenCalledWith({
      content: useCasePayload.content,
      commentId: useCasePayload.commentId,
      owner: useCasePayload.owner,
    });

    const verifyThreadOrder = mockThreadRepository.verifyThreadExists.mock.invocationCallOrder[0];
    const verifyCommentOrder = mockCommentRepository.verifyCommentOwner.mock.invocationCallOrder[0];
    const addReplyOrder = mockReplyRepository.addReply.mock.invocationCallOrder[0];
    expect(verifyThreadOrder).toBeLessThan(verifyCommentOrder);
    expect(verifyCommentOrder).toBeLessThan(addReplyOrder);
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
