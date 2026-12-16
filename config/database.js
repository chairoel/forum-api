require('dotenv').config();

const connectionUrl = ({
  user, password, host, port, database,
}) => {
  const auth = password
    ? `${encodeURIComponent(user)}:${encodeURIComponent(password)}`
    : encodeURIComponent(user);

  return `postgres://${auth}@${host}:${port}/${database}`;
};

const development = {
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  host: process.env.PGHOST,
  port: process.env.PGPORT,
  database: process.env.PGDATABASE,
};

const test = {
  user: process.env.PGUSER_TEST,
  password: process.env.PGPASSWORD_TEST,
  host: process.env.PGHOST_TEST,
  port: process.env.PGPORT_TEST,
  database: process.env.PGDATABASE_TEST,
};

const selected = process.env.NODE_ENV === 'test' ? test : development;

module.exports = {
  url: connectionUrl(selected),
  'migrations-dir': 'migrations',
  'migrations-table': 'pgmigrations',
  verbose: false,
};
