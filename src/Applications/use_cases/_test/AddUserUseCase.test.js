const AddUserUseCase = require('../AddUserUseCase');
const RegisterUser = require('../../../Domains/users/entities/RegisterUser');
const RegisteredUser = require('../../../Domains/users/entities/RegisteredUser');
const InvariantError = require('../../../Commons/exceptions/InvariantError');

describe('AddUserUseCase', () => {
  it('should orchestrate the add user action correctly', async () => {
    const useCasePayload = {
      username: 'dicoding',
      password: 'secret',
      fullname: 'Dicoding Indonesia',
    };
    const mockAddedUser = {
      id: 'user-123',
      username: 'user-dari-repository',
      fullname: 'Nama Dari Repository',
    };
    const expectedRegisteredUser = new RegisteredUser({
      id: mockAddedUser.id,
      username: useCasePayload.username,
      fullname: useCasePayload.fullname,
    });

    const mockUserRepository = {
      verifyAvailableUsername: jest.fn().mockResolvedValue(),
      addUser: jest.fn().mockResolvedValue(mockAddedUser),
    };
    const mockPasswordHash = {
      hash: jest.fn().mockResolvedValue('encrypted_password'),
    };

    const addUserUseCase = new AddUserUseCase({
      userRepository: mockUserRepository,
      passwordHash: mockPasswordHash,
    });

    const registeredUser = await addUserUseCase.execute(useCasePayload);

    expect(registeredUser).toStrictEqual(expectedRegisteredUser);
    expect(mockUserRepository.verifyAvailableUsername)
      .toHaveBeenCalledWith(useCasePayload.username);
    expect(mockPasswordHash.hash).toHaveBeenCalledWith(useCasePayload.password);
    expect(mockUserRepository.addUser).toHaveBeenCalledWith(new RegisterUser({
      username: useCasePayload.username,
      password: 'encrypted_password',
      fullname: useCasePayload.fullname,
    }));

    const verifyUsernameOrder = mockUserRepository.verifyAvailableUsername
      .mock.invocationCallOrder[0];
    const hashPasswordOrder = mockPasswordHash.hash.mock.invocationCallOrder[0];
    const addUserOrder = mockUserRepository.addUser.mock.invocationCallOrder[0];
    expect(verifyUsernameOrder).toBeLessThan(hashPasswordOrder);
    expect(hashPasswordOrder).toBeLessThan(addUserOrder);
  });

  it('should throw InvariantError and not call repository when payload is invalid', async () => {
    const mockUserRepository = {
      verifyAvailableUsername: jest.fn(),
      addUser: jest.fn(),
    };
    const mockPasswordHash = { hash: jest.fn() };
    const addUserUseCase = new AddUserUseCase({
      userRepository: mockUserRepository,
      passwordHash: mockPasswordHash,
    });

    await expect(addUserUseCase.execute({})).rejects.toThrow(InvariantError);
    expect(mockUserRepository.verifyAvailableUsername).not.toHaveBeenCalled();
    expect(mockPasswordHash.hash).not.toHaveBeenCalled();
    expect(mockUserRepository.addUser).not.toHaveBeenCalled();
  });

  it('should not add user when username is unavailable', async () => {
    const useCasePayload = {
      username: 'dicoding',
      password: 'secret',
      fullname: 'Dicoding Indonesia',
    };
    const mockUserRepository = {
      verifyAvailableUsername: jest.fn()
        .mockRejectedValue(new InvariantError('username tidak tersedia')),
      addUser: jest.fn(),
    };
    const mockPasswordHash = { hash: jest.fn() };
    const addUserUseCase = new AddUserUseCase({
      userRepository: mockUserRepository,
      passwordHash: mockPasswordHash,
    });

    await expect(addUserUseCase.execute(useCasePayload))
      .rejects.toThrow('username tidak tersedia');
    expect(mockPasswordHash.hash).not.toHaveBeenCalled();
    expect(mockUserRepository.addUser).not.toHaveBeenCalled();
  });
});
