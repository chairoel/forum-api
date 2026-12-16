const AddReply = require('../AddReply');
const InvariantError = require('../../../../Commons/exceptions/InvariantError');

describe('AddReply entities', () => {
  it('should create AddReply correctly', () => {
    const addReply = new AddReply({ content: 'sebuah balasan' });

    expect(addReply.content).toEqual('sebuah balasan');
  });

  it.each([
    [undefined],
    [{}],
  ])('should throw InvariantError when content is missing %#', (payload) => {
    expect(() => new AddReply(payload)).toThrow(InvariantError);
  });

  it('should throw InvariantError when content is not a string', () => {
    expect(() => new AddReply({ content: 123 })).toThrow(InvariantError);
  });
});
