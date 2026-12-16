const LoginUserUseCase = require('../LoginUserUseCase');
const NewAuth = require('../../../Domains/authentications/entities/NewAuth');
const InvariantError = require('../../../Commons/exceptions/InvariantError');
const AuthenticationError = require('../../../Commons/exceptions/AuthenticationError');

describe('LoginUserUseCase', () => {
  it('should orchestrate the login action correctly', async () => {
    const useCasePayload = {
      username: 'dicoding',
      password: 'secret',
    };

    const mockUserRepository = {
      getUserCredential: jest.fn().mockResolvedValue({
        id: 'user-123',
        password: 'encrypted_password',
      }),
    };
    const mockAuthenticationRepository = {
      addToken: jest.fn().mockResolvedValue(),
    };
    const mockAuthenticationTokenManager = {
      createAccessToken: jest.fn().mockResolvedValue('access_token'),
      createRefreshToken: jest.fn().mockResolvedValue('refresh_token'),
    };
    const mockPasswordHash = {
      compare: jest.fn().mockResolvedValue(),
    };

    const loginUserUseCase = new LoginUserUseCase({
      userRepository: mockUserRepository,
      authenticationRepository: mockAuthenticationRepository,
      authenticationTokenManager: mockAuthenticationTokenManager,
      passwordHash: mockPasswordHash,
    });

    const newAuth = await loginUserUseCase.execute(useCasePayload);

    expect(newAuth).toStrictEqual(new NewAuth({
      accessToken: 'access_token',
      refreshToken: 'refresh_token',
    }));
    expect(mockUserRepository.getUserCredential).toHaveBeenCalledWith('dicoding');
    expect(mockPasswordHash.compare).toHaveBeenCalledWith('secret', 'encrypted_password');
    expect(mockAuthenticationTokenManager.createAccessToken)
      .toHaveBeenCalledWith({ username: 'dicoding', id: 'user-123' });
    expect(mockAuthenticationTokenManager.createRefreshToken)
      .toHaveBeenCalledWith({ username: 'dicoding', id: 'user-123' });
    expect(mockAuthenticationRepository.addToken).toHaveBeenCalledWith('refresh_token');
  });

  it('should throw InvariantError and not call repository when payload is invalid', async () => {
    const mockUserRepository = { getUserCredential: jest.fn() };
    const mockAuthenticationRepository = { addToken: jest.fn() };
    const mockAuthenticationTokenManager = {
      createAccessToken: jest.fn(),
      createRefreshToken: jest.fn(),
    };
    const mockPasswordHash = { compare: jest.fn() };
    const loginUserUseCase = new LoginUserUseCase({
      userRepository: mockUserRepository,
      authenticationRepository: mockAuthenticationRepository,
      authenticationTokenManager: mockAuthenticationTokenManager,
      passwordHash: mockPasswordHash,
    });

    await expect(loginUserUseCase.execute({})).rejects.toThrow(InvariantError);
    expect(mockUserRepository.getUserCredential).not.toHaveBeenCalled();
    expect(mockPasswordHash.compare).not.toHaveBeenCalled();
    expect(mockAuthenticationRepository.addToken).not.toHaveBeenCalled();
  });

  it('should not create token when username is not found', async () => {
    const mockUserRepository = {
      getUserCredential: jest.fn()
        .mockRejectedValue(new InvariantError('username tidak ditemukan')),
    };
    const mockAuthenticationRepository = { addToken: jest.fn() };
    const mockAuthenticationTokenManager = {
      createAccessToken: jest.fn(),
      createRefreshToken: jest.fn(),
    };
    const mockPasswordHash = { compare: jest.fn() };
    const loginUserUseCase = new LoginUserUseCase({
      userRepository: mockUserRepository,
      authenticationRepository: mockAuthenticationRepository,
      authenticationTokenManager: mockAuthenticationTokenManager,
      passwordHash: mockPasswordHash,
    });

    await expect(loginUserUseCase.execute({
      username: 'dicoding',
      password: 'secret',
    })).rejects.toThrow(InvariantError);
    expect(mockPasswordHash.compare).not.toHaveBeenCalled();
    expect(mockAuthenticationTokenManager.createAccessToken).not.toHaveBeenCalled();
    expect(mockAuthenticationRepository.addToken).not.toHaveBeenCalled();
  });

  it('should not create token when password does not match', async () => {
    const mockUserRepository = {
      getUserCredential: jest.fn().mockResolvedValue({
        id: 'user-123',
        password: 'encrypted_password',
      }),
    };
    const mockAuthenticationRepository = { addToken: jest.fn() };
    const mockAuthenticationTokenManager = {
      createAccessToken: jest.fn(),
      createRefreshToken: jest.fn(),
    };
    const mockPasswordHash = {
      compare: jest.fn().mockRejectedValue(new AuthenticationError('kredensial yang Anda masukkan salah')),
    };
    const loginUserUseCase = new LoginUserUseCase({
      userRepository: mockUserRepository,
      authenticationRepository: mockAuthenticationRepository,
      authenticationTokenManager: mockAuthenticationTokenManager,
      passwordHash: mockPasswordHash,
    });

    await expect(loginUserUseCase.execute({
      username: 'dicoding',
      password: 'wrong',
    })).rejects.toThrow(AuthenticationError);
    expect(mockAuthenticationTokenManager.createAccessToken).not.toHaveBeenCalled();
    expect(mockAuthenticationRepository.addToken).not.toHaveBeenCalled();
  });
});
