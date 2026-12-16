const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

process.env.PGHOST = process.env.PGHOST_TEST;
process.env.PGPORT = process.env.PGPORT_TEST;
process.env.PGUSER = process.env.PGUSER_TEST;
process.env.PGPASSWORD = process.env.PGPASSWORD_TEST;
process.env.PGDATABASE = process.env.PGDATABASE_TEST;
