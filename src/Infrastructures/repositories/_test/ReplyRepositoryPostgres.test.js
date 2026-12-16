const pool = require('../../database/postgres/pool');
const ReplyRepositoryPostgres = require('../ReplyRepositoryPostgres');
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
});
