const AddThreadUseCase = require('../../../../Applications/use_cases/AddThreadUseCase');
const AddCommentUseCase = require('../../../../Applications/use_cases/AddCommentUseCase');

class ThreadsHandler {
  constructor(container) {
    this._container = container;
    this.postThreadHandler = this.postThreadHandler.bind(this);
    this.postCommentHandler = this.postCommentHandler.bind(this);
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
}

module.exports = ThreadsHandler;
