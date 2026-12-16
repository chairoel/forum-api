const LogoutUserUseCase = require('../LogoutUserUseCase');
const InvariantError = require('../../../Commons/exceptions/InvariantError');

describe('LogoutUserUseCase', () => {
  it('should orchestrate the logout action correctly', async () => {
    const useCasePayload = { refreshToken: 'refresh_token' };
    const mockAuthenticationRepository = {
      checkAvailabilityToken: jest.fn().mockResolvedValue(),
      deleteToken: jest.fn().mockResolvedValue(),
    };
    const logoutUserUseCase = new LogoutUserUseCase({
      authenticationRepository: mockAuthenticationRepository,
    });

    await logoutUserUseCase.execute(useCasePayload);

    expect(mockAuthenticationRepository.checkAvailabilityToken).toHaveBeenCalledWith('refresh_token');
    expect(mockAuthenticationRepository.deleteToken).toHaveBeenCalledWith('refresh_token');
  });

  it('should throw InvariantError when payload does not contain refresh token', async () => {
    const mockAuthenticationRepository = {
      checkAvailabilityToken: jest.fn(),
      deleteToken: jest.fn(),
    };
    const logoutUserUseCase = new LogoutUserUseCase({
      authenticationRepository: mockAuthenticationRepository,
    });

    await expect(logoutUserUseCase.execute({})).rejects.toThrow(InvariantError);
    expect(mockAuthenticationRepository.checkAvailabilityToken).not.toHaveBeenCalled();
    expect(mockAuthenticationRepository.deleteToken).not.toHaveBeenCalled();
  });

  it('should not delete token when refresh token is not stored', async () => {
    const mockAuthenticationRepository = {
      checkAvailabilityToken: jest.fn()
        .mockRejectedValue(new InvariantError('refresh token tidak ditemukan di database')),
      deleteToken: jest.fn(),
    };
    const logoutUserUseCase = new LogoutUserUseCase({
      authenticationRepository: mockAuthenticationRepository,
    });

    await expect(logoutUserUseCase.execute({ refreshToken: 'xxx' }))
      .rejects.toThrow('refresh token tidak ditemukan di database');
    expect(mockAuthenticationRepository.deleteToken).not.toHaveBeenCalled();
  });
});
