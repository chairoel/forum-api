const request = require('supertest');
const pool = require('../../../../../Infrastructures/database/postgres/pool');
const createServer = require('../../../../../Infrastructures/http/createServer');
const container = require('../../../../../Infrastructures/container');
const truncateTables = require('../../../../../../tests/truncateTables');

describe('POST /threads/{threadId}/comments', () => {
  afterEach(async () => {
    await truncateTables();
  });

  afterAll(async () => {
    await pool.end();
  });

  const registerLoginAndThread = async (server) => {
    await server.post('/users').send({
      username: 'dicoding',
      password: 'secret',
      fullname: 'Dicoding Indonesia',
    });
    const login = await server.post('/authentications').send({
      username: 'dicoding',
      password: 'secret',
    });
    const thread = await server
      .post('/threads')
      .set('Authorization', `Bearer ${login.body.data.accessToken}`)
      .send({
        title: 'sebuah thread',
        body: 'sebuah body thread',
      });

    return {
      accessToken: login.body.data.accessToken,
      threadId: thread.body.data.addedThread.id,
      owner: thread.body.data.addedThread.owner,
    };
  };

  it('should respond 201 when adding a comment', async () => {
    const server = request(createServer(container));
    const { accessToken, threadId, owner } = await registerLoginAndThread(server);

    const response = await server
      .post(`/threads/${threadId}/comments`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ content: 'sebuah comment' });

    expect(response.statusCode).toEqual(201);
    expect(response.body.status).toEqual('success');
    expect(response.body.data.addedComment.id).toMatch(/^comment-/);
    expect(response.body.data.addedComment.content).toEqual('sebuah comment');
    expect(response.body.data.addedComment.owner).toEqual(owner);
  });

  it('should respond 404 when thread does not exist', async () => {
    const server = request(createServer(container));
    const { accessToken } = await registerLoginAndThread(server);

    const response = await server
      .post('/threads/thread-xxx/comments')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ content: 'sebuah comment' });

    expect(response.statusCode).toEqual(404);
    expect(response.body.status).toEqual('fail');
  });

  it('should respond 400 when content is missing', async () => {
    const server = request(createServer(container));
    const { accessToken, threadId } = await registerLoginAndThread(server);

    const response = await server
      .post(`/threads/${threadId}/comments`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({});

    expect(response.statusCode).toEqual(400);
    expect(response.body.status).toEqual('fail');
  });

  it('should respond 401 when token is missing', async () => {
    const server = request(createServer(container));
    const { threadId } = await registerLoginAndThread(server);

    const response = await server
      .post(`/threads/${threadId}/comments`)
      .send({ content: 'sebuah comment' });

    expect(response.statusCode).toEqual(401);
    expect(response.body.message).toEqual('Missing authentication');
  });
});
