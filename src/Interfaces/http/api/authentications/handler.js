const LoginUserUseCase = require('../../../../Applications/use_cases/LoginUserUseCase');
const RefreshAuthenticationUseCase = require('../../../../Applications/use_cases/RefreshAuthenticationUseCase');
const LogoutUserUseCase = require('../../../../Applications/use_cases/LogoutUserUseCase');

class AuthenticationsHandler {
  constructor(container) {
    this._container = container;

    this.postAuthenticationHandler = this.postAuthenticationHandler.bind(this);
    this.putAuthenticationHandler = this.putAuthenticationHandler.bind(this);
    this.deleteAuthenticationHandler = this.deleteAuthenticationHandler.bind(this);
  }

  async postAuthenticationHandler(request, response, next) {
    try {
      const loginUserUseCase = this._container.getInstance(LoginUserUseCase.name);
      const { accessToken, refreshToken } = await loginUserUseCase.execute(request.body);

      return response.status(201).json({
        status: 'success',
        data: { accessToken, refreshToken },
      });
    } catch (error) {
      return next(error);
    }
  }

  async putAuthenticationHandler(request, response, next) {
    try {
      const refreshAuthenticationUseCase = this._container
        .getInstance(RefreshAuthenticationUseCase.name);
      const accessToken = await refreshAuthenticationUseCase.execute(request.body);

      return response.status(200).json({
        status: 'success',
        data: { accessToken },
      });
    } catch (error) {
      return next(error);
    }
  }

  async deleteAuthenticationHandler(request, response, next) {
    try {
      const logoutUserUseCase = this._container.getInstance(LogoutUserUseCase.name);
      await logoutUserUseCase.execute(request.body);

      return response.status(200).json({
        status: 'success',
      });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = AuthenticationsHandler;
