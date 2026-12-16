const ThreadsHandler = require('./handler');
const routes = require('./routes');

module.exports = (container) => routes(new ThreadsHandler(container));
