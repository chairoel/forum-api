const request = require('supertest');
const pool = require('../../../../../Infrastructures/database/postgres/pool');
const createServer = require('../../../../../Infrastructures/http/createServer');
const container = require('../../../../../Infrastructures/container');
const truncateTables = require('../../../../../../tests/truncateTables');

describe('POST /threads/{threadId}/comments/{commentId}/replies', () => {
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

  it('should respond 201 when adding a reply', async () => {
    const server = request(createServer(container));
    const token = await registerAndLogin(server, 'dicoding', 'Dicoding Indonesia');
    const thread = await server.post('/threads').set('Authorization', `Bearer ${token}`).send({
      title: 'sebuah thread',
      body: 'sebuah body thread',
    });
    const threadId = thread.body.data.addedThread.id;
    const comment = await server.post(`/threads/${threadId}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({ content: 'sebuah comment' });

    const response = await server
      .post(`/threads/${threadId}/comments/${comment.body.data.addedComment.id}/replies`)
      .set('Authorization', `Bearer ${token}`)
      .send({ content: 'sebuah balasan' });

    expect(response.statusCode).toEqual(201);
    expect(response.body.status).toEqual('success');
    expect(response.body.data.addedReply.id).toMatch(/^reply-/);
    expect(response.body.data.addedReply.content).toEqual('sebuah balasan');
    expect(response.body.data.addedReply.owner).toEqual(thread.body.data.addedThread.owner);
  });

  it('should respond 404 when comment is not a child of the thread', async () => {
    const server = request(createServer(container));
    const token = await registerAndLogin(server, 'dicoding', 'Dicoding Indonesia');
    const first = await server.post('/threads').set('Authorization', `Bearer ${token}`).send({
      title: 'sebuah thread',
      body: 'sebuah body thread',
    });
    const second = await server.post('/threads').set('Authorization', `Bearer ${token}`).send({
      title: 'thread lain',
      body: 'body lain',
    });
    const comment = await server.post(`/threads/${first.body.data.addedThread.id}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({ content: 'sebuah comment' });

    const response = await server
      .post(`/threads/${second.body.data.addedThread.id}/comments/${comment.body.data.addedComment.id}/replies`)
      .set('Authorization', `Bearer ${token}`)
      .send({ content: 'sebuah balasan' });

    expect(response.statusCode).toEqual(404);
    expect(response.body.status).toEqual('fail');
  });

  it('should respond 400 when content is missing', async () => {
    const server = request(createServer(container));
    const token = await registerAndLogin(server, 'dicoding', 'Dicoding Indonesia');
    const thread = await server.post('/threads').set('Authorization', `Bearer ${token}`).send({
      title: 'sebuah thread',
      body: 'sebuah body thread',
    });
    const threadId = thread.body.data.addedThread.id;
    const comment = await server.post(`/threads/${threadId}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({ content: 'sebuah comment' });

    const response = await server
      .post(`/threads/${threadId}/comments/${comment.body.data.addedComment.id}/replies`)
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(response.statusCode).toEqual(400);
    expect(response.body.status).toEqual('fail');
  });

  it('should respond 401 when token is missing', async () => {
    const server = request(createServer(container));

    const response = await server
      .post('/threads/thread-123/comments/comment-123/replies')
      .send({ content: 'sebuah balasan' });

    expect(response.statusCode).toEqual(401);
    expect(response.body.message).toEqual('Missing authentication');
  });
});
