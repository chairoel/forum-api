const AddedThread = require('../AddedThread');
const InvariantError = require('../../../../Commons/exceptions/InvariantError');

describe('AddedThread entities', () => {
  it('should create AddedThread correctly', () => {
    const payload = {
      id: 'thread-123',
      title: 'sebuah thread',
      owner: 'user-123',
    };

    const addedThread = new AddedThread(payload);

    expect(addedThread.id).toEqual(payload.id);
    expect(addedThread.title).toEqual(payload.title);
    expect(addedThread.owner).toEqual(payload.owner);
  });

  it.each([
    [undefined],
    [{}],
    [{ title: 'sebuah thread', owner: 'user-123' }],
    [{ id: 'thread-123', owner: 'user-123' }],
    [{ id: 'thread-123', title: 'sebuah thread' }],
  ])('should throw InvariantError when payload is incomplete %#', (payload) => {
    expect(() => new AddedThread(payload)).toThrow(InvariantError);
  });

  it.each([
    [{ id: 123, title: 'sebuah thread', owner: 'user-123' }],
    [{ id: 'thread-123', title: 123, owner: 'user-123' }],
    [{ id: 'thread-123', title: 'sebuah thread', owner: true }],
  ])('should throw InvariantError when payload does not meet data type %#', (payload) => {
    expect(() => new AddedThread(payload)).toThrow(InvariantError);
  });
});
