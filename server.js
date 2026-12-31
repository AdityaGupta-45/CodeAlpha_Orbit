const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const { randomBytes } = require('node:crypto');
const path = require('node:path');
const db = require('./database');
const app = express();

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Content-Security-Policy', "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
  next();
});
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (!['GET','HEAD'].includes(req.method) && (!req.is('application/json') || req.get('X-Orbit') !== '1')) {
    return res.status(400).json({ error: 'Use the Orbit app to submit changes.' });
  }
  next();
});
app.use(express.json({ limit: '4200kb' }));
app.use(session({
  name: 'orbit.sid',
  secret: process.env.SESSION_SECRET || randomBytes(32).toString('hex'),
  resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 24 * 3600000 }
}));

function check(condition, message, status = 400) {
  if (!condition) throw Object.assign(new Error(message), { status });
}
function clean(value) { return typeof value === 'string' ? value.trim() : ''; }
function field(value, label, min, max) {
  const text = clean(value);
  check(text.length >= min && text.length <= max, label + ' must have ' + min + '–' + max + ' characters.');
  return text;
}
function idOf(req) {
  const id = Number(req.params.id);
  check(Number.isSafeInteger(id) && id > 0, 'Invalid ID.');
  return id;
}
function readPhoto(value) {
  if (!value) return [null, null];
  check(typeof value === 'string', 'Invalid photo.');
  const match = /^data:image\/(jpeg|png|webp);base64,/.exec(value);
  check(match, 'Choose a JPG, PNG or WebP image.');
  const type = match[1];
  const bytes = Buffer.from(value.slice(match[0].length), 'base64');
  check(bytes.length <= 3 * 1024 * 1024, 'Choose an image up to 3 MB.');
  const header = bytes.subarray(0, 12).toString('hex');
  const valid = { jpeg: header.startsWith('ffd8ff'), png: header.startsWith('89504e470d0a1a0a'),
    webp: header.startsWith('52494646') && header.endsWith('57454250') };
  check(valid[type], 'The selected photo has an invalid format.');
  return [bytes, 'image/' + type];
}

// Public feed. Each photo is fetched separately, and password hashes stay private.
app.get('/api/feed', (req, res) => {
  const me = req.session.userId || null;
  const users = db.prepare('SELECT id, name, handle, bio, portrait, photo IS NOT NULL AS hasPhoto FROM users ORDER BY id').all();
  const posts = db.prepare(`
    SELECT id, author, body, scene, created, photo IS NOT NULL AS hasPhoto,
      (SELECT count(*) FROM likes WHERE post = posts.id) AS likes,
      EXISTS(SELECT 1 FROM likes WHERE post = posts.id AND user = ?) AS liked,
      EXISTS(SELECT 1 FROM bookmarks WHERE post = posts.id AND user = ?) AS saved
    FROM posts ORDER BY created DESC, id DESC
  `).all(me, me);
  const rows = db.prepare('SELECT * FROM comments ORDER BY id').all();
  const threads = new Map(posts.map(post => [post.id, []]));
  for (const comment of rows) threads.get(comment.post).push(comment);
  for (const post of posts) post.comments = threads.get(post.id);
  const follows = db.prepare('SELECT follower, followed FROM follows').all();
  const now = Date.now();
  db.prepare('DELETE FROM stories WHERE expires <= ?').run(now);
  const stories = db.prepare('SELECT id,author,caption,created,expires FROM stories WHERE expires>? ORDER BY id DESC').all(now);
  const reactions = me ? db.prepare(`
    SELECT l.user AS author, l.post FROM likes l JOIN posts p ON p.id=l.post
    WHERE p.author=? AND l.user<>? ORDER BY l.rowid DESC
  `).all(me,me) : [];
  res.json({ me, users, posts, follows, stories, reactions });
});
app.get('/api/stories/:id/photo', (req,res) => {
  const row = db.prepare('SELECT photo,mime FROM stories WHERE id=? AND expires>?').get(idOf(req),Date.now());
  check(row, 'Story unavailable.', 404);
  res.type(row.mime).send(row.photo);
});
for (const table of ['users', 'posts']) {
  const find = db.prepare('SELECT photo, mime FROM ' + table + ' WHERE id = ?');
  app.get('/api/' + table + '/:id/photo', (req, res) => {
    const row = find.get(idOf(req));
    check(row?.photo, 'Photo not found.', 404);
    res.type(row.mime).send(row.photo);
  });
}

// Registration and sign-in use a public handle, without collecting an email address.
function signIn(req, res, next, id, status = 200) {
  req.session.regenerate(error => {
    if (error) return next(error);
    req.session.userId = id;
    res.status(status).json({ id });
  });
}
app.post('/api/register', async (req, res, next) => {
  const name = field(req.body?.name, 'Name', 2, 45);
  const handle = clean(req.body?.handle).toLowerCase();
  check(/^[a-z0-9_][a-z0-9_.]{2,23}$/.test(handle), 'Use 3–24 letters, numbers, dots or underscores for your username.');
  const password = req.body?.password;
  check(typeof password === 'string' && password.length >= 8 && Buffer.byteLength(password) <= 72,
    'Use at least 8 characters and at most 72 bytes for the password.');
  const hash = await bcrypt.hash(password, 12);
  const result = db.prepare('INSERT INTO users(name,handle,password_hash) VALUES (?,?,?) ON CONFLICT(handle) DO NOTHING')
    .run(name, handle, hash);
  check(result.changes, 'That username is taken. Try another one.', 409);
  signIn(req, res, next, result.lastInsertRowid, 201);
});
app.post('/api/login', async (req, res, next) => {
  const handle = clean(req.body?.handle).replace(/^@/, '');
  const user = db.prepare('SELECT id,password_hash FROM users WHERE handle=?').get(handle);
  const password = req.body?.password;
  check(user?.password_hash && typeof password === 'string' && Buffer.byteLength(password) <= 72 &&
    await bcrypt.compare(password, user.password_hash), 'Incorrect username or password.', 401);
  signIn(req, res, next, user.id);
});
app.post('/api/logout', (req, res, next) => {
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie('orbit.sid').json({ ok: true });
  });
});

// Only signed-in users can write. The actor ID comes from the session.
app.use('/api', (req, res, next) => {
  check(req.session.userId, 'Sign in to continue.', 401);
  req.actor = req.session.userId;
  next();
});
app.post('/api/stories', (req,res) => {
  const caption = field(req.body?.caption, 'Caption', 0, 160);
  const [photo,mime] = readPhoto(req.body?.photo);
  check(photo, 'Choose a photo to share.');
  const created = Date.now();
  const expires = created + 24 * 60 * 60 * 1000;
  const result = db.prepare('INSERT INTO stories(author,caption,photo,mime,created,expires) VALUES (?,?,?,?,?,?)')
    .run(req.actor, caption, photo, mime, created, expires);
  res.status(201).json({id:result.lastInsertRowid,expires});
});
app.patch('/api/profile', (req, res) => {
  const name = field(req.body?.name, 'Name', 2, 45);
  const bio = field(req.body?.bio, 'Bio', 0, 180);
  if (req.body.photo !== undefined) {
    const [photo, mime] = readPhoto(req.body.photo);
    db.prepare('UPDATE users SET name=?, bio=?, photo=?, mime=? WHERE id=?').run(name, bio, photo, mime, req.actor);
  } else {
    db.prepare('UPDATE users SET name=?, bio=? WHERE id=?').run(name, bio, req.actor);
  }
  res.json({ ok: true });
});
app.post('/api/posts', (req, res) => {
  const body = field(req.body?.body, 'Post', 1, 1000);
  const [photo, mime] = readPhoto(req.body.photo);
  const result = db.prepare('INSERT INTO posts(author,body,photo,mime,created) VALUES (?,?,?,?,?)')
    .run(req.actor, body, photo, mime, Date.now());
  res.status(201).json({ id: result.lastInsertRowid });
});
app.post('/api/posts/:id/comments', (req, res) => {
  const body = field(req.body?.body, 'Comment', 1, 400);
  const id = idOf(req);
  check(db.prepare('SELECT 1 FROM posts WHERE id=?').get(id), 'Post not found.', 404);
  const result = db.prepare('INSERT INTO comments(post,author,body,created) VALUES (?,?,?,?)')
    .run(id, req.actor, body, Date.now());
  res.status(201).json({ id: result.lastInsertRowid });
});
for (const table of ['comments', 'posts', 'stories']) {
  const remove = db.prepare('DELETE FROM ' + table + ' WHERE id=? AND author=?');
  app.delete('/api/' + table + '/:id', (req, res) => {
    check(remove.run(idOf(req), req.actor).changes, 'You can only delete your own content.', 403);
    res.json({ ok: true });
  });
}

// PUT adds a relationship once. DELETE removes it. Only fixed table names are used.
function relation(route, table, from, to, target) {
  const add = db.prepare(`INSERT OR IGNORE INTO ${table} (${from},${to}) VALUES (?,?)`);
  const remove = db.prepare(`DELETE FROM ${table} WHERE ${from}=? AND ${to}=?`);
  const exists = db.prepare(`SELECT 1 FROM ${target} WHERE id=?`);
  app.put(route, (req, res) => {
    const id = idOf(req);
    check(exists.get(id), 'That item no longer exists.', 404);
    check(table !== 'follows' || id !== req.actor, 'You cannot follow yourself.');
    add.run(req.actor, id);
    res.json({ ok: true });
  });
  app.delete(route, (req, res) => {
    remove.run(req.actor, idOf(req));
    res.json({ ok: true });
  });
}
relation('/api/posts/:id/like', 'likes', 'user', 'post', 'posts');
relation('/api/posts/:id/save', 'bookmarks', 'user', 'post', 'posts');
relation('/api/users/:id/follow', 'follows', 'follower', 'followed', 'users');

app.use((req, res) => res.status(404).json({ error: 'Page not found.' }));
app.use((error, req, res, next) => {
  const status = error.status || 500;
  let message = error.message;
  if (status === 413) message = 'Pick a smaller image (3 MB maximum).';
  if (error.type === 'entity.parse.failed') message = 'Invalid JSON.';
  if (status >= 500) {
    console.error(error.message);
    message = 'Something went wrong. Please try again.';
  }
  res.status(status).json({ error: message });
});
if (require.main === module) {
  const port = Number(process.env.PORT || 3001);
  app.listen(port, '127.0.0.1', () => console.log('Orbit running at http://127.0.0.1:' + port));
}
module.exports = app;
