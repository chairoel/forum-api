const AddThread = require('../AddThread');
const InvariantError = require('../../../../Commons/exceptions/InvariantError');

describe('AddThread entities', () => {
  it('should create AddThread correctly', () => {
    const payload = {
      title: 'sebuah thread',
      body: 'sebuah body thread',
    };

    const addThread = new AddThread(payload);

    expect(addThread.title).toEqual(payload.title);
    expect(addThread.body).toEqual(payload.body);
  });

  it.each([
    [undefined],
    [{}],
    [{ body: 'sebuah body thread' }],
    [{ title: 'sebuah thread' }],
  ])('should throw InvariantError when payload is incomplete %#', (payload) => {
    expect(() => new AddThread(payload)).toThrow(InvariantError);
  });

  it.each([
    [{ title: 123, body: 'sebuah body thread' }],
    [{ title: 'sebuah thread', body: true }],
  ])('should throw InvariantError when payload does not meet data type %#', (payload) => {
    expect(() => new AddThread(payload)).toThrow(InvariantError);
  });
});
