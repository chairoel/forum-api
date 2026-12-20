const request = require('supertest');
const pool = require('../../../../../Infrastructures/database/postgres/pool');
const createServer = require('../../../../../Infrastructures/http/createServer');
const container = require('../../../../../Infrastructures/container');
const truncateTables = require('../../../../../../tests/truncateTables');

describe('PUT /threads/{threadId}/comments/{commentId}/likes', () => {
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

  const prepareComment = async (server) => {
    const dicodingToken = await registerAndLogin(server, 'dicoding', 'Dicoding Indonesia');
    const johndoeToken = await registerAndLogin(server, 'johndoe', 'John Doe');
    const thread = await server.post('/threads').set('Authorization', `Bearer ${dicodingToken}`).send({
      title: 'sebuah thread',
      body: 'sebuah body thread',
    });
    const threadId = thread.body.data.addedThread.id;
    const comment = await server.post(`/threads/${threadId}/comments`)
      .set('Authorization', `Bearer ${dicodingToken}`)
      .send({ content: 'sebuah comment' });

    return {
      dicodingToken,
      johndoeToken,
      threadId,
      commentId: comment.body.data.addedComment.id,
    };
  };

  it('should respond 401 when token is missing', async () => {
    const server = request(createServer(container));

    const response = await server.put('/threads/thread-123/comments/comment-123/likes');

    expect(response.statusCode).toEqual(401);
    expect(response.body.message).toEqual('Missing authentication');
  });

  it('should respond 404 when thread is invalid', async () => {
    const server = request(createServer(container));
    const { dicodingToken, commentId } = await prepareComment(server);

    const response = await server
      .put(`/threads/thread-xxx/comments/${commentId}/likes`)
      .set('Authorization', `Bearer ${dicodingToken}`);

    expect(response.statusCode).toEqual(404);
    expect(response.body.status).toEqual('fail');
    expect(response.body.message).toBeTruthy();
  });

  it('should respond 404 when comment is invalid', async () => {
    const server = request(createServer(container));
    const { dicodingToken, threadId } = await prepareComment(server);

    const response = await server
      .put(`/threads/${threadId}/comments/comment-xxx/likes`)
      .set('Authorization', `Bearer ${dicodingToken}`);

    expect(response.statusCode).toEqual(404);
    expect(response.body.status).toEqual('fail');
    expect(response.body.message).toBeTruthy();
  });

  it('should like then unlike a comment and update likeCount', async () => {
    const server = request(createServer(container));
    const {
      dicodingToken, threadId, commentId,
    } = await prepareComment(server);

    const liked = await server
      .put(`/threads/${threadId}/comments/${commentId}/likes`)
      .set('Authorization', `Bearer ${dicodingToken}`);
    const afterLike = await server.get(`/threads/${threadId}`);
    const unliked = await server
      .put(`/threads/${threadId}/comments/${commentId}/likes`)
      .set('Authorization', `Bearer ${dicodingToken}`);
    const afterUnlike = await server.get(`/threads/${threadId}`);

    expect(liked.statusCode).toEqual(200);
    expect(liked.body.status).toEqual('success');
    expect(afterLike.body.data.thread.comments[0].likeCount).toEqual(1);
    expect(unliked.statusCode).toEqual(200);
    expect(unliked.body.status).toEqual('success');
    expect(afterUnlike.body.data.thread.comments[0].likeCount).toEqual(0);
  });

  it('should count likes from two different users', async () => {
    const server = request(createServer(container));
    const {
      dicodingToken, johndoeToken, threadId, commentId,
    } = await prepareComment(server);

    await server
      .put(`/threads/${threadId}/comments/${commentId}/likes`)
      .set('Authorization', `Bearer ${dicodingToken}`);
    await server
      .put(`/threads/${threadId}/comments/${commentId}/likes`)
      .set('Authorization', `Bearer ${johndoeToken}`);
    const detail = await server.get(`/threads/${threadId}`);

    expect(detail.body.data.thread.comments[0].likeCount).toEqual(2);
  });
});
