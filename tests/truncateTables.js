const pool = require('../src/Infrastructures/database/postgres/pool');

const truncateTables = async () => {
  await pool.query('TRUNCATE TABLE likes, replies, comments, threads, authentications, users');
};

module.exports = truncateTables;
