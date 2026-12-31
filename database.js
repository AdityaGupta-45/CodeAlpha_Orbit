const Database = require('better-sqlite3');
const path = require('node:path');

// One private local database. Tests set ORBIT_DB to an in-memory database.
const db = new Database(process.env.ORBIT_DB || path.join(__dirname, 'orbit.db'));
db.pragma('foreign_keys = ON');
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    handle TEXT UNIQUE NOT NULL COLLATE NOCASE,
    password_hash TEXT,
    bio TEXT NOT NULL DEFAULT '',
    portrait INTEGER NOT NULL DEFAULT 0,
    photo BLOB, mime TEXT
  );
  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author INTEGER NOT NULL REFERENCES users(id),
    body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 1000),
    scene INTEGER NOT NULL DEFAULT 0,
    photo BLOB, mime TEXT,
    created INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    author INTEGER NOT NULL REFERENCES users(id),
    body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 400),
    created INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS likes (
    user INTEGER NOT NULL REFERENCES users(id),
    post INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    PRIMARY KEY(user, post)
  );
  CREATE TABLE IF NOT EXISTS bookmarks (
    user INTEGER NOT NULL REFERENCES users(id),
    post INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    PRIMARY KEY(user, post)
  );
  CREATE TABLE IF NOT EXISTS follows (
    follower INTEGER NOT NULL REFERENCES users(id),
    followed INTEGER NOT NULL REFERENCES users(id),
    PRIMARY KEY(follower, followed),
    CHECK(follower <> followed)
  );
  CREATE INDEX IF NOT EXISTS comment_threads ON comments(post);
  CREATE INDEX IF NOT EXISTS post_likes ON likes(post);
`);

// These fictional authors have no passwords and cannot sign in.
// Initial sample posts appear once, even if the server is restarted.
const seed = db.transaction(() => {
  if (db.prepare('SELECT id FROM users LIMIT 1').get()) return;
  const people = [
    ['Mira Rao', 'mirainmotion', 'Slow trails, early trains and a very full camera roll. Pune.'],
    ['Kabir Shah', 'kabirshoots', 'Street photographer. Looking for reflections in Mumbai.'],
    ['Tara Menon', 'taradraws', 'Illustration, typography and too many sketchbooks.'],
    ['Ishaan Das', 'ishaandas', 'Web developer learning to build more accessible apps.'],
    ['Rhea Kapoor', 'rheak', 'Independent designer. Sharing work in progress from my little studio.'],
    ['Arjun Iyer', 'arjun.codes', 'Learning in public. JavaScript, SQLite and weekend cycling.'],
    ['Naina Sen', 'nainasen', 'I photograph architecture, colour and quiet corners.'],
    ['Aman Gill', 'amangill', 'Film photography and weekend adventures.'],
    ['Dev Kale', 'devmakes', 'I make small games and write about what I learn.']
  ];
  const addUser = db.prepare('INSERT INTO users (name,handle,bio,portrait) VALUES (?,?,?,?)');
  people.forEach((person, index) => addUser.run(...person, index + 1));
  const now = Date.now();
  const addPost = db.prepare('INSERT INTO posts (author,body,scene,created) VALUES (?,?,?,?)');
  const stories = [
    [9, 'My first browser game finally works on a phone! The hardest part was making the jump button easy to reach. #WebDev #Design', 0, 2110],
    [8, 'Taking just one roll of film on my next trip. What would you save the last frame for? #Photography #Travel', 0, 1650],
    [7, 'Pink arches and a tiny slice of blue sky. I spent half an hour waiting for that shadow to reach the second arch. #Architecture #Jaipur', 4, 940],
    [4, 'Try navigating your next project using only the Tab key. I found two buttons I could see but could never reach. #WebDev #Accessibility', 0, 520],
    [5, 'Moved my desk next to the window. Now the afternoon light tells me when to put the laptop away and sketch. #Design #Workspace', 3, 262],
    [6, 'Today I added a unique constraint to my likes table. Now even a double click can only give a post one like per person. #WebDev #SQLite', 0, 142],
    [2, 'A little rain, a yellow cab and ten minutes of blue hour outside CSMT. #Mumbai #Photography', 2, 49],
    [1, 'We started walking at 4 am. Just as we reached the ridge, the clouds opened up. #Sahyadris #Travel #Photography', 1, 12]
  ];
  for (const [author, body, scene, minutes] of stories) {
    addPost.run(author, body, scene, now - minutes * 60000);
  }
  const reply = db.prepare('INSERT INTO comments (post,author,body,created) VALUES (?,?,?,?)');
  reply.run(8, 2, 'That yellow jacket against the green is perfect. Which trail was this?', now - 540000);
  reply.run(8, 1, 'The ridge near Rajmachi! We went just after the monsoon.', now - 300000);
  reply.run(7, 8, 'Love that reflection on the road.', now - 1300000);
  reply.run(6, 4, 'I ran into this too. Composite keys for the win!', now - 5200000);
  reply.run(5, 3, 'That little orange lamp is lovely.', now - 9700000);
  const like = db.prepare('INSERT INTO likes VALUES (?,?)');
  [[2,3,5,6,7,8,9],[1,4,5,8,9],[2,4,9],[1,2,3,6,7,8],[3,6],[1,2,3,5,8],[1,2],[4,5,6]].forEach((fans,i) => {
    for (const user of fans) like.run(user, 8 - i);
  });
  const follow = db.prepare('INSERT INTO follows VALUES (?,?)');
  for (const edge of [[2,1],[3,1],[3,5],[4,6],[1,2],[5,2],[6,4],[8,2],[7,1],[9,4],[9,5],[1,7],[4,1]]) {
    follow.run(...edge);
  }
});
seed();
require('./community')(db);
module.exports = db;
