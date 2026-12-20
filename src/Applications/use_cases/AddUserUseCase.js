const RegisterUser = require('../../Domains/users/entities/RegisterUser');
const RegisteredUser = require('../../Domains/users/entities/RegisteredUser');

class AddUserUseCase {
  constructor({ userRepository, passwordHash }) {
    this._userRepository = userRepository;
    this._passwordHash = passwordHash;
  }

  async execute(useCasePayload) {
    const registerUser = new RegisterUser(useCasePayload);
    await this._userRepository.verifyAvailableUsername(registerUser.username);
    const hashedPassword = await this._passwordHash.hash(registerUser.password);
    const userToAdd = new RegisterUser({
      username: registerUser.username,
      password: hashedPassword,
      fullname: registerUser.fullname,
    });
    const addedUser = await this._userRepository.addUser(userToAdd);

    return new RegisteredUser({
      id: addedUser.id,
      username: userToAdd.username,
      fullname: userToAdd.fullname,
    });
  }
}

module.exports = AddUserUseCase;
