const generateId = require('../generateId');

describe('generateId', () => {
  it('should return an id with the given prefix', () => {
    const id = generateId('user');

    expect(id).toMatch(/^thread-[\w-]{16}$/);
  });
});
