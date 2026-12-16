const pool = require('../../database/postgres/pool');
const CommentRepositoryPostgres = require('../CommentRepositoryPostgres');
const NotFoundError = require('../../../Commons/exceptions/NotFoundError');
const UsersTableTestHelper = require('../../../../tests/UsersTableTestHelper');
const ThreadsTableTestHelper = require('../../../../tests/ThreadsTableTestHelper');
const CommentsTableTestHelper = require('../../../../tests/CommentsTableTestHelper');
const truncateTables = require('../../../../tests/truncateTables');

describe('CommentRepositoryPostgres', () => {
  beforeEach(async () => {
    await UsersTableTestHelper.addUser({ id: 'user-123', username: 'dicoding' });
    await ThreadsTableTestHelper.addThread({ id: 'thread-123', owner: 'user-123' });
  });

  afterEach(async () => {
    await truncateTables();
  });

  afterAll(async () => {
    await pool.end();
  });

  describe('addComment function', () => {
    it('should persist comment and return added comment', async () => {
      const commentRepositoryPostgres = new CommentRepositoryPostgres(pool);

      const addedComment = await commentRepositoryPostgres.addComment({
        content: 'sebuah comment',
        threadId: 'thread-123',
        owner: 'user-123',
      });
      const comments = await CommentsTableTestHelper.findCommentById(addedComment.id);

      expect(addedComment).toStrictEqual({
        id: addedComment.id,
        content: 'sebuah comment',
        owner: 'user-123',
      });
      expect(addedComment.id).toMatch(/^comment-/);
      expect(comments).toHaveLength(1);
      expect(comments[0].thread_id).toEqual('thread-123');
      expect(comments[0].content).toEqual('sebuah comment');
      expect(comments[0].owner).toEqual('user-123');
      expect(comments[0].is_delete).toEqual(false);
    });
  });

  describe('verifyCommentOwner function', () => {
    it('should return owner when comment belongs to the thread', async () => {
      await CommentsTableTestHelper.addComment({
        id: 'comment-123',
        threadId: 'thread-123',
        owner: 'user-123',
      });
      const commentRepositoryPostgres = new CommentRepositoryPostgres(pool);

      await expect(commentRepositoryPostgres.verifyCommentOwner({
        commentId: 'comment-123',
        threadId: 'thread-123',
      })).resolves.toEqual('user-123');
    });

    it('should throw NotFoundError when comment belongs to another thread', async () => {
      await ThreadsTableTestHelper.addThread({ id: 'thread-456', owner: 'user-123' });
      await CommentsTableTestHelper.addComment({
        id: 'comment-123',
        threadId: 'thread-456',
        owner: 'user-123',
      });
      const commentRepositoryPostgres = new CommentRepositoryPostgres(pool);

      await expect(commentRepositoryPostgres.verifyCommentOwner({
        commentId: 'comment-123',
        threadId: 'thread-123',
      })).rejects.toThrow(NotFoundError);
    });

    it('should throw NotFoundError when comment does not exist', async () => {
      const commentRepositoryPostgres = new CommentRepositoryPostgres(pool);

      await expect(commentRepositoryPostgres.verifyCommentOwner({
        commentId: 'comment-xxx',
        threadId: 'thread-123',
      })).rejects.toThrow(NotFoundError);
    });
  });

  describe('deleteComment function', () => {
    it('should soft delete comment and keep the original content', async () => {
      await CommentsTableTestHelper.addComment({
        id: 'comment-123',
        content: 'sebuah comment',
        threadId: 'thread-123',
        owner: 'user-123',
      });
      const commentRepositoryPostgres = new CommentRepositoryPostgres(pool);

      await commentRepositoryPostgres.deleteComment('comment-123');
      const comments = await CommentsTableTestHelper.findCommentById('comment-123');

      expect(comments).toHaveLength(1);
      expect(comments[0].is_delete).toEqual(true);
      expect(comments[0].content).toEqual('sebuah comment');
    });
  });
});
