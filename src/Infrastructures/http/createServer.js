const express = require('express');
const users = require('../../Interfaces/http/api/users');
const authentications = require('../../Interfaces/http/api/authentications');
const threads = require('../../Interfaces/http/api/threads');
const errorHandler = require('../../Interfaces/http/errorHandler');

const createServer = (container) => {
  const app = express();

  app.use(express.json());
  app.use(users(container));
  app.use(authentications(container));
  app.use(threads(container));
  app.use(errorHandler);

  return app;
};

module.exports = createServer;
