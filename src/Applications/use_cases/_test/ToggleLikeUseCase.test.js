const ToggleLikeUseCase = require('../ToggleLikeUseCase');
const NotFoundError = require('../../../Commons/exceptions/NotFoundError');

describe('ToggleLikeUseCase', () => {
  it('should add like when user has not liked the comment', async () => {
    const useCasePayload = {
      threadId: 'thread-123',
      commentId: 'comment-123',
      userId: 'user-123',
    };
    const mockThreadRepository = {
      verifyThreadExists: jest.fn().mockResolvedValue(),
    };
    const mockCommentRepository = {
      verifyCommentOwner: jest.fn().mockResolvedValue('user-456'),
    };
    const mockLikeRepository = {
      verifyLike: jest.fn().mockResolvedValue(false),
      addLike: jest.fn().mockResolvedValue(),
      deleteLike: jest.fn().mockResolvedValue(),
    };
    const toggleLikeUseCase = new ToggleLikeUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      likeRepository: mockLikeRepository,
    });

    await toggleLikeUseCase.execute(useCasePayload);

    expect(mockThreadRepository.verifyThreadExists)
      .toHaveBeenCalledWith(useCasePayload.threadId);
    expect(mockCommentRepository.verifyCommentOwner).toHaveBeenCalledWith({
      commentId: useCasePayload.commentId,
      threadId: useCasePayload.threadId,
    });
    expect(mockLikeRepository.verifyLike).toHaveBeenCalledWith({
      commentId: useCasePayload.commentId,
      userId: useCasePayload.userId,
    });
    expect(mockLikeRepository.addLike).toHaveBeenCalledWith({
      commentId: useCasePayload.commentId,
      userId: useCasePayload.userId,
    });
    expect(mockLikeRepository.deleteLike).not.toHaveBeenCalled();

    const verifyThreadOrder = mockThreadRepository.verifyThreadExists.mock.invocationCallOrder[0];
    const verifyCommentOrder = mockCommentRepository.verifyCommentOwner.mock.invocationCallOrder[0];
    const verifyLikeOrder = mockLikeRepository.verifyLike.mock.invocationCallOrder[0];
    const addLikeOrder = mockLikeRepository.addLike.mock.invocationCallOrder[0];
    expect(verifyThreadOrder).toBeLessThan(verifyCommentOrder);
    expect(verifyCommentOrder).toBeLessThan(verifyLikeOrder);
    expect(verifyLikeOrder).toBeLessThan(addLikeOrder);
  });

  it('should delete like when user has already liked the comment', async () => {
    const useCasePayload = {
      threadId: 'thread-123',
      commentId: 'comment-123',
      userId: 'user-123',
    };
    const mockThreadRepository = {
      verifyThreadExists: jest.fn().mockResolvedValue(),
    };
    const mockCommentRepository = {
      verifyCommentOwner: jest.fn().mockResolvedValue('user-123'),
    };
    const mockLikeRepository = {
      verifyLike: jest.fn().mockResolvedValue(true),
      addLike: jest.fn().mockResolvedValue(),
      deleteLike: jest.fn().mockResolvedValue(),
    };
    const toggleLikeUseCase = new ToggleLikeUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      likeRepository: mockLikeRepository,
    });

    await toggleLikeUseCase.execute(useCasePayload);

    expect(mockLikeRepository.deleteLike).toHaveBeenCalledWith({
      commentId: useCasePayload.commentId,
      userId: useCasePayload.userId,
    });
    expect(mockLikeRepository.addLike).not.toHaveBeenCalled();
  });

  it('should throw NotFoundError and not write like when thread does not exist', async () => {
    const mockThreadRepository = {
      verifyThreadExists: jest.fn()
        .mockRejectedValue(new NotFoundError('thread tidak ditemukan')),
    };
    const mockCommentRepository = {
      verifyCommentOwner: jest.fn(),
    };
    const mockLikeRepository = {
      verifyLike: jest.fn(),
      addLike: jest.fn(),
      deleteLike: jest.fn(),
    };
    const toggleLikeUseCase = new ToggleLikeUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      likeRepository: mockLikeRepository,
    });

    await expect(toggleLikeUseCase.execute({
      threadId: 'thread-xxx',
      commentId: 'comment-123',
      userId: 'user-123',
    })).rejects.toThrow(NotFoundError);
    expect(mockCommentRepository.verifyCommentOwner).not.toHaveBeenCalled();
    expect(mockLikeRepository.verifyLike).not.toHaveBeenCalled();
    expect(mockLikeRepository.addLike).not.toHaveBeenCalled();
    expect(mockLikeRepository.deleteLike).not.toHaveBeenCalled();
  });

  it('should throw NotFoundError and not write like when comment is not on the thread', async () => {
    const mockThreadRepository = {
      verifyThreadExists: jest.fn().mockResolvedValue(),
    };
    const mockCommentRepository = {
      verifyCommentOwner: jest.fn()
        .mockRejectedValue(new NotFoundError('komentar tidak ditemukan')),
    };
    const mockLikeRepository = {
      verifyLike: jest.fn(),
      addLike: jest.fn(),
      deleteLike: jest.fn(),
    };
    const toggleLikeUseCase = new ToggleLikeUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      likeRepository: mockLikeRepository,
    });

    await expect(toggleLikeUseCase.execute({
      threadId: 'thread-123',
      commentId: 'comment-xxx',
      userId: 'user-123',
    })).rejects.toThrow(NotFoundError);
    expect(mockLikeRepository.verifyLike).not.toHaveBeenCalled();
    expect(mockLikeRepository.addLike).not.toHaveBeenCalled();
    expect(mockLikeRepository.deleteLike).not.toHaveBeenCalled();
  });
});
