const express = require('express');
const authentication = require('../../middleware/authentication');

const routes = (handler) => {
  const router = express.Router();

  router.post('/threads', authentication, handler.postThreadHandler);

  return router;
};

module.exports = routes;
