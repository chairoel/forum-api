const pool = require('../../database/postgres/pool');
const ThreadRepositoryPostgres = require('../ThreadRepositoryPostgres');
const NotFoundError = require('../../../Commons/exceptions/NotFoundError');
const UsersTableTestHelper = require('../../../../tests/UsersTableTestHelper');
const ThreadsTableTestHelper = require('../../../../tests/ThreadsTableTestHelper');
const truncateTables = require('../../../../tests/truncateTables');

describe('ThreadRepositoryPostgres', () => {
  beforeEach(async () => {
    await UsersTableTestHelper.addUser({ id: 'user-123', username: 'dicoding' });
  });

  afterEach(async () => {
    await truncateTables();
  });

  afterAll(async () => {
    await pool.end();
  });

  describe('addThread function', () => {
    it('should persist thread and return added thread', async () => {
      const threadRepositoryPostgres = new ThreadRepositoryPostgres(pool);
      const addThread = {
        title: 'sebuah thread',
        body: 'sebuah body thread',
      };

      const addedThread = await threadRepositoryPostgres.addThread(addThread, 'user-123');
      const threads = await ThreadsTableTestHelper.findThreadById(addedThread.id);

      expect(addedThread).toStrictEqual({
        id: addedThread.id,
        title: 'sebuah thread',
        owner: 'user-123',
      });
      expect(addedThread.id).toMatch(/^thread-/);
      expect(threads).toHaveLength(1);
      expect(threads[0].title).toEqual('sebuah thread');
      expect(threads[0].body).toEqual('sebuah body thread');
      expect(threads[0].owner).toEqual('user-123');
    });
  });

  describe('verifyThreadExists function', () => {
    it('should not throw when thread exists', async () => {
      await ThreadsTableTestHelper.addThread({ id: 'thread-123', owner: 'user-123' });
      const threadRepositoryPostgres = new ThreadRepositoryPostgres(pool);

      await expect(threadRepositoryPostgres.verifyThreadExists('thread-123'))
        .resolves.toBeUndefined();
    });

    it('should throw NotFoundError when thread does not exist', async () => {
      const threadRepositoryPostgres = new ThreadRepositoryPostgres(pool);

      await expect(threadRepositoryPostgres.verifyThreadExists('thread-xxx'))
        .rejects.toThrow(NotFoundError);
    });
  });

  describe('getThreadById function', () => {
    it('should return thread detail with username', async () => {
      await ThreadsTableTestHelper.addThread({
        id: 'thread-123',
        title: 'sebuah thread',
        body: 'sebuah body thread',
        owner: 'user-123',
        date: '2021-08-08T07:19:09.775Z',
      });
      const threadRepositoryPostgres = new ThreadRepositoryPostgres(pool);

      const thread = await threadRepositoryPostgres.getThreadById('thread-123');

      expect(thread.id).toEqual('thread-123');
      expect(thread.title).toEqual('sebuah thread');
      expect(thread.body).toEqual('sebuah body thread');
      expect(thread.username).toEqual('dicoding');
      expect(thread.date).toBeInstanceOf(Date);
    });

    it('should throw NotFoundError when thread does not exist', async () => {
      const threadRepositoryPostgres = new ThreadRepositoryPostgres(pool);

      await expect(threadRepositoryPostgres.getThreadById('thread-xxx'))
        .rejects.toThrow(NotFoundError);
    });
  });
});
