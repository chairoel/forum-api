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
    const mockAddedComment = {
      id: 'comment-123',
      content: 'konten-dari-repository',
      owner: 'user-dari-repository',
    };
    const expectedAddedComment = new AddedComment({
      id: mockAddedComment.id,
      content: useCasePayload.content,
      owner: useCasePayload.owner,
    });
    const mockThreadRepository = {
      verifyThreadExists: jest.fn().mockResolvedValue(),
    };
    const mockCommentRepository = {
      addComment: jest.fn().mockResolvedValue(mockAddedComment),
    };
    const addCommentUseCase = new AddCommentUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
    });

    const addedComment = await addCommentUseCase.execute(useCasePayload);

    expect(addedComment).toStrictEqual(expectedAddedComment);
    expect(mockThreadRepository.verifyThreadExists)
      .toHaveBeenCalledWith(useCasePayload.threadId);
    expect(mockCommentRepository.addComment).toHaveBeenCalledWith({
      content: useCasePayload.content,
      threadId: useCasePayload.threadId,
      owner: useCasePayload.owner,
    });
    expect(mockThreadRepository.verifyThreadExists.mock.invocationCallOrder[0])
      .toBeLessThan(mockCommentRepository.addComment.mock.invocationCallOrder[0]);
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
