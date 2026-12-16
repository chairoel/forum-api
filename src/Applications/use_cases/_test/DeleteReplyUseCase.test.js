const DeleteReplyUseCase = require('../DeleteReplyUseCase');
const NotFoundError = require('../../../Commons/exceptions/NotFoundError');
const AuthorizationError = require('../../../Commons/exceptions/AuthorizationError');

describe('DeleteReplyUseCase', () => {
  it('should orchestrate the delete reply action correctly', async () => {
    const useCasePayload = {
      threadId: 'thread-123',
      commentId: 'comment-123',
      replyId: 'reply-123',
      owner: 'user-123',
    };
    const mockThreadRepository = {
      verifyThreadExists: jest.fn().mockResolvedValue(),
    };
    const mockCommentRepository = {
      verifyCommentOwner: jest.fn().mockResolvedValue('user-456'),
    };
    const mockReplyRepository = {
      verifyReplyOwner: jest.fn().mockResolvedValue('user-123'),
      deleteReply: jest.fn().mockResolvedValue(),
    };
    const deleteReplyUseCase = new DeleteReplyUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      replyRepository: mockReplyRepository,
    });

    await deleteReplyUseCase.execute(useCasePayload);

    expect(mockThreadRepository.verifyThreadExists).toHaveBeenCalledWith('thread-123');
    expect(mockCommentRepository.verifyCommentOwner).toHaveBeenCalledWith({
      commentId: 'comment-123',
      threadId: 'thread-123',
    });
    expect(mockReplyRepository.verifyReplyOwner).toHaveBeenCalledWith({
      replyId: 'reply-123',
      commentId: 'comment-123',
    });
    expect(mockReplyRepository.deleteReply).toHaveBeenCalledWith('reply-123');
  });

  it('should not call comment or reply repository when thread does not exist', async () => {
    const mockThreadRepository = {
      verifyThreadExists: jest.fn()
        .mockRejectedValue(new NotFoundError('thread tidak ditemukan')),
    };
    const mockCommentRepository = { verifyCommentOwner: jest.fn() };
    const mockReplyRepository = {
      verifyReplyOwner: jest.fn(),
      deleteReply: jest.fn(),
    };
    const deleteReplyUseCase = new DeleteReplyUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      replyRepository: mockReplyRepository,
    });

    await expect(deleteReplyUseCase.execute({
      threadId: 'thread-xxx',
      commentId: 'comment-123',
      replyId: 'reply-123',
      owner: 'user-123',
    })).rejects.toThrow(NotFoundError);
    expect(mockCommentRepository.verifyCommentOwner).not.toHaveBeenCalled();
    expect(mockReplyRepository.verifyReplyOwner).not.toHaveBeenCalled();
    expect(mockReplyRepository.deleteReply).not.toHaveBeenCalled();
  });

  it('should not verify reply when comment is not on the thread', async () => {
    const mockThreadRepository = {
      verifyThreadExists: jest.fn().mockResolvedValue(),
    };
    const mockCommentRepository = {
      verifyCommentOwner: jest.fn()
        .mockRejectedValue(new NotFoundError('komentar tidak ditemukan')),
    };
    const mockReplyRepository = {
      verifyReplyOwner: jest.fn(),
      deleteReply: jest.fn(),
    };
    const deleteReplyUseCase = new DeleteReplyUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      replyRepository: mockReplyRepository,
    });

    await expect(deleteReplyUseCase.execute({
      threadId: 'thread-123',
      commentId: 'comment-xxx',
      replyId: 'reply-123',
      owner: 'user-123',
    })).rejects.toThrow(NotFoundError);
    expect(mockReplyRepository.verifyReplyOwner).not.toHaveBeenCalled();
    expect(mockReplyRepository.deleteReply).not.toHaveBeenCalled();
  });

  it('should not delete reply when reply is not on the comment', async () => {
    const mockThreadRepository = {
      verifyThreadExists: jest.fn().mockResolvedValue(),
    };
    const mockCommentRepository = {
      verifyCommentOwner: jest.fn().mockResolvedValue('user-123'),
    };
    const mockReplyRepository = {
      verifyReplyOwner: jest.fn()
        .mockRejectedValue(new NotFoundError('balasan tidak ditemukan')),
      deleteReply: jest.fn(),
    };
    const deleteReplyUseCase = new DeleteReplyUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      replyRepository: mockReplyRepository,
    });

    await expect(deleteReplyUseCase.execute({
      threadId: 'thread-123',
      commentId: 'comment-123',
      replyId: 'reply-xxx',
      owner: 'user-123',
    })).rejects.toThrow(NotFoundError);
    expect(mockReplyRepository.deleteReply).not.toHaveBeenCalled();
  });

  it('should throw AuthorizationError and not delete when owner does not match', async () => {
    const mockThreadRepository = {
      verifyThreadExists: jest.fn().mockResolvedValue(),
    };
    const mockCommentRepository = {
      verifyCommentOwner: jest.fn().mockResolvedValue('user-456'),
    };
    const mockReplyRepository = {
      verifyReplyOwner: jest.fn().mockResolvedValue('user-123'),
      deleteReply: jest.fn(),
    };
    const deleteReplyUseCase = new DeleteReplyUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      replyRepository: mockReplyRepository,
    });

    await expect(deleteReplyUseCase.execute({
      threadId: 'thread-123',
      commentId: 'comment-123',
      replyId: 'reply-123',
      owner: 'user-456',
    })).rejects.toThrow(AuthorizationError);
    expect(mockReplyRepository.deleteReply).not.toHaveBeenCalled();
  });
});
