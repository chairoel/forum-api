const AddThreadUseCase = require('../../../../Applications/use_cases/AddThreadUseCase');

class ThreadsHandler {
  constructor(container) {
    this._container = container;
    this.postThreadHandler = this.postThreadHandler.bind(this);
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
}

module.exports = ThreadsHandler;
