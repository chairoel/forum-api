const AuthenticationsHandler = require('./handler');
const routes = require('./routes');

module.exports = (container) => routes(new AuthenticationsHandler(container));
