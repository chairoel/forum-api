class DetailThread {
  constructor(payload) {
    const {
      id, title, body, date, username, comments,
    } = payload;

    this.id = id;
    this.title = title;
    this.body = body;
    this.date = new Date(date).toISOString();
    this.username = username;
    this.comments = comments;
  }
}

module.exports = DetailThread;
