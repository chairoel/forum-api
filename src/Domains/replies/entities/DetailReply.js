class DetailReply {
  constructor(payload) {
    const {
      id, username, date, content, isDelete,
    } = payload;

    this.id = id;
    this.username = username;
    this.date = new Date(date).toISOString();
    this.content = isDelete ? '**balasan telah dihapus**' : content;
  }
}

module.exports = DetailReply;
