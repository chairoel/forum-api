const pool = require('../../database/postgres/pool');
const LikeRepositoryPostgres = require('../LikeRepositoryPostgres');
const UsersTableTestHelper = require('../../../../tests/UsersTableTestHelper');
const ThreadsTableTestHelper = require('../../../../tests/ThreadsTableTestHelper');
const CommentsTableTestHelper = require('../../../../tests/CommentsTableTestHelper');
const LikesTableTestHelper = require('../../../../tests/LikesTableTestHelper');
const truncateTables = require('../../../../tests/truncateTables');

describe('LikeRepositoryPostgres', () => {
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

  describe('addLike function', () => {
    it('should persist like', async () => {
      const likeRepositoryPostgres = new LikeRepositoryPostgres(pool);

      await likeRepositoryPostgres.addLike({
        commentId: 'comment-123',
        userId: 'user-123',
      });
      const likes = await LikesTableTestHelper.findLikesByCommentIdAndUserId({
        commentId: 'comment-123',
        userId: 'user-123',
      });

      expect(likes).toHaveLength(1);
      expect(likes[0].id).toMatch(/^like-/);
      expect(likes[0].comment_id).toEqual('comment-123');
      expect(likes[0].user_id).toEqual('user-123');
    });
  });

  describe('verifyLike function', () => {
    it('should return true when like exists', async () => {
      await LikesTableTestHelper.addLike({
        id: 'like-123',
        commentId: 'comment-123',
        userId: 'user-123',
      });
      const likeRepositoryPostgres = new LikeRepositoryPostgres(pool);

      await expect(likeRepositoryPostgres.verifyLike({
        commentId: 'comment-123',
        userId: 'user-123',
      })).resolves.toEqual(true);
    });

    it('should return false when like does not exist', async () => {
      const likeRepositoryPostgres = new LikeRepositoryPostgres(pool);

      await expect(likeRepositoryPostgres.verifyLike({
        commentId: 'comment-123',
        userId: 'user-123',
      })).resolves.toEqual(false);
    });
  });

  describe('deleteLike function', () => {
    it('should delete existing like so the same user does not keep a second row', async () => {
      const likeRepositoryPostgres = new LikeRepositoryPostgres(pool);

      await likeRepositoryPostgres.addLike({
        commentId: 'comment-123',
        userId: 'user-123',
      });
      const isLiked = await likeRepositoryPostgres.verifyLike({
        commentId: 'comment-123',
        userId: 'user-123',
      });
      await likeRepositoryPostgres.deleteLike({
        commentId: 'comment-123',
        userId: 'user-123',
      });
      const likes = await LikesTableTestHelper.findLikesByCommentIdAndUserId({
        commentId: 'comment-123',
        userId: 'user-123',
      });

      expect(isLiked).toEqual(true);
      expect(likes).toHaveLength(0);
    });
  });

  describe('getLikeCountByCommentId function', () => {
    it('should return 0 when comment has no like', async () => {
      const likeRepositoryPostgres = new LikeRepositoryPostgres(pool);

      const likeCount = await likeRepositoryPostgres.getLikeCountByCommentId('comment-123');

      expect(likeCount).toEqual(0);
    });

    it('should return like count from different users', async () => {
      await UsersTableTestHelper.addUser({ id: 'user-456', username: 'johndoe' });
      await LikesTableTestHelper.addLike({
        id: 'like-123',
        commentId: 'comment-123',
        userId: 'user-123',
      });
      await LikesTableTestHelper.addLike({
        id: 'like-456',
        commentId: 'comment-123',
        userId: 'user-456',
      });
      const likeRepositoryPostgres = new LikeRepositoryPostgres(pool);

      const likeCount = await likeRepositoryPostgres.getLikeCountByCommentId('comment-123');

      expect(likeCount).toEqual(2);
    });
  });
});
