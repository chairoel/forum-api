const AddReply = require('../../Domains/replies/entities/AddReply');
const AddedReply = require('../../Domains/replies/entities/AddedReply');

class AddReplyUseCase {
  constructor({ threadRepository, commentRepository, replyRepository }) {
    this._threadRepository = threadRepository;
    this._commentRepository = commentRepository;
    this._replyRepository = replyRepository;
  }

  async execute(useCasePayload) {
    const {
      content, threadId, commentId, owner,
    } = useCasePayload;
    const addReply = new AddReply({ content });

    await this._threadRepository.verifyThreadExists(threadId);
    await this._commentRepository.verifyCommentOwner({ commentId, threadId });

    const addedReply = await this._replyRepository.addReply({
      content: addReply.content,
      commentId,
      owner,
    });

    return new AddedReply({
      id: addedReply.id,
      content: addReply.content,
      owner,
    });
  }
}

module.exports = AddReplyUseCase;
