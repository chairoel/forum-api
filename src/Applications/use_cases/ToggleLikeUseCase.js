class ToggleLikeUseCase {
  constructor({ threadRepository, commentRepository, likeRepository }) {
    this._threadRepository = threadRepository;
    this._commentRepository = commentRepository;
    this._likeRepository = likeRepository;
  }

  async execute(useCasePayload) {
    const { threadId, commentId, userId } = useCasePayload;

    await this._threadRepository.verifyThreadExists(threadId);
    await this._commentRepository.verifyCommentOwner({ commentId, threadId });

    const isLiked = await this._likeRepository.verifyLike({ commentId, userId });

    if (isLiked) {
      await this._likeRepository.deleteLike({ commentId, userId });
      return;
    }

    await this._likeRepository.addLike({ commentId, userId });
  }
}

module.exports = ToggleLikeUseCase;
