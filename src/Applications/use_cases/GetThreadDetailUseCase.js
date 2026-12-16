const DetailThread = require('../../Domains/threads/entities/DetailThread');
const DetailComment = require('../../Domains/comments/entities/DetailComment');
const DetailReply = require('../../Domains/replies/entities/DetailReply');

class GetThreadDetailUseCase {
  constructor({ threadRepository, commentRepository, replyRepository }) {
    this._threadRepository = threadRepository;
    this._commentRepository = commentRepository;
    this._replyRepository = replyRepository;
  }

  async execute(useCasePayload) {
    const { threadId } = useCasePayload;
    const thread = await this._threadRepository.getThreadById(threadId);
    const comments = await this._commentRepository.getCommentsByThreadId(threadId);
    const replies = await this._replyRepository.getRepliesByThreadId(threadId);

    return new DetailThread({
      ...thread,
      comments: comments.map((comment) => {
        const detailComment = new DetailComment(comment);
        detailComment.replies = replies
          .filter((reply) => reply.commentId === comment.id)
          .map((reply) => new DetailReply(reply));
        return detailComment;
      }),
    });
  }
}

module.exports = GetThreadDetailUseCase;
