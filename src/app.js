require('dotenv').config();

const createServer = require('./Infrastructures/http/createServer');
const container = require('./Infrastructures/container');
const boot = require('./Infrastructures/http/boot');

const app = createServer(container);

boot({
  server: app,
  port: process.env.PORT,
  invokedDirectly: require.main === module,
});

module.exports = app;
