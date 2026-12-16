const RefreshAuthenticationUseCase = require('../RefreshAuthenticationUseCase');
const InvariantError = require('../../../Commons/exceptions/InvariantError');

describe('RefreshAuthenticationUseCase', () => {
  it('should orchestrate the refresh authentication action correctly', async () => {
    const useCasePayload = { refreshToken: 'refresh_token' };
    const mockAuthenticationRepository = {
      checkAvailabilityToken: jest.fn().mockResolvedValue(),
    };
    const mockAuthenticationTokenManager = {
      verifyRefreshToken: jest.fn().mockResolvedValue(),
      decodePayload: jest.fn().mockResolvedValue({ username: 'dicoding', id: 'user-123' }),
      createAccessToken: jest.fn().mockResolvedValue('new_access_token'),
    };
    const refreshAuthenticationUseCase = new RefreshAuthenticationUseCase({
      authenticationRepository: mockAuthenticationRepository,
      authenticationTokenManager: mockAuthenticationTokenManager,
    });

    const accessToken = await refreshAuthenticationUseCase.execute(useCasePayload);

    expect(accessToken).toEqual('new_access_token');
    expect(mockAuthenticationTokenManager.verifyRefreshToken).toHaveBeenCalledWith('refresh_token');
    expect(mockAuthenticationRepository.checkAvailabilityToken).toHaveBeenCalledWith('refresh_token');
    expect(mockAuthenticationTokenManager.decodePayload).toHaveBeenCalledWith('refresh_token');
    expect(mockAuthenticationTokenManager.createAccessToken)
      .toHaveBeenCalledWith({ username: 'dicoding', id: 'user-123' });
  });

  it('should throw InvariantError when payload does not contain refresh token', async () => {
    const mockAuthenticationRepository = { checkAvailabilityToken: jest.fn() };
    const mockAuthenticationTokenManager = {
      verifyRefreshToken: jest.fn(),
      decodePayload: jest.fn(),
      createAccessToken: jest.fn(),
    };
    const refreshAuthenticationUseCase = new RefreshAuthenticationUseCase({
      authenticationRepository: mockAuthenticationRepository,
      authenticationTokenManager: mockAuthenticationTokenManager,
    });

    await expect(refreshAuthenticationUseCase.execute({})).rejects.toThrow(InvariantError);
    expect(mockAuthenticationTokenManager.verifyRefreshToken).not.toHaveBeenCalled();
    expect(mockAuthenticationRepository.checkAvailabilityToken).not.toHaveBeenCalled();
  });

  it('should not check database when refresh token is invalid', async () => {
    const mockAuthenticationRepository = { checkAvailabilityToken: jest.fn() };
    const mockAuthenticationTokenManager = {
      verifyRefreshToken: jest.fn()
        .mockRejectedValue(new InvariantError('refresh token tidak valid')),
      decodePayload: jest.fn(),
      createAccessToken: jest.fn(),
    };
    const refreshAuthenticationUseCase = new RefreshAuthenticationUseCase({
      authenticationRepository: mockAuthenticationRepository,
      authenticationTokenManager: mockAuthenticationTokenManager,
    });

    await expect(refreshAuthenticationUseCase.execute({ refreshToken: 'xxx' }))
      .rejects.toThrow('refresh token tidak valid');
    expect(mockAuthenticationRepository.checkAvailabilityToken).not.toHaveBeenCalled();
    expect(mockAuthenticationTokenManager.decodePayload).not.toHaveBeenCalled();
  });

  it('should not create access token when refresh token is not stored', async () => {
    const mockAuthenticationRepository = {
      checkAvailabilityToken: jest.fn()
        .mockRejectedValue(new InvariantError('refresh token tidak ditemukan di database')),
    };
    const mockAuthenticationTokenManager = {
      verifyRefreshToken: jest.fn().mockResolvedValue(),
      decodePayload: jest.fn(),
      createAccessToken: jest.fn(),
    };
    const refreshAuthenticationUseCase = new RefreshAuthenticationUseCase({
      authenticationRepository: mockAuthenticationRepository,
      authenticationTokenManager: mockAuthenticationTokenManager,
    });

    await expect(refreshAuthenticationUseCase.execute({ refreshToken: 'refresh_token' }))
      .rejects.toThrow('refresh token tidak ditemukan di database');
    expect(mockAuthenticationTokenManager.decodePayload).not.toHaveBeenCalled();
    expect(mockAuthenticationTokenManager.createAccessToken).not.toHaveBeenCalled();
  });
});
