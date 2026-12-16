const DetailReply = require('../DetailReply');

describe('DetailReply entities', () => {
  it('should keep the original content when reply is not deleted', () => {
    const detailReply = new DetailReply({
      id: 'reply-123',
      username: 'johndoe',
      date: new Date('2021-08-08T07:59:18.982Z'),
      content: 'sebuah balasan',
      isDelete: false,
      commentId: 'comment-123',
    });

    expect(detailReply.id).toEqual('reply-123');
    expect(detailReply.username).toEqual('johndoe');
    expect(detailReply.date).toEqual('2021-08-08T07:59:18.982Z');
    expect(detailReply.content).toEqual('sebuah balasan');
    expect(detailReply.isDelete).toBeUndefined();
    expect(detailReply.commentId).toBeUndefined();
  });

  it('should mask content when reply is deleted', () => {
    const detailReply = new DetailReply({
      id: 'reply-123',
      username: 'johndoe',
      date: '2021-08-08T07:59:48.766Z',
      content: 'asli',
      isDelete: true,
      commentId: 'comment-123',
    });

    expect(detailReply.content).toEqual('**balasan telah dihapus**');
    expect(detailReply.date).toEqual('2021-08-08T07:59:48.766Z');
    expect(detailReply.isDelete).toBeUndefined();
    expect(detailReply.commentId).toBeUndefined();
  });
});
