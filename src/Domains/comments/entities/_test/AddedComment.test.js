const AddedComment = require('../AddedComment');
const InvariantError = require('../../../../Commons/exceptions/InvariantError');

describe('AddedComment entities', () => {
  it('should create AddedComment correctly', () => {
    const payload = {
      id: 'comment-123',
      content: 'sebuah comment',
      owner: 'user-123',
    };

    const addedComment = new AddedComment(payload);

    expect(addedComment.id).toEqual(payload.id);
    expect(addedComment.content).toEqual(payload.content);
    expect(addedComment.owner).toEqual(payload.owner);
  });

  it.each([
    [undefined],
    [{}],
    [{ content: 'sebuah comment', owner: 'user-123' }],
    [{ id: 'comment-123', owner: 'user-123' }],
    [{ id: 'comment-123', content: 'sebuah comment' }],
  ])('should throw InvariantError when payload is incomplete %#', (payload) => {
    expect(() => new AddedComment(payload)).toThrow(InvariantError);
  });

  it.each([
    [{ id: 123, content: 'sebuah comment', owner: 'user-123' }],
    [{ id: 'comment-123', content: 123, owner: 'user-123' }],
    [{ id: 'comment-123', content: 'sebuah comment', owner: true }],
  ])('should throw InvariantError when payload does not meet data type %#', (payload) => {
    expect(() => new AddedComment(payload)).toThrow(InvariantError);
  });
});
