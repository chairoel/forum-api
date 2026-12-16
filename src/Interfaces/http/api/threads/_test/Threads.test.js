const request = require('supertest');
const pool = require('../../../../../Infrastructures/database/postgres/pool');
const createServer = require('../../../../../Infrastructures/http/createServer');
const container = require('../../../../../Infrastructures/container');
const truncateTables = require('../../../../../../tests/truncateTables');

describe('POST /threads', () => {
  afterEach(async () => {
    await truncateTables();
  });

  afterAll(async () => {
    await pool.end();
  });

  const registerAndLogin = async (server) => {
    const registered = await server.post('/users').send({
      username: 'dicoding',
      password: 'secret',
      fullname: 'Dicoding Indonesia',
    });

    const login = await server.post('/authentications').send({
      username: 'dicoding',
      password: 'secret',
    });

    return {
      owner: registered.body.data.addedUser.id,
      accessToken: login.body.data.accessToken,
    };
  };

  it('should respond 201 when adding thread with valid token', async () => {
    const server = request(createServer(container));
    const { owner, accessToken } = await registerAndLogin(server);

    const response = await server
      .post('/threads')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        title: 'sebuah thread',
        body: 'sebuah body thread',
      });

    expect(response.statusCode).toEqual(201);
    expect(response.body.status).toEqual('success');
    expect(response.body.data.addedThread.id).toMatch(/^thread-/);
    expect(response.body.data.addedThread.title).toEqual('sebuah thread');
    expect(response.body.data.addedThread.owner).toEqual(owner);
  });

  it('should respond 401 when adding thread without token', async () => {
    const server = request(createServer(container));

    const response = await server.post('/threads').send({
      title: 'sebuah thread',
      body: 'sebuah body thread',
    });

    expect(response.statusCode).toEqual(401);
    expect(response.body.message).toEqual('Missing authentication');
  });

  it('should respond 400 when payload is incomplete', async () => {
    const server = request(createServer(container));
    const { accessToken } = await registerAndLogin(server);

    const response = await server
      .post('/threads')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({});

    expect(response.statusCode).toEqual(400);
    expect(response.body.status).toEqual('fail');
    expect(response.body.message).toBeTruthy();
  });
});
