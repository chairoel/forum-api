const DetailComment = require('../DetailComment');

describe('DetailComment entities', () => {
  it('should keep the original content when comment is not deleted', () => {
    const detailComment = new DetailComment({
      id: 'comment-123',
      username: 'johndoe',
      date: new Date('2021-08-08T07:22:33.555Z'),
      content: 'sebuah comment',
      isDelete: false,
      likeCount: 2,
    });

    expect(detailComment).toStrictEqual(new DetailComment({
      id: 'comment-123',
      username: 'johndoe',
      date: '2021-08-08T07:22:33.555Z',
      content: 'sebuah comment',
      isDelete: false,
      likeCount: 2,
    }));
    expect(detailComment.date).toEqual('2021-08-08T07:22:33.555Z');
    expect(detailComment.content).toEqual('sebuah comment');
    expect(detailComment.likeCount).toEqual(2);
    expect(detailComment.isDelete).toBeUndefined();
  });

  it('should mask content when comment is deleted', () => {
    const detailComment = new DetailComment({
      id: 'comment-123',
      username: 'dicoding',
      date: '2021-08-08T07:26:21.338Z',
      content: 'asli',
      isDelete: true,
      likeCount: 0,
    });

    expect(detailComment.content).toEqual('**komentar telah dihapus**');
    expect(detailComment.likeCount).toEqual(0);
    expect(detailComment.isDelete).toBeUndefined();
  });
});
