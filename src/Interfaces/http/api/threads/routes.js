const express = require('express');
const authentication = require('../../middleware/authentication');

const routes = (handler) => {
  const router = express.Router();

  router.post('/threads', authentication, handler.postThreadHandler);
  router.post(
    '/threads/:threadId/comments',
    authentication,
    handler.postCommentHandler,
  );
  router.delete(
    '/threads/:threadId/comments/:commentId',
    authentication,
    handler.deleteCommentHandler,
  );
  router.post(
    '/threads/:threadId/comments/:commentId/replies',
    authentication,
    handler.postReplyHandler,
  );
  router.delete(
    '/threads/:threadId/comments/:commentId/replies/:replyId',
    authentication,
    handler.deleteReplyHandler,
  );
  router.put(
    '/threads/:threadId/comments/:commentId/likes',
    authentication,
    handler.putLikeHandler,
  );
  router.get('/threads/:threadId', handler.getThreadHandler);

  return router;
};

module.exports = routes;
