const AddComment = require('../AddComment');
const InvariantError = require('../../../../Commons/exceptions/InvariantError');

describe('AddComment entities', () => {
  it('should create AddComment correctly', () => {
    const addComment = new AddComment({ content: 'sebuah comment' });

    expect(addComment.content).toEqual('sebuah comment');
  });

  it.each([
    [undefined],
    [{}],
  ])('should throw InvariantError when content is missing %#', (payload) => {
    expect(() => new AddComment(payload)).toThrow(InvariantError);
  });

  it('should throw InvariantError when content is not a string', () => {
    expect(() => new AddComment({ content: 123 })).toThrow(InvariantError);
  });
});
