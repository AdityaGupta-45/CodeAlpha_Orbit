// npm test uses a separate, temporary SQLite database.
process.env.ORBIT_DB = ':memory:';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');
const db = require('../database');
let server, base;
before(async () => {
  await new Promise(done => { server = app.listen(0,'127.0.0.1',done); });
  base = 'http://127.0.0.1:' + server.address().port + '/api/';
});
after(() => { server.close(); db.close(); });

function client() {
  let cookie = '';
  return async (route = 'feed', method = 'GET', data = {}, expected = 200) => {
    const response = await fetch(base + route, { method,
      headers: { cookie, 'Content-Type': 'application/json', 'X-Orbit': '1' },
      body: method === 'GET' ? undefined : JSON.stringify(data)
    });
    if (response.headers.has('set-cookie')) cookie = response.headers.get('set-cookie').split(';')[0];
    assert.equal(response.status, expected, method + ' ' + route);
    return response.headers.get('content-type').startsWith('image/') ? response.arrayBuffer() : response.json();
  };
}
test('Guest can browse sample data but cannot post or react', async () => {
  const guest = client();
  const feed = await guest();
  assert.equal(feed.me, null);
  assert.equal(feed.users.length, 59);
  assert.equal(feed.posts.length, 60);
  assert.equal(feed.users[0].password_hash, undefined);
  await guest('posts','POST',{ body: 'Text' },401);
  await guest('posts/1/like','PUT',{},401);
  await guest('login','POST',{ handle:'kabirshoots',password:'example123' },401);
});
test('Register, edit profile, sign out, sign in and keep private fields out of the feed', async () => {
  const a = client();
  const fields = { name:'Test User', handle:'local_user', password:'ExampleForTests42' };
  const { id } = await a('register','POST',fields,201);
  await a('register','POST',{ ...fields, handle:'LOCAL_USER' },409);
  assert.notEqual(db.prepare('SELECT password_hash FROM users WHERE id=?').get(id).password_hash,fields.password);
  await a('profile','PATCH',{ name:'Edited Name', bio:'Local demo' });
  await a('logout','POST');
  assert.equal((await a()).me, null);
  await a('login','POST',{ ...fields,password:'incorrect' },401);
  await a('login','POST',fields);
  const feed = await a();
  assert.equal(feed.me,id);
  assert.equal(feed.users.find(user=>user.id===id).bio, 'Local demo');
  assert.ok(!JSON.stringify(feed).includes('password_hash'));
  await a('users/'+id+'/follow','PUT',{},400);
});
test('Two accounts can follow, comment, like, bookmark and remove only their own content', async () => {
  const a = client(), b = client();
  const register = (call,handle) => call('register','POST',{name:handle,handle,password:'ExampleOnly1234'},201);
  const alice = await register(a,'alice');
  const bob = await register(b,'bob');
  const follow = 'users/' + alice.id + '/follow';
  await b(follow,'PUT');
  await b(follow,'PUT');
  assert.equal((await b()).follows.filter(f => f.follower===bob.id).length,1);
  await b(follow,'DELETE');
  assert.equal((await b()).follows.filter(f => f.follower===bob.id).length,0);
  await a('posts','POST',{body:'  '},400);
  await a('posts','POST',{body:'bad file',photo:'data:text/html;base64,YQ=='},400);
  const photo = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Z6roAAAAASUVORK5CYII=';
  const { id } = await a('posts','POST',{body:'Photo demo',photo,author:bob.id},201);
  const path = 'posts/'+id;
  assert.equal((await b()).posts[0].author,alice.id);
  assert.ok((await b(path+'/photo')).byteLength > 0);
  await b(path+'/like','PUT');
  await b(path+'/like','PUT');
  await b(path+'/save','PUT');
  assert.equal((await b()).posts[0].likes,1);
  assert.equal((await b()).posts[0].saved,1);
  assert.equal((await a()).posts[0].saved,0);
  await b(path+'/like','DELETE');
  await b(path+'/save','DELETE');
  assert.equal((await b()).posts[0].likes,0);
  assert.equal((await b()).posts[0].saved,0);
  const comment = await b(path+'/comments','POST',{body:'Love this'},201);
  assert.equal((await a()).posts[0].comments[0].body,'Love this');
  await a('comments/'+comment.id,'DELETE',{},403);
  await b('comments/'+comment.id,'DELETE');
  await b(path,'DELETE',{},403);
  await b(path+'/comments','POST',{body:'Another comment'},201);
  await a(path,'DELETE');
  await b(path+'/photo','GET',{},404);
  assert.equal(db.prepare('SELECT count(*) AS n FROM comments WHERE post=?').get(id).n,0);
});

test('Community seeds once. Each person has a unique portrait and at least one post.', async () => {
  require('../community')(db);
  const feed = await client()();
  const samples = feed.users.filter(u => u.portrait);
  assert.equal(samples.length,59);
  assert.equal(new Set(samples.map(u=>u.portrait)).size,59);
  assert.equal(new Set(samples.map(u=>u.handle)).size,59);
  assert.ok(samples.every(u=>feed.posts.some(p=>p.author===u.id)));
  const pictures = feed.posts.filter(p=>p.scene);
  assert.equal(new Set(pictures.map(p=>p.scene)).size,40);
  assert.equal(new Set(feed.posts.flatMap(p=>p.body.toLowerCase().match(/#[a-z0-9_]+/g) || [])).size,140);
  assert.deepEqual(db.pragma('foreign_key_check'),[]);
});

test('Photo stories expire after one day. Only the owner can delete them.', async () => {
  const guest=client(), owner=client(), other=client();
  const item={caption:'Story check',photo:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Z6roAAAAASUVORK5CYII='};
  await guest('stories','POST',item,401);
  for (const [person,handle] of [[owner,'owner'],[other,'viewer']]) {
    await person('register','POST',{name:handle,handle,password:'demoPassword2026'},201);
  }
  await owner('stories','POST',{caption:'missing photo'},400);
  const result=await owner('stories','POST',item,201);
  const story=(await other()).stories[0];
  assert.equal(story.id,result.id);
  assert.equal(story.expires-story.created,86400000);
  const path='stories/'+story.id;
  await other(path,'DELETE',{},403);
  assert.ok((await other(path+'/photo')).byteLength>0);
  db.prepare('UPDATE stories SET expires=0 WHERE id=?').run(result.id);
  await other(path+'/photo','GET',{},404);
  assert.equal((await other()).stories.length,0);
  const fresh=await owner('stories','POST',item,201);
  await owner('stories/'+fresh.id,'DELETE');
  assert.equal((await owner()).stories.length,0);
});
