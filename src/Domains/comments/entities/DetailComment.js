class DetailComment {
  constructor(payload) {
    const {
      id, username, date, content, isDelete, likeCount,
    } = payload;

    this.id = id;
    this.username = username;
    this.date = new Date(date).toISOString();
    this.content = isDelete ? '**komentar telah dihapus**' : content;
    this.likeCount = Number(likeCount);
  }
}

module.exports = DetailComment;
