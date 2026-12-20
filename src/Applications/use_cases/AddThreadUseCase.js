const AddThread = require('../../Domains/threads/entities/AddThread');
const AddedThread = require('../../Domains/threads/entities/AddedThread');

class AddThreadUseCase {
  constructor({ threadRepository }) {
    this._threadRepository = threadRepository;
  }

  async execute(useCasePayload) {
    const { title, body, owner } = useCasePayload;
    const addThread = new AddThread({ title, body });
    const addedThread = await this._threadRepository.addThread(addThread, owner);

    return new AddedThread({
      id: addedThread.id,
      title: addThread.title,
      owner,
    });
  }
}

module.exports = AddThreadUseCase;
