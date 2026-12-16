const UsersHandler = require('./handler');
const routes = require('./routes');

module.exports = (container) => routes(new UsersHandler(container));
