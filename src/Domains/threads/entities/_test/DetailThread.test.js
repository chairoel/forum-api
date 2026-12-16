const DetailThread = require('../DetailThread');

describe('DetailThread entities', () => {
  it('should create detail thread with string date and comments', () => {
    const comments = [{ id: 'comment-123', content: 'sebuah comment' }];
    const detailThread = new DetailThread({
      id: 'thread-123',
      title: 'sebuah thread',
      body: 'sebuah body thread',
      date: new Date('2021-08-08T07:19:09.775Z'),
      username: 'dicoding',
      comments,
    });

    expect(detailThread.id).toEqual('thread-123');
    expect(detailThread.title).toEqual('sebuah thread');
    expect(detailThread.body).toEqual('sebuah body thread');
    expect(detailThread.date).toEqual('2021-08-08T07:19:09.775Z');
    expect(detailThread.username).toEqual('dicoding');
    expect(detailThread.comments).toEqual(comments);
  });
});
