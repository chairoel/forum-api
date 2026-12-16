const AddedReply = require('../AddedReply');
const InvariantError = require('../../../../Commons/exceptions/InvariantError');

describe('AddedReply entities', () => {
  it('should create AddedReply correctly', () => {
    const payload = {
      id: 'reply-123',
      content: 'sebuah balasan',
      owner: 'user-123',
    };

    const addedReply = new AddedReply(payload);

    expect(addedReply.id).toEqual(payload.id);
    expect(addedReply.content).toEqual(payload.content);
    expect(addedReply.owner).toEqual(payload.owner);
  });

  it.each([
    [undefined],
    [{}],
    [{ content: 'sebuah balasan', owner: 'user-123' }],
    [{ id: 'reply-123', owner: 'user-123' }],
    [{ id: 'reply-123', content: 'sebuah balasan' }],
  ])('should throw InvariantError when payload is incomplete %#', (payload) => {
    expect(() => new AddedReply(payload)).toThrow(InvariantError);
  });

  it.each([
    [{ id: 123, content: 'sebuah balasan', owner: 'user-123' }],
    [{ id: 'reply-123', content: 123, owner: 'user-123' }],
    [{ id: 'reply-123', content: 'sebuah balasan', owner: true }],
  ])('should throw InvariantError when payload does not meet data type %#', (payload) => {
    expect(() => new AddedReply(payload)).toThrow(InvariantError);
  });
});
