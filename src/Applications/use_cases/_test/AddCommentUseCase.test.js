const AddCommentUseCase = require('../AddCommentUseCase');
const AddedComment = require('../../../Domains/comments/entities/AddedComment');
const InvariantError = require('../../../Commons/exceptions/InvariantError');
const NotFoundError = require('../../../Commons/exceptions/NotFoundError');

describe('AddCommentUseCase', () => {
  it('should orchestrate the add comment action correctly', async () => {
    const useCasePayload = {
      content: 'sebuah comment',
      threadId: 'thread-123',
      owner: 'user-123',
    };
    const mockThreadRepository = {
      verifyThreadExists: jest.fn().mockResolvedValue(),
    };
    const mockCommentRepository = {
      addComment: jest.fn().mockImplementation(() => Promise.resolve({
        id: 'comment-123',
        content: 'sebuah comment',
        owner: 'user-123',
      })),
    };
    const addCommentUseCase = new AddCommentUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
    });

    const addedComment = await addCommentUseCase.execute(useCasePayload);

    expect(addedComment).toStrictEqual(new AddedComment({
      id: 'comment-123',
      content: 'sebuah comment',
      owner: 'user-123',
    }));
    expect(mockThreadRepository.verifyThreadExists).toHaveBeenCalledWith('thread-123');
    expect(mockCommentRepository.addComment).toHaveBeenCalledWith({
      content: 'sebuah comment',
      threadId: 'thread-123',
      owner: 'user-123',
    });
  });

  it('should throw NotFoundError and not add comment when thread does not exist', async () => {
    const mockThreadRepository = {
      verifyThreadExists: jest.fn()
        .mockRejectedValue(new NotFoundError('thread tidak ditemukan')),
    };
    const mockCommentRepository = { addComment: jest.fn() };
    const addCommentUseCase = new AddCommentUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
    });

    await expect(addCommentUseCase.execute({
      content: 'sebuah comment',
      threadId: 'thread-123',
      owner: 'user-123',
    })).rejects.toThrow(NotFoundError);
    expect(mockCommentRepository.addComment).not.toHaveBeenCalled();
  });

  it('should not call repository when content is missing', async () => {
    const mockThreadRepository = { verifyThreadExists: jest.fn() };
    const mockCommentRepository = { addComment: jest.fn() };
    const addCommentUseCase = new AddCommentUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
    });

    await expect(addCommentUseCase.execute({
      threadId: 'thread-123',
      owner: 'user-123',
    })).rejects.toThrow(InvariantError);
    expect(mockThreadRepository.verifyThreadExists).not.toHaveBeenCalled();
    expect(mockCommentRepository.addComment).not.toHaveBeenCalled();
  });
});
