const request = require('supertest');
const pool = require('../../../../../Infrastructures/database/postgres/pool');
const createServer = require('../../../../../Infrastructures/http/createServer');
const container = require('../../../../../Infrastructures/container');
const truncateTables = require('../../../../../../tests/truncateTables');

describe('GET /threads/{threadId}', () => {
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

  const wait = (ms) => new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

  it('should respond 200 with comments ordered and deleted content masked', async () => {
    const server = request(createServer(container));
    await addUser(server, 'dicoding', 'Dicoding Indonesia');
    await addUser(server, 'johndoe', 'John Doe');
    const dicoding = await login(server, 'dicoding');
    const johndoe = await login(server, 'johndoe');
    const dicodingToken = dicoding.body.data.accessToken;
    const johndoeToken = johndoe.body.data.accessToken;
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
    await server.delete(`/threads/${threadId}/comments/${secondComment.body.data.addedComment.id}`)
      .set('Authorization', `Bearer ${dicodingToken}`);

    const response = await server.get(`/threads/${threadId}`);

    expect(response.statusCode).toEqual(200);
    expect(response.body.status).toEqual('success');
    const { thread: detail } = response.body.data;
    expect(detail.id).toEqual(threadId);
    expect(detail.title).toEqual('sebuah thread');
    expect(detail.body).toEqual('sebuah body thread');
    expect(detail.username).toEqual('dicoding');
    expect(typeof detail.date).toEqual('string');
    expect(detail.comments).toHaveLength(2);
    expect(detail.comments[0].id).toEqual(firstComment.body.data.addedComment.id);
    expect(detail.comments[0].username).toEqual('johndoe');
    expect(detail.comments[0].content).toEqual('sebuah comment');
    expect(detail.comments[0].likeCount).toEqual(0);
    expect(detail.comments[1].username).toEqual('dicoding');
    expect(detail.comments[1].content).toEqual('**komentar telah dihapus**');
    expect(detail.comments[1].likeCount).toEqual(0);
    expect(detail.comments[0].isDelete).toBeUndefined();
    expect(detail.comments[0].replies).toEqual([]);
    expect(detail.comments[1].replies).toEqual([]);
    expect(new Date(detail.comments[0].date).getTime())
      .toBeLessThan(new Date(detail.comments[1].date).getTime());
  });

  it('should respond 404 when thread does not exist', async () => {
    const server = request(createServer(container));

    const response = await server.get('/threads/thread-xxx');

    expect(response.statusCode).toEqual(404);
    expect(response.body.status).toEqual('fail');
  });
});
