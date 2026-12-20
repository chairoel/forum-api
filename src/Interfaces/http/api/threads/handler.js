const AddThreadUseCase = require('../../../../Applications/use_cases/AddThreadUseCase');
const AddCommentUseCase = require('../../../../Applications/use_cases/AddCommentUseCase');
const DeleteCommentUseCase = require('../../../../Applications/use_cases/DeleteCommentUseCase');
const GetThreadDetailUseCase = require('../../../../Applications/use_cases/GetThreadDetailUseCase');
const AddReplyUseCase = require('../../../../Applications/use_cases/AddReplyUseCase');
const DeleteReplyUseCase = require('../../../../Applications/use_cases/DeleteReplyUseCase');
const ToggleLikeUseCase = require('../../../../Applications/use_cases/ToggleLikeUseCase');

class ThreadsHandler {
  constructor(container) {
    this._container = container;
    this.postThreadHandler = this.postThreadHandler.bind(this);
    this.postCommentHandler = this.postCommentHandler.bind(this);
    this.deleteCommentHandler = this.deleteCommentHandler.bind(this);
    this.getThreadHandler = this.getThreadHandler.bind(this);
    this.postReplyHandler = this.postReplyHandler.bind(this);
    this.deleteReplyHandler = this.deleteReplyHandler.bind(this);
    this.putLikeHandler = this.putLikeHandler.bind(this);
  }

  async postThreadHandler(request, response, next) {
    try {
      const { id: owner } = request.auth;
      const addThreadUseCase = this._container.getInstance(AddThreadUseCase.name);
      const addedThread = await addThreadUseCase.execute({
        ...request.body,
        owner,
      });

      return response.status(201).json({
        status: 'success',
        data: { addedThread },
      });
    } catch (error) {
      return next(error);
    }
  }

  async postCommentHandler(request, response, next) {
    try {
      const { id: owner } = request.auth;
      const addCommentUseCase = this._container.getInstance(AddCommentUseCase.name);
      const addedComment = await addCommentUseCase.execute({
        content: request.body.content,
        threadId: request.params.threadId,
        owner,
      });

      return response.status(201).json({
        status: 'success',
        data: { addedComment },
      });
    } catch (error) {
      return next(error);
    }
  }

  async deleteCommentHandler(request, response, next) {
    try {
      const { id: owner } = request.auth;
      const deleteCommentUseCase = this._container.getInstance(DeleteCommentUseCase.name);

      await deleteCommentUseCase.execute({
        threadId: request.params.threadId,
        commentId: request.params.commentId,
        owner,
      });

      return response.status(200).json({
        status: 'success',
      });
    } catch (error) {
      return next(error);
    }
  }

  async postReplyHandler(request, response, next) {
    try {
      const { id: owner } = request.auth;
      const addReplyUseCase = this._container.getInstance(AddReplyUseCase.name);
      const addedReply = await addReplyUseCase.execute({
        content: request.body.content,
        threadId: request.params.threadId,
        commentId: request.params.commentId,
        owner,
      });

      return response.status(201).json({
        status: 'success',
        data: { addedReply },
      });
    } catch (error) {
      return next(error);
    }
  }

  async deleteReplyHandler(request, response, next) {
    try {
      const { id: owner } = request.auth;
      const deleteReplyUseCase = this._container.getInstance(DeleteReplyUseCase.name);

      await deleteReplyUseCase.execute({
        threadId: request.params.threadId,
        commentId: request.params.commentId,
        replyId: request.params.replyId,
        owner,
      });

      return response.status(200).json({
        status: 'success',
      });
    } catch (error) {
      return next(error);
    }
  }

  async putLikeHandler(request, response, next) {
    try {
      const { id: userId } = request.auth;
      const toggleLikeUseCase = this._container.getInstance(ToggleLikeUseCase.name);

      await toggleLikeUseCase.execute({
        threadId: request.params.threadId,
        commentId: request.params.commentId,
        userId,
      });

      return response.status(200).json({
        status: 'success',
      });
    } catch (error) {
      return next(error);
    }
  }

  async getThreadHandler(request, response, next) {
    try {
      const getThreadDetailUseCase = this._container.getInstance(GetThreadDetailUseCase.name);
      const thread = await getThreadDetailUseCase.execute({
        threadId: request.params.threadId,
      });

      return response.status(200).json({
        status: 'success',
        data: { thread },
      });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = ThreadsHandler;
