const pool = require('../../database/postgres/pool');
const UserRepositoryPostgres = require('../UserRepositoryPostgres');
const UsersTableTestHelper = require('../../../../tests/UsersTableTestHelper');
const truncateTables = require('../../../../tests/truncateTables');
const InvariantError = require('../../../Commons/exceptions/InvariantError');

describe('UserRepositoryPostgres', () => {
  afterEach(async () => {
    await truncateTables();
  });

  afterAll(async () => {
    await pool.end();
  });

  describe('verifyAvailableUsername function', () => {
    it('should not throw when username is available', async () => {
      const userRepositoryPostgres = new UserRepositoryPostgres(pool);

      await expect(userRepositoryPostgres.verifyAvailableUsername('dicoding'))
        .resolves.toBeUndefined();
    });

    it('should throw InvariantError when username is unavailable', async () => {
      await UsersTableTestHelper.addUser({ username: 'dicoding' });
      const userRepositoryPostgres = new UserRepositoryPostgres(pool);

      await expect(userRepositoryPostgres.verifyAvailableUsername('dicoding'))
        .rejects.toThrow(new InvariantError('username tidak tersedia'));
    });
  });

  describe('addUser function', () => {
    it('should persist user and return registered user', async () => {
      const userRepositoryPostgres = new UserRepositoryPostgres(pool);
      const registerUser = {
        username: 'dicoding',
        password: 'secret',
        fullname: 'Dicoding Indonesia',
      };

      const registeredUser = await userRepositoryPostgres.addUser(registerUser);
      const users = await UsersTableTestHelper.findUserById(registeredUser.id);

      expect(registeredUser).toStrictEqual({
        id: registeredUser.id,
        username: 'dicoding',
        fullname: 'Dicoding Indonesia',
      });
      expect(registeredUser.id).toMatch(/^user-/);
      expect(users).toHaveLength(1);
      expect(users[0].username).toEqual('dicoding');
      expect(users[0].password).toEqual('secret');
      expect(users[0].fullname).toEqual('Dicoding Indonesia');
    });
  });

  describe('getUserCredential function', () => {
    it('should return id and password when user exists', async () => {
      await UsersTableTestHelper.addUser({
        id: 'user-123',
        username: 'dicoding',
        password: 'encrypted',
      });
      const userRepositoryPostgres = new UserRepositoryPostgres(pool);

      const credential = await userRepositoryPostgres.getUserCredential('dicoding');

      expect(credential).toStrictEqual({
        id: 'user-123',
        password: 'encrypted',
      });
    });

    it('should throw InvariantError when user does not exist', async () => {
      const userRepositoryPostgres = new UserRepositoryPostgres(pool);

      await expect(userRepositoryPostgres.getUserCredential('dicoding'))
        .rejects.toThrow(new InvariantError('username tidak ditemukan'));
    });
  });
});
