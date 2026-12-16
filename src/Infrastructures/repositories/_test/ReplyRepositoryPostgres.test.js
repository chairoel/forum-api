const pool = require('../../database/postgres/pool');
const ReplyRepositoryPostgres = require('../ReplyRepositoryPostgres');
const NotFoundError = require('../../../Commons/exceptions/NotFoundError');
const UsersTableTestHelper = require('../../../../tests/UsersTableTestHelper');
const ThreadsTableTestHelper = require('../../../../tests/ThreadsTableTestHelper');
const CommentsTableTestHelper = require('../../../../tests/CommentsTableTestHelper');
const RepliesTableTestHelper = require('../../../../tests/RepliesTableTestHelper');
const truncateTables = require('../../../../tests/truncateTables');

describe('ReplyRepositoryPostgres', () => {
  beforeEach(async () => {
    await UsersTableTestHelper.addUser({ id: 'user-123', username: 'dicoding' });
    await ThreadsTableTestHelper.addThread({ id: 'thread-123', owner: 'user-123' });
    await CommentsTableTestHelper.addComment({
      id: 'comment-123',
      threadId: 'thread-123',
      owner: 'user-123',
    });
  });

  afterEach(async () => {
    await truncateTables();
  });

  afterAll(async () => {
    await pool.end();
  });

  describe('addReply function', () => {
    it('should persist reply and return added reply', async () => {
      const replyRepositoryPostgres = new ReplyRepositoryPostgres(pool);

      const addedReply = await replyRepositoryPostgres.addReply({
        content: 'sebuah balasan',
        commentId: 'comment-123',
        owner: 'user-123',
      });
      const replies = await RepliesTableTestHelper.findReplyById(addedReply.id);

      expect(addedReply).toStrictEqual({
        id: addedReply.id,
        content: 'sebuah balasan',
        owner: 'user-123',
      });
      expect(addedReply.id).toMatch(/^reply-/);
      expect(replies).toHaveLength(1);
      expect(replies[0].comment_id).toEqual('comment-123');
      expect(replies[0].content).toEqual('sebuah balasan');
      expect(replies[0].owner).toEqual('user-123');
      expect(replies[0].is_delete).toEqual(false);
    });
  });

  describe('verifyReplyOwner function', () => {
    it('should return owner when reply belongs to the comment', async () => {
      await RepliesTableTestHelper.addReply({
        id: 'reply-123',
        commentId: 'comment-123',
        owner: 'user-123',
      });
      const replyRepositoryPostgres = new ReplyRepositoryPostgres(pool);

      await expect(replyRepositoryPostgres.verifyReplyOwner({
        replyId: 'reply-123',
        commentId: 'comment-123',
      })).resolves.toEqual('user-123');
    });

    it('should throw NotFoundError when reply belongs to another comment', async () => {
      await CommentsTableTestHelper.addComment({
        id: 'comment-456',
        threadId: 'thread-123',
        owner: 'user-123',
      });
      await RepliesTableTestHelper.addReply({
        id: 'reply-123',
        commentId: 'comment-456',
        owner: 'user-123',
      });
      const replyRepositoryPostgres = new ReplyRepositoryPostgres(pool);

      await expect(replyRepositoryPostgres.verifyReplyOwner({
        replyId: 'reply-123',
        commentId: 'comment-123',
      })).rejects.toThrow(NotFoundError);
    });

    it('should throw NotFoundError when reply does not exist', async () => {
      const replyRepositoryPostgres = new ReplyRepositoryPostgres(pool);

      await expect(replyRepositoryPostgres.verifyReplyOwner({
        replyId: 'reply-xxx',
        commentId: 'comment-123',
      })).rejects.toThrow(NotFoundError);
    });
  });

  describe('deleteReply function', () => {
    it('should soft delete reply and keep the original content', async () => {
      await RepliesTableTestHelper.addReply({
        id: 'reply-123',
        content: 'sebuah balasan',
        commentId: 'comment-123',
        owner: 'user-123',
      });
      const replyRepositoryPostgres = new ReplyRepositoryPostgres(pool);

      await replyRepositoryPostgres.deleteReply('reply-123');
      const replies = await RepliesTableTestHelper.findReplyById('reply-123');

      expect(replies).toHaveLength(1);
      expect(replies[0].is_delete).toEqual(true);
      expect(replies[0].content).toEqual('sebuah balasan');
    });
  });

  describe('getRepliesByThreadId function', () => {
    it('should return replies of the thread ordered by date', async () => {
      await UsersTableTestHelper.addUser({ id: 'user-456', username: 'johndoe' });
      await ThreadsTableTestHelper.addThread({ id: 'thread-456', owner: 'user-123' });
      await CommentsTableTestHelper.addComment({
        id: 'comment-456',
        threadId: 'thread-456',
        owner: 'user-123',
      });
      await RepliesTableTestHelper.addReply({
        id: 'reply-2',
        commentId: 'comment-123',
        content: 'nanti',
        owner: 'user-123',
        date: '2021-08-08T07:59:48.766Z',
        isDelete: true,
      });
      await RepliesTableTestHelper.addReply({
        id: 'reply-1',
        commentId: 'comment-123',
        content: 'lebih dulu',
        owner: 'user-456',
        date: '2021-08-08T07:59:18.982Z',
        isDelete: false,
      });
      await RepliesTableTestHelper.addReply({
        id: 'reply-other',
        commentId: 'comment-456',
        content: 'thread lain',
        owner: 'user-123',
        date: '2021-08-08T08:00:00.000Z',
      });
      const replyRepositoryPostgres = new ReplyRepositoryPostgres(pool);

      const replies = await replyRepositoryPostgres.getRepliesByThreadId('thread-123');

      expect(replies).toHaveLength(2);
      expect(replies[0].id).toEqual('reply-1');
      expect(replies[0].commentId).toEqual('comment-123');
      expect(replies[0].username).toEqual('johndoe');
      expect(replies[0].content).toEqual('lebih dulu');
      expect(replies[0].isDelete).toEqual(false);
      expect(replies[0].date).toBeInstanceOf(Date);
      expect(replies[1].id).toEqual('reply-2');
      expect(replies[1].content).toEqual('nanti');
      expect(replies[1].isDelete).toEqual(true);
    });
  });
});
