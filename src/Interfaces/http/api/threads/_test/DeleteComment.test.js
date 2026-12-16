const request = require('supertest');
const pool = require('../../../../../Infrastructures/database/postgres/pool');
const createServer = require('../../../../../Infrastructures/http/createServer');
const container = require('../../../../../Infrastructures/container');
const truncateTables = require('../../../../../../tests/truncateTables');

describe('DELETE /threads/{threadId}/comments/{commentId}', () => {
  afterEach(async () => {
    await truncateTables();
  });

  afterAll(async () => {
    await pool.end();
  });

  const addUser = (server, username, fullname) => server.post('/users').send({
    username,
    password: 'secret',
    fullname,
  });

  const login = (server, username) => server.post('/authentications').send({
    username,
    password: 'secret',
  });

  it('should respond 200 when owner deletes the comment', async () => {
    const server = request(createServer(container));
    await addUser(server, 'dicoding', 'Dicoding Indonesia');
    const dicoding = await login(server, 'dicoding');
    const token = dicoding.body.data.accessToken;
    const thread = await server.post('/threads').set('Authorization', `Bearer ${token}`).send({
      title: 'sebuah thread',
      body: 'sebuah body thread',
    });
    const threadId = thread.body.data.addedThread.id;
    const comment = await server.post(`/threads/${threadId}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({ content: 'sebuah comment' });

    const response = await server
      .delete(`/threads/${threadId}/comments/${comment.body.data.addedComment.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toEqual(200);
    expect(response.body.status).toEqual('success');
  });

  it('should respond 403 when another user deletes the comment', async () => {
    const server = request(createServer(container));
    await addUser(server, 'dicoding', 'Dicoding Indonesia');
    await addUser(server, 'johndoe', 'John Doe');
    const dicoding = await login(server, 'dicoding');
    const johndoe = await login(server, 'johndoe');
    const token = dicoding.body.data.accessToken;
    const thread = await server.post('/threads').set('Authorization', `Bearer ${token}`).send({
      title: 'sebuah thread',
      body: 'sebuah body thread',
    });
    const threadId = thread.body.data.addedThread.id;
    const comment = await server.post(`/threads/${threadId}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({ content: 'sebuah comment' });

    const response = await server
      .delete(`/threads/${threadId}/comments/${comment.body.data.addedComment.id}`)
      .set('Authorization', `Bearer ${johndoe.body.data.accessToken}`);

    expect(response.statusCode).toEqual(403);
    expect(response.body.status).toEqual('fail');
  });

  it('should respond 404 when comment does not exist', async () => {
    const server = request(createServer(container));
    await addUser(server, 'dicoding', 'Dicoding Indonesia');
    const dicoding = await login(server, 'dicoding');
    const token = dicoding.body.data.accessToken;
    const thread = await server.post('/threads').set('Authorization', `Bearer ${token}`).send({
      title: 'sebuah thread',
      body: 'sebuah body thread',
    });

    const response = await server
      .delete(`/threads/${thread.body.data.addedThread.id}/comments/comment-xxx`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toEqual(404);
    expect(response.body.status).toEqual('fail');
  });

  it('should respond 404 when comment is not a child of the thread', async () => {
    const server = request(createServer(container));
    await addUser(server, 'dicoding', 'Dicoding Indonesia');
    const dicoding = await login(server, 'dicoding');
    const token = dicoding.body.data.accessToken;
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
      .delete(`/threads/${second.body.data.addedThread.id}/comments/${comment.body.data.addedComment.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toEqual(404);
    expect(response.body.status).toEqual('fail');
  });
});
