const boot = ({ server, port, invokedDirectly }) => {
  if (invokedDirectly) {
    server.listen(port);
  }

  return server;
};

module.exports = boot;
