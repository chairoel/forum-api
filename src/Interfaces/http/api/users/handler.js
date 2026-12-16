const AddUserUseCase = require('../../../../Applications/use_cases/AddUserUseCase');

class UsersHandler {
  constructor(container) {
    this._container = container;
    this.postUserHandler = this.postUserHandler.bind(this);
  }

  async postUserHandler(request, response, next) {
    try {
      const addUserUseCase = this._container.getInstance(AddUserUseCase.name);
      const addedUser = await addUserUseCase.execute(request.body);

      return response.status(201).json({
        status: 'success',
        data: { addedUser },
      });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = UsersHandler;
