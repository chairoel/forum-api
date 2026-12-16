const pool = require('../Infrastructures/database/postgres/pool');
const app = require('../app');

describe('app', () => {
  afterAll(async () => {
    await pool.end();
  });

  it('should export an express application', () => {
    expect(typeof app.use).toEqual('function');
    expect(typeof app.listen).toEqual('function');
  });
});
