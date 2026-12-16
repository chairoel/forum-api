const AddThreadUseCase = require('../AddThreadUseCase');
const AddThread = require('../../../Domains/threads/entities/AddThread');
const AddedThread = require('../../../Domains/threads/entities/AddedThread');
const InvariantError = require('../../../Commons/exceptions/InvariantError');

describe('AddThreadUseCase', () => {
  it('should orchestrate the add thread action correctly', async () => {
    const useCasePayload = {
      title: 'sebuah thread',
      body: 'sebuah body thread',
      owner: 'user-123',
    };
    const mockThreadRepository = {
      addThread: jest.fn().mockImplementation(() => Promise.resolve({
        id: 'thread-123',
        title: 'sebuah thread',
        owner: 'user-123',
      })),
    };
    const addThreadUseCase = new AddThreadUseCase({
      threadRepository: mockThreadRepository,
    });

    const addedThread = await addThreadUseCase.execute(useCasePayload);

    expect(addedThread).toStrictEqual(new AddedThread({
      id: 'thread-123',
      title: 'sebuah thread',
      owner: 'user-123',
    }));
    expect(mockThreadRepository.addThread).toHaveBeenCalledWith(
      new AddThread({
        title: useCasePayload.title,
        body: useCasePayload.body,
      }),
      useCasePayload.owner,
    );
  });

  it('should throw InvariantError and not call repository when title is missing', async () => {
    const mockThreadRepository = { addThread: jest.fn() };
    const addThreadUseCase = new AddThreadUseCase({
      threadRepository: mockThreadRepository,
    });

    await expect(addThreadUseCase.execute({
      body: 'sebuah body thread',
      owner: 'user-123',
    })).rejects.toThrow(InvariantError);
    expect(mockThreadRepository.addThread).not.toHaveBeenCalled();
  });
});
