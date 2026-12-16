const request = require('supertest');
const pool = require('../../../../../Infrastructures/database/postgres/pool');
const createServer = require('../../../../../Infrastructures/http/createServer');
const container = require('../../../../../Infrastructures/container');
const truncateTables = require('../../../../../../tests/truncateTables');

describe('thread and comment flow', () => {
  afterEach(async () => {
    await truncateTables();
  });

  afterAll(async () => {
    await pool.end();
  });

  const registerAndLogin = async (server, username, fullname) => {
    await server.post('/users').send({
      username,
      password: 'secret',
      fullname,
    });
    const login = await server.post('/authentications').send({
      username,
      password: 'secret',
    });

    return login.body.data.accessToken;
  };

  const wait = (ms) => new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

  it('should cover thread, comment, and reply through HTTP', async () => {
    const server = request(createServer(container));
    const tokenA = await registerAndLogin(server, 'dicoding', 'Dicoding Indonesia');
    const tokenB = await registerAndLogin(server, 'johndoe', 'John Doe');

    const thread = await server.post('/threads').set('Authorization', `Bearer ${tokenA}`).send({
      title: 'sebuah thread',
      body: 'sebuah body thread',
    });
    const threadId = thread.body.data.addedThread.id;
    const commentB = await server.post(`/threads/${threadId}/comments`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ content: 'komentar johndoe' });
    await wait(20);
    const commentA = await server.post(`/threads/${threadId}/comments`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ content: 'komentar dicoding' });

    const deletedComment = await server
      .delete(`/threads/${threadId}/comments/${commentA.body.data.addedComment.id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    const afterCommentDelete = await server.get(`/threads/${threadId}`);
    const { comments } = afterCommentDelete.body.data.thread;

    expect(thread.statusCode).toEqual(201);
    expect(deletedComment.statusCode).toEqual(200);
    expect(afterCommentDelete.statusCode).toEqual(200);
    expect(comments).toHaveLength(2);
    expect(comments[0].id).toEqual(commentB.body.data.addedComment.id);
    expect(comments[0].username).toEqual('johndoe');
    expect(comments[0].content).toEqual('komentar johndoe');
    expect(comments[1].username).toEqual('dicoding');
    expect(comments[1].content).toEqual('**komentar telah dihapus**');
    expect(new Date(comments[0].date).getTime())
      .toBeLessThan(new Date(comments[1].date).getTime());

    const replyFirst = await server
      .post(`/threads/${threadId}/comments/${commentB.body.data.addedComment.id}/replies`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ content: 'balasan pertama' });
    await wait(20);
    const replySecond = await server
      .post(`/threads/${threadId}/comments/${commentB.body.data.addedComment.id}/replies`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ content: 'balasan kedua' });
    const commentId = commentB.body.data.addedComment.id;
    const replyId = replyFirst.body.data.addedReply.id;
    const deletedReply = await server
      .delete(`/threads/${threadId}/comments/${commentId}/replies/${replyId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    const detail = await server.get(`/threads/${threadId}`);
    const { replies } = detail.body.data.thread.comments[0];

    expect(replyFirst.statusCode).toEqual(201);
    expect(replySecond.statusCode).toEqual(201);
    expect(deletedReply.statusCode).toEqual(200);
    expect(replies).toHaveLength(2);
    expect(replies[0].content).toEqual('**balasan telah dihapus**');
    expect(replies[1].content).toEqual('balasan kedua');
    expect(replies[1].id).toEqual(replySecond.body.data.addedReply.id);
    expect(new Date(replies[0].date).getTime()).toBeLessThan(new Date(replies[1].date).getTime());
    expect(detail.body.data.thread.comments[1].replies).toEqual([]);
  });
});
