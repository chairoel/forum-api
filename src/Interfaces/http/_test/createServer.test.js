const request = require('supertest');
const pool = require('../../../Infrastructures/database/postgres/pool');
const createServer = require('../../../Infrastructures/http/createServer');
const container = require('../../../Infrastructures/container');
const truncateTables = require('../../../../tests/truncateTables');

describe('HTTP server auth', () => {
  afterEach(async () => {
    await truncateTables();
  });

  afterAll(async () => {
    await pool.end();
  });

  const registerAndLogin = async (server) => {
    await server.post('/users').send({
      username: 'dicoding',
      password: 'secret',
      fullname: 'Dicoding Indonesia',
    });

    const login = await server.post('/authentications').send({
      username: 'dicoding',
      password: 'secret',
    });

    return login.body.data;
  };

  it('should respond 201 and persist user', async () => {
    const server = request(createServer(container));

    const response = await server.post('/users').send({
      username: 'dicoding',
      password: 'secret',
      fullname: 'Dicoding Indonesia',
    });

    expect(response.statusCode).toEqual(201);
    expect(response.body.status).toEqual('success');
    expect(response.body.data.addedUser.id).toMatch(/^user-/);
    expect(response.body.data.addedUser.username).toEqual('dicoding');
    expect(response.body.data.addedUser.fullname).toEqual('Dicoding Indonesia');
  });

  it('should respond 400 when user payload is incomplete', async () => {
    const server = request(createServer(container));

    const response = await server.post('/users').send({});

    expect(response.statusCode).toEqual(400);
    expect(response.body.status).toEqual('fail');
    expect(response.body.message).toBeTruthy();
  });

  it('should respond 400 when username is taken', async () => {
    const server = request(createServer(container));
    await server.post('/users').send({
      username: 'dicoding',
      password: 'secret',
      fullname: 'Dicoding Indonesia',
    });

    const response = await server.post('/users').send({
      username: 'dicoding',
      password: 'secret',
      fullname: 'Dicoding Indonesia',
    });

    expect(response.statusCode).toEqual(400);
    expect(response.body.status).toEqual('fail');
    expect(response.body.message).toEqual('username tidak tersedia');
  });

  it('should respond 400 when username contains restricted character', async () => {
    const server = request(createServer(container));

    const response = await server.post('/users').send({
      username: 'dico ding',
      password: 'secret',
      fullname: 'Dicoding Indonesia',
    });

    expect(response.statusCode).toEqual(400);
    expect(response.body.message)
      .toEqual('tidak dapat membuat user baru karena username mengandung karakter terlarang');
  });

  it('should respond 201 when login with valid credential', async () => {
    const server = request(createServer(container));

    const tokens = await registerAndLogin(server);

    expect(tokens.accessToken).toBeTruthy();
    expect(tokens.refreshToken).toBeTruthy();
  });

  it('should respond 401 when password is wrong', async () => {
    const server = request(createServer(container));
    await server.post('/users').send({
      username: 'dicoding',
      password: 'secret',
      fullname: 'Dicoding Indonesia',
    });

    const response = await server.post('/authentications').send({
      username: 'dicoding',
      password: 'xxx',
    });

    expect(response.statusCode).toEqual(401);
    expect(response.body.status).toEqual('fail');
    expect(response.body.message).toBeTruthy();
  });

  it('should respond 400 when username is not registered', async () => {
    const server = request(createServer(container));

    const response = await server.post('/authentications').send({
      username: 'xxxx',
      password: 'secret',
    });

    expect(response.statusCode).toEqual(400);
    expect(response.body.status).toEqual('fail');
  });

  it('should respond 400 when login payload is incomplete', async () => {
    const server = request(createServer(container));

    const response = await server.post('/authentications').send({});

    expect(response.statusCode).toEqual(400);
    expect(response.body.status).toEqual('fail');
  });

  it('should refresh access token and reject an invalid refresh token', async () => {
    const server = request(createServer(container));
    const { refreshToken } = await registerAndLogin(server);

    const refreshed = await server.put('/authentications').send({ refreshToken });
    const invalid = await server.put('/authentications').send({ refreshToken: 'xxx' });

    expect(refreshed.statusCode).toEqual(200);
    expect(refreshed.body.status).toEqual('success');
    expect(refreshed.body.data.accessToken).toBeTruthy();
    expect(invalid.statusCode).toEqual(400);
    expect(invalid.body.message).toEqual('refresh token tidak valid');
  });

  it('should logout and reject a refresh token that is not stored', async () => {
    const server = request(createServer(container));
    const { refreshToken } = await registerAndLogin(server);

    const logout = await server.delete('/authentications').send({ refreshToken });
    const missing = await server.delete('/authentications').send({ refreshToken: 'xxx' });
    const reused = await server.put('/authentications').send({ refreshToken });

    expect(logout.statusCode).toEqual(200);
    expect(logout.body.status).toEqual('success');
    expect(missing.statusCode).toEqual(400);
    expect(missing.body.message).toEqual('refresh token tidak ditemukan di database');
    expect(reused.statusCode).toEqual(400);
    expect(reused.body.message).toEqual('refresh token tidak ditemukan di database');
  });
});
