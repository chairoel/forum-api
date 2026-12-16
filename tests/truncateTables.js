const pool = require('../src/Infrastructures/database/postgres/pool');

const truncateTables = async () => {
  await pool.query('TRUNCATE TABLE threads, authentications, users');
};

module.exports = truncateTables;
