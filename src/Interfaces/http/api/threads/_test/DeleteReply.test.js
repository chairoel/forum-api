const request = require('supertest');
const pool = require('../../../../../Infrastructures/database/postgres/pool');
const createServer = require('../../../../../Infrastructures/http/createServer');
const container = require('../../../../../Infrastructures/container');
const truncateTables = require('../../../../../../tests/truncateTables');

describe('DELETE reply and thread detail replies', () => {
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

  const prepareThread = async (server) => {
    const dicodingToken = await registerAndLogin(server, 'dicoding', 'Dicoding Indonesia');
    const johndoeToken = await registerAndLogin(server, 'johndoe', 'John Doe');
    const thread = await server.post('/threads').set('Authorization', `Bearer ${dicodingToken}`).send({
      title: 'sebuah thread',
      body: 'sebuah body thread',
    });
    const threadId = thread.body.data.addedThread.id;
    const firstComment = await server.post(`/threads/${threadId}/comments`)
      .set('Authorization', `Bearer ${johndoeToken}`)
      .send({ content: 'sebuah comment' });
    await wait(20);
    const secondComment = await server.post(`/threads/${threadId}/comments`)
      .set('Authorization', `Bearer ${dicodingToken}`)
      .send({ content: 'komentar dicoding' });

    return {
      dicodingToken,
      johndoeToken,
      threadId,
      commentId: firstComment.body.data.addedComment.id,
      emptyCommentId: secondComment.body.data.addedComment.id,
    };
  };

  it('should keep reply content when another user deletes, then mask it for the owner', async () => {
    const server = request(createServer(container));
    const {
      dicodingToken, johndoeToken, threadId, commentId, emptyCommentId,
    } = await prepareThread(server);
    const firstReply = await server
      .post(`/threads/${threadId}/comments/${commentId}/replies`)
      .set('Authorization', `Bearer ${johndoeToken}`)
      .send({ content: 'balasan pertama' });
    await wait(20);
    const secondReply = await server
      .post(`/threads/${threadId}/comments/${commentId}/replies`)
      .set('Authorization', `Bearer ${johndoeToken}`)
      .send({ content: 'balasan kedua' });
    const replyId = firstReply.body.data.addedReply.id;

    const forbidden = await server
      .delete(`/threads/${threadId}/comments/${commentId}/replies/${replyId}`)
      .set('Authorization', `Bearer ${dicodingToken}`);
    const beforeDelete = await server.get(`/threads/${threadId}`);

    expect(forbidden.statusCode).toEqual(403);
    expect(beforeDelete.body.data.thread.comments[0].replies[0].content).toEqual('balasan pertama');

    const deleted = await server
      .delete(`/threads/${threadId}/comments/${commentId}/replies/${replyId}`)
      .set('Authorization', `Bearer ${johndoeToken}`);
    const detail = await server.get(`/threads/${threadId}`);
    const { comments } = detail.body.data.thread;

    expect(deleted.statusCode).toEqual(200);
    expect(deleted.body.status).toEqual('success');
    expect(detail.statusCode).toEqual(200);
    expect(comments[0].replies).toHaveLength(2);
    expect(comments[0].replies[0].id).toEqual(replyId);
    expect(comments[0].replies[0].content).toEqual('**balasan telah dihapus**');
    expect(comments[0].replies[0].username).toEqual('johndoe');
    expect(comments[0].replies[1].id).toEqual(secondReply.body.data.addedReply.id);
    expect(comments[0].replies[1].content).toEqual('balasan kedua');
    expect(new Date(comments[0].replies[0].date).getTime())
      .toBeLessThan(new Date(comments[0].replies[1].date).getTime());
    expect(comments[1].id).toEqual(emptyCommentId);
    expect(comments[1].replies).toEqual([]);
  });

  it('should respond 404 and keep the reply when it is not a child of the comment', async () => {
    const server = request(createServer(container));
    const {
      johndoeToken, threadId, commentId, emptyCommentId,
    } = await prepareThread(server);
    const reply = await server
      .post(`/threads/${threadId}/comments/${commentId}/replies`)
      .set('Authorization', `Bearer ${johndoeToken}`)
      .send({ content: 'sebuah balasan' });

    const response = await server
      .delete(`/threads/${threadId}/comments/${emptyCommentId}/replies/${reply.body.data.addedReply.id}`)
      .set('Authorization', `Bearer ${johndoeToken}`);
    const detail = await server.get(`/threads/${threadId}`);

    expect(response.statusCode).toEqual(404);
    expect(response.body.status).toEqual('fail');
    expect(detail.body.data.thread.comments[0].replies[0].content).toEqual('sebuah balasan');
  });
});
