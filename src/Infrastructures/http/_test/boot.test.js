const boot = require('../boot');

describe('boot', () => {
  it('should listen when the file is invoked directly', () => {
    const server = { listen: jest.fn() };

    const result = boot({ server, port: 5000, invokedDirectly: true });

    expect(result).toEqual(server);
    expect(server.listen).toHaveBeenCalledWith(5000);
  });

  it('should not listen when the file is imported', () => {
    const server = { listen: jest.fn() };

    boot({ server, port: 5000, invokedDirectly: false });

    expect(server.listen).not.toHaveBeenCalled();
  });
});
