const DeleteCommentUseCase = require('../DeleteCommentUseCase');
const NotFoundError = require('../../../Commons/exceptions/NotFoundError');
const AuthorizationError = require('../../../Commons/exceptions/AuthorizationError');

describe('DeleteCommentUseCase', () => {
  it('should orchestrate the delete comment action correctly', async () => {
    const useCasePayload = {
      threadId: 'thread-123',
      commentId: 'comment-123',
      owner: 'user-123',
    };
    const mockThreadRepository = {
      verifyThreadExists: jest.fn().mockResolvedValue(),
    };
    const mockCommentRepository = {
      verifyCommentOwner: jest.fn().mockResolvedValue('user-123'),
      deleteComment: jest.fn().mockResolvedValue(),
    };
    const deleteCommentUseCase = new DeleteCommentUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
    });

    await deleteCommentUseCase.execute(useCasePayload);

    expect(mockThreadRepository.verifyThreadExists).toHaveBeenCalledWith('thread-123');
    expect(mockCommentRepository.verifyCommentOwner).toHaveBeenCalledWith({
      commentId: 'comment-123',
      threadId: 'thread-123',
    });
    expect(mockCommentRepository.deleteComment).toHaveBeenCalledWith('comment-123');
  });

  it('should not call comment repository when thread does not exist', async () => {
    const mockThreadRepository = {
      verifyThreadExists: jest.fn()
        .mockRejectedValue(new NotFoundError('thread tidak ditemukan')),
    };
    const mockCommentRepository = {
      verifyCommentOwner: jest.fn(),
      deleteComment: jest.fn(),
    };
    const deleteCommentUseCase = new DeleteCommentUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
    });

    await expect(deleteCommentUseCase.execute({
      threadId: 'thread-xxx',
      commentId: 'comment-123',
      owner: 'user-123',
    })).rejects.toThrow(NotFoundError);
    expect(mockCommentRepository.verifyCommentOwner).not.toHaveBeenCalled();
    expect(mockCommentRepository.deleteComment).not.toHaveBeenCalled();
  });

  it('should not delete comment when comment is not in the thread', async () => {
    const mockThreadRepository = {
      verifyThreadExists: jest.fn().mockResolvedValue(),
    };
    const mockCommentRepository = {
      verifyCommentOwner: jest.fn()
        .mockRejectedValue(new NotFoundError('komentar tidak ditemukan')),
      deleteComment: jest.fn(),
    };
    const deleteCommentUseCase = new DeleteCommentUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
    });

    await expect(deleteCommentUseCase.execute({
      threadId: 'thread-123',
      commentId: 'comment-xxx',
      owner: 'user-123',
    })).rejects.toThrow(NotFoundError);
    expect(mockCommentRepository.deleteComment).not.toHaveBeenCalled();
  });

  it('should throw AuthorizationError when owner does not match', async () => {
    const mockThreadRepository = {
      verifyThreadExists: jest.fn().mockResolvedValue(),
    };
    const mockCommentRepository = {
      verifyCommentOwner: jest.fn().mockResolvedValue('user-123'),
      deleteComment: jest.fn(),
    };
    const deleteCommentUseCase = new DeleteCommentUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
    });

    await expect(deleteCommentUseCase.execute({
      threadId: 'thread-123',
      commentId: 'comment-123',
      owner: 'user-456',
    })).rejects.toThrow(AuthorizationError);
    expect(mockCommentRepository.deleteComment).not.toHaveBeenCalled();
  });
});
