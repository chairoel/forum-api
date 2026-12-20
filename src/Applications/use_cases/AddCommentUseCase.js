const AddComment = require('../../Domains/comments/entities/AddComment');
const AddedComment = require('../../Domains/comments/entities/AddedComment');

class AddCommentUseCase {
  constructor({ threadRepository, commentRepository }) {
    this._threadRepository = threadRepository;
    this._commentRepository = commentRepository;
  }

  async execute(useCasePayload) {
    const { content, threadId, owner } = useCasePayload;
    const addComment = new AddComment({ content });

    await this._threadRepository.verifyThreadExists(threadId);

    const addedComment = await this._commentRepository.addComment({
      content: addComment.content,
      threadId,
      owner,
    });

    return new AddedComment({
      id: addedComment.id,
      content: addComment.content,
      owner,
    });
  }
}

module.exports = AddCommentUseCase;
