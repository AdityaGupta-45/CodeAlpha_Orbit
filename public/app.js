// Orbit uses hash links, so Back and Forward work without a build step.
const $ = selector => document.querySelector(selector);
const modal = $('#dialog');
const main = $('#content');
const icons = {
  users:'M15 21v-2a6 6 0 0 0-12 0v2M12.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM16 4a3.5 3.5 0 0 1 0 6.5M21 20v-2a5 5 0 0 0-4-5',
  hash:'M10 3 6 21M18 3l-4 18M4 9h17M3 15h17',
  bell:'M18 9a6 6 0 0 0-12 0c0 7-3 6-3 8h18c0-2-3-1-3-8ZM10 20a2 2 0 0 0 4 0',
  next:'m9 5 7 7-7 7',prev:'m15 5-7 7 7 7',up:'M5 18 18 5M6 5h12v12',
  menu:'M3 6h18M3 12h18M3 18h18',pause:'M8 5v14M16 5v14',play:'M6 4v16l14-8Z',
  moon:'M21 14A10 10 0 0 1 10 3a9.3 9.3 0 1 0 11 11Z',
  sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  home: 'M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  person: 'M20 21a8 8 0 0 0-16 0M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM16.5 7.5l-3 6-6 3 3-6Z',
  search: 'M20.5 20.5 16 16M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
  plus: 'M4 12h16M12 4v16',
  save: 'M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4-7 4Z',
  heart: 'M20.4 5.4A5.5 5.5 0 0 0 12 6a5.5 5.5 0 0 0-8.4-.6c-3.1 3.2-1.6 7.1.4 9.1l8 7 8-7c2-2 3.5-5.9.4-9.1Z',
  chat: 'M21 11.5a9 8.5 0 0 1-9 8.5 10 10 0 0 1-4-.9L3 21l1.5-5A8.5 8.5 0 0 1 3 11.5a9 8.5 0 0 1 18 0Z',
  share: 'M10 13a5 5 0 0 0 7.4.5l3-3a5 5 0 0 0-7.1-7L11.5 5M14 11a5 5 0 0 0-7.4-.5l-3 3a5 5 0 0 0 7.1 7l1.8-1.5',
  close: 'm6 6 12 12M6 18 18 6',
  check: 'm4 12 5 5L20 6',
  refresh: 'M20 11a8 8 0 1 0-1 5M20 5v6h-6',
  photo: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 17l5-5 5 5 3-3 5 5M17 8a2 2 0 1 0-4 0 2 2 0 0 0 4 0Z',
  exit: 'M10 4H4v16h6M9 12h12m-5-5 5 5-5 5',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  back: 'M20 12H4m7-7-7 7 7 7',
  send: 'M3 3l19 9-19 9 3-9ZM6 12h16'
};
function icon(name, size=21) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
}
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
const entities = { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' };
const esc = s => String(s).replace(/[&<>"']/g, ch => entities[ch]);
const route = () => (location.hash.slice(1) || 'home').split('/');
const personLink = id => '#profile/' + id;
const searchLink = text => '#search/' + encodeURIComponent(text);
const openThreads = new Set();
let state, me, byId, following;
let timer, requestNo = 0;

function toast(message) {
  const box = $('#toast');
  box.textContent = message;
  box.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => { box.hidden = true; }, 3100);
}
async function api(path, method='GET', data={}) {
  const response = await fetch('/api/' + path, {
    method, headers: { 'Content-Type':'application/json', 'X-Orbit':'1' },
    body: method === 'GET' ? undefined : JSON.stringify(data)
  });
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.error);
    error.status = response.status;
    throw error;
  }
  return result;
}
function time(timestamp) {
  const min = Math.floor((Date.now() - timestamp)/60000);
  if (min < 1) return 'now';
  if (min < 60) return min + 'm';
  if (min < 1440) return Math.floor(min/60) + 'h';
  if (min < 10080) return Math.floor(min/1440) + 'd';
  return new Date(timestamp).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });
}
function avatar(user) {
  if (user.hasPhoto) return `<img src="/api/users/${user.id}/photo" class="avatar" alt="">`;
  if (user.portrait) return `<span class="avatar face f${user.portrait}"></span>`;
  const initials = user.name.split(/\s+/).slice(0,2).map(part=>Array.from(part)[0]).join('');
  return `<span class="avatar initials">${esc(initials.toUpperCase())}</span>`;
}
function identity(user, timestamp) {
  return `<a class="identity" href="${personLink(user.id)}">${avatar(user)}
    <span class="who"><b>${esc(user.name)}</b><small>@${esc(user.handle)}${timestamp ? ' · ' + time(timestamp) : ''}</small></span></a>`;
}
function followButton(user, compact=false) {
  if (me?.id === user.id) return '';
  const active = following.has(user.id);
  return `<button class="follow ${active?'on':''} ${compact?'compact':''}" data-act="follow" data-id="${user.id}"
    aria-pressed="${active}" aria-label="${active?'Unfollow':'Follow'} @${user.handle}">${active?'Following':'Follow'}</button>`;
}
function people(users) {
  return users.map(u => `<div class="person-row">${identity(u)}${followButton(u,true)}</div>`).join('') ||
    '<p class="quiet">No people to show here yet.</p>';
}
function photo(post) {
  if (post.hasPhoto) return `<img alt="Photo by @${byId.get(post.author).handle}" loading="lazy" src="/api/posts/${post.id}/photo">`;
  const alt = ['','Sunrise over the Sahyadris','Mumbai street in the rain','Sunlit workspace','Pink arches in Jaipur',
    'Alpine lake at sunrise','Palms on a beach at sunset','Café on a rainy evening','Hot air balloons at dawn',
    'Jeep in the mountains','Latte and croissant','City skyline at sunset','Golden retriever in grass',
    'Yellow surfboard by the sea','Neon gaming setup','Steaming momos','Pink palace in Jaipur',
    'A kingfisher','Handmade pottery','Runner on a trail','Blue and white architecture',
    'Fishing boat on the backwaters','Sunflower field','Acoustic guitar','Strawberry chocolate cake',
    'Mountain road','Vintage camera','Paneer curry and naan','A black cat in the sun',
    'Bicycle against a wall','Clownfish on a reef','Open book in sunlight','Camping under the Milky Way',
    'Colourful powders','Potter shaping clay','Concert crowd','Forest waterfall',
    'Train winding through green hills','Sunlit art studio','Basketball hoop','Taj Mahal at sunrise'];
  return `<span class="scene s${post.scene}" role="img" aria-label="${alt[post.scene]}"></span>`;
}
function action(type, id, symbol, label, count='', on=false) {
  return `<button data-act="${type}" data-id="${id}" aria-label="${label}" title="${label}"
    class="action ${on?'on':''}">${icon(symbol)}${count}</button>`;
}
function comments(post) {
  return `<section class="thread" id="thread-${post.id}">
    ${post.comments.map(c => {
      const u = byId.get(c.author);
      return `<div class="reply">${avatar(u)}<div><a href="${personLink(u.id)}">${esc(u.name)}</a>
        <small>${time(c.created)}</small><p>${textLinks(c.body)}</p></div>
        ${c.author === me?.id ? action('remove-comment',c.id,'trash','Delete comment') : ''}</div>`;
    }).join('') || '<p class="quiet">Be the first to comment.</p>'}
    ${me ? `<form data-comment="${post.id}" class="comment-form"><input aria-label="Write a comment" name="body" maxlength="400" placeholder="Write a comment…" required><button aria-label="Send comment">${icon('send',19)}</button></form>` :
      '<button class="link" data-act="login">Sign in to comment</button>'}
    </section>`;
}
function postCard(post) {
  const author = byId.get(post.author);
  const threadOpen = openThreads.has(post.id);
  return `<article class="panel post ${post.scene || post.hasPhoto ? 'with-photo' : 'note'}" id="p${post.id}">
    <div class="between">${identity(author,post.created)}
      ${author.id===me?.id ? action('remove-post',post.id,'trash','Delete post') : followButton(author)}
    </div>
    ${post.scene || post.hasPhoto ? `<button data-act="zoom" data-id="${post.id}" class="story" aria-label="Enlarge photo">${photo(post)}</button>` : ''}
    <div class="post-actions">
      ${action('like',post.id,'heart',post.liked?'Unlike':'Like',post.likes,post.liked)}
      ${action('comment',post.id,'chat','Comments',post.comments.length,threadOpen)}
      ${action('share',post.id,'share','Copy post link')}
      ${action('save',post.id,'save',post.saved?'Remove bookmark':'Bookmark', '',post.saved)}
    </div>
    <p class="post-text"><a href="${personLink(author.id)}">${esc(author.handle)}</a> ${textLinks(post.body)}</p>
    ${threadOpen ? comments(post) : ''}
  </article>`;
}

function sides(view, arg) {
  $('#account').innerHTML = me ? `${identity(me)}<button data-act="logout" title="Sign out" aria-label="Sign out">${icon('exit')}</button>` :
    '<button data-act="login">Sign in</button><button class="primary" data-act="register">Join Orbit</button>';
  const current = view==='following' ? 'home' : view==='search' ? 'explore' : view;
  document.querySelectorAll('nav > *').forEach(item => item.classList.toggle('active',item.dataset.page===current));
  $('#number').textContent = state.users.length;
  const suggestions = state.users.filter(u=>u.id!==me?.id && !following.has(u.id));
  $('#suggestions').innerHTML = suggestions.length ? people(suggestions.slice(0,5)) : '<p class="quiet">You follow everyone here.</p>';
  $('#topics').innerHTML = trending().slice(0,5).map(tagButton).join('');
}
function profile(user) {
  const count = state.posts.filter(p=>p.author===user.id).length;
  const followers = state.follows.filter(f=>f.followed===user.id).length;
  const follows = state.follows.filter(f=>f.follower===user.id).length;
  return `<section class="panel profile">
    <div class="between">${avatar(user)}
      ${me?.id===user.id ? '<button class="outline" data-act="edit">Edit profile</button>' : followButton(user)}
    </div>
    <h1>${esc(user.name)}</h1><small>@${esc(user.handle)}</small>
    <p>${esc(user.bio)}</p>
    <div class="counts">
      <span><b>${count}</b> ${count===1?'post':'posts'}</span>
      <button data-act="followers" data-id="${user.id}"><b>${followers}</b> followers</button>
      <button data-act="following" data-id="${user.id}"><b>${follows}</b> following</button>
    </div>
  </section>`;
}
function heading(title) {
  return `<div class="page-heading"><a href="#home" aria-label="Back to home">${icon('back')}</a><h1>${esc(title)}</h1></div>`;
}
function render() {
  const [view,arg,section] = route();
  const scroll = $('.rails')?.scrollLeft || 0;
  document.title = 'Orbit · ' + (view[0]?.toUpperCase() || '') + view.slice(1);
  if (view!==directoryView) directoryQuery='';
  let intro = '', posts = [...state.posts], empty = 'No posts here yet.';
  sides(view, arg);
  let query = '';
  if (view === 'search') { try { query = decodeURIComponent(arg || ''); } catch { query = ''; } }
  $('#search input').value = query;
  if ((view==='following' || view==='saved' || view==='activity') && !me) {
    main.innerHTML = `<div class="panel blank"><h2>Sign in to view ${view==='saved'?'bookmarks':view==='activity'?'your activity':'your following feed'}</h2>
      <button class="primary" data-act="login">Sign in</button></div>`;
    return;
  }
  if (view==='people' || view==='tags') {
    main.innerHTML = directory(view);
    filterDirectory();
    return;
  }
  if (view==='activity') { main.innerHTML=activity(); return; }
  if (view==='explore') { main.innerHTML=explore(); return; }
  if (view==='search') {
    const q = query.toLowerCase();
    const tag = q.startsWith('#');
    const found = tag ? [] : state.users.filter(u => (u.name + ' @' + u.handle).toLowerCase().includes(q));
    posts = posts.filter(p=>tag ? tagsOf(p.body).some(word=>word.toLowerCase()===q) :
      p.body.toLowerCase().includes(q) || found.some(u=>u.id===p.author));
    intro = heading(tag ? query : 'Results for “' + query + '”');
    if (found.length) intro += '<section class="panel directory"><h2>People</h2>' + people(found) + '</section>';
    if (tag) intro += `<p class="quiet">${posts.length} ${posts.length===1?'post':'posts'} · <a class="link" href="#tags">Browse hashtags</a></p>`;
    empty = 'No matching posts. Try another name or topic.';
  } else if (view === 'profile') {
    const user = byId.get(Number(arg));
    intro = user ? profile(user) : heading('Profile not found');
    posts = posts.filter(p=>p.author===user?.id);
    if (user) {
      intro+=`<div class="tabs"><a class="${section==='photos'?'':'current'}" href="#profile/${user.id}">Posts</a>
      <a class="${section==='photos'?'current':''}" href="#profile/${user.id}/photos">Photos</a></div>`;
      if (section==='photos') { main.innerHTML=intro+photoGrid(posts); return; }
    }
  } else if (view === 'post') {
    intro = heading('Post');
    posts = posts.filter(p=>p.id===Number(arg));
    empty = 'This post is unavailable.';
  } else if (view === 'saved') {
    intro = heading('Bookmarks');
    posts = posts.filter(p=>p.saved);
    empty = 'Use the bookmark icon on a post to save it here.';
  } else {
    const onlyFollowing = view === 'following';
    intro = (onlyFollowing ? '' : storyStrip()) + `<div class="tabs">
      <a href="#home" class="${!onlyFollowing?'current':''}">For you</a>
      <button data-act="feed-following" class="${onlyFollowing?'current':''}">Following</button>
      <button class="refresh" data-act="refresh" aria-label="Refresh feed" title="Refresh feed">${icon('refresh',19)}</button>
    </div>`;
    if (me) intro += `<button class="panel compose" data-act="create">${avatar(me)}<span>What's on your mind?</span>${icon('photo',23)}</button>`;
    if (onlyFollowing) {
      posts = posts.filter(p=>following.has(p.author));
      empty = 'Follow people to see their posts here.';
    }
  }
  main.innerHTML = intro + (posts.map(postCard).join('') || `<div class="panel blank"><p>${empty}</p><a href="#explore">Explore people</a></div>`);
  setupRail(scroll);
  document.title = 'Orbit · ' + (main.querySelector('h1')?.textContent || (view==='following'?'Following':'Home'));
}

async function refresh() {
  const current = ++requestNo;
  const data = await api('feed');
  if (current !== requestNo) return;
  state = data;
  byId = new Map(data.users.map(u=>[u.id,u]));
  me = byId.get(data.me);
  following = new Set(data.follows.filter(f=>f.follower===me?.id).map(f=>f.followed));
  render();
}

// Dialogs for authentication, editing a profile and posting.
function show(title, content, large=false) {
  modal.className = large ? 'large' : '';
  modal.innerHTML = `<div class="between"><h2 id="modal-title">${esc(title)}</h2>
    <button data-act="close" type="button" aria-label="Close">${icon('close')}</button></div>${content}`;
  if (!modal.open) modal.showModal();
  modal.querySelector('input:not([type=file]),textarea')?.focus();
}
function formBox(type, fields, submit) {
  return `<form method="dialog" data-form="${type}">${fields}
    <p class="error" role="alert"></p><button class="primary wide" type="submit">${submit}</button></form>`;
}
function auth(register=false) {
  const name = register ? `<label>Full name<input name="name" minlength="2" maxlength="45" required autocomplete="name" placeholder="Your name"></label>` : '';
  const fields = name + `
    <label>Username<input name="handle" maxlength="24" placeholder="your_username" required autocomplete="username" autocapitalize="none"
      ${register?'pattern="[a-zA-Z0-9_][a-zA-Z0-9_.]{2,23}" title="3–24 letters, numbers, dots or underscores"':''}></label>
    <label>Password<input name="password" type="password" minlength="8" required
      placeholder="At least 8 characters" autocomplete="${register?'new':'current'}-password"></label>`;
  show(register?'Join Orbit':'Sign in to Orbit',
    formBox(register?'register':'login',fields,register?'Create account':'Sign in') +
    `<p class="switch">${register?'Already a member?':'New here?'} <button class="link" data-act="${register?'login':'register'}">${register?'Sign in':'Create account'}</button></p>`);
}
function photoField(label) {
  return `<label class="upload">${label}<input name="photo" type="file" accept="image/png,image/jpeg,image/webp">
    <small>JPG, PNG or WebP · Up to 3 MB</small></label><img id="preview" hidden alt="Selected photo">`;
}
function compose() {
  show('New post', formBox('posts', `
    <label>Post text<textarea name="body" maxlength="1000" rows="5" required placeholder="What's on your mind? Add a #topic"></textarea></label>
    <div class="tag-suggestions"></div>${photoField('Add photo (optional)')}`, 'Publish post'));
  suggestTags();
}
function edit() {
  show('Edit profile', formBox('profile',`
    <label>Display name<input name="name" value="${esc(me.name)}" minlength="2" maxlength="45" required></label>
    <label>Bio<textarea name="bio" rows="3" maxlength="180" placeholder="Tell people about yourself">${esc(me.bio)}</textarea></label>
    ${photoField('Change photo')}
    ${me.hasPhoto?'<label class="inline"><input type="checkbox" name="remove"> Remove current photo</label>':''}`, 'Save changes'));
}
function readFile(file) {
  return new Promise((resolve,reject) => {
    if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 3*1024*1024) {
      return reject(new Error('Select a JPG, PNG or WebP file up to 3 MB.'));
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read this photo.'));
    reader.readAsDataURL(file);
  });
}
modal.addEventListener('change', async event => {
  if (event.target.name !== 'photo') return;
  const file = event.target.files[0], preview = $('#preview'), error = modal.querySelector('.error');
  preview.hidden = true;
  error.textContent = '';
  if (!file) return;
  try {
    const data = await readFile(file);
    const image = new Image();
    image.src = data;
    await image.decode();
    preview.src = data;
    preview.hidden = false;
  } catch {
    event.target.value = '';
    error.textContent = 'Choose a valid JPG, PNG or WebP image up to 3 MB.';
  }
});
function navigate(hash) {
  if (modal.open) modal.close();
  if (location.hash === hash) { render(); window.scrollTo(0,0); }
  else location.hash = hash;
}
modal.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.target;
  const type = form.dataset.form;
  const button = form.querySelector('[type=submit]');
  if (button.disabled) return;
  button.disabled = true;
  try {
    if (type.startsWith('delete/')) {
      await api(type.slice(7),'DELETE');
    } else {
      const data = Object.fromEntries(new FormData(form));
      const file = data.photo;
      delete data.photo;
      if (file?.size) {
        data.photo = await readFile(file);
        const image = new Image();
        image.src = data.photo;
        await image.decode();
      } else if (data.remove) data.photo = null;
      await api(type, type==='profile'?'PATCH':'POST',data);
    }
    modal.close();
    if (type==='posts' || type==='stories' || (type.startsWith('delete/posts') && route()[0]==='post')) navigate('#home');
    await refresh();
    toast(({ login:'Signed in',register:'Account created',profile:'Profile updated',posts:'Post published',stories:'Story shared for 24 hours' })[type] || 'Deleted');
    if (type==='posts' || type==='stories') { window.scrollTo(0,0); $('.rails')?.scrollTo(0,0); }
  } catch(error) {
    if (modal.open) form.querySelector('.error').textContent = error.message;
    else toast(error.message);
  } finally { button.disabled = false; }
});

$('#search').addEventListener('submit', event => {
  event.preventDefault();
  const query = $('#search input').value.trim();
  navigate(query ? searchLink(query) : '#home');
});
$('#search input').addEventListener('search',event => {
  if (!event.target.value && route()[0]==='search') navigate('#home');
});
main.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.target;
  if (!form.dataset.comment) return;
  const button = form.querySelector('button');
  if (button.disabled) return;
  button.disabled = true;
  try {
    await api('posts/'+form.dataset.comment+'/comments','POST',{body:form.elements.body.value});
    await refresh();
    $('#thread-' + form.dataset.comment + ' input')?.focus({preventScroll:true});
  } catch(error) { toast(error.message); }
  finally { button.disabled=false; }
});
function connections(type,id) {
  const fans = type === 'followers';
  const ids = state.follows.filter(f=> (fans?f.followed:f.follower)===id).map(f=>fans?f.follower:f.followed);
  show(fans?'Followers':'Following',`<div class="connections" data-kind="${type}" data-id="${id}">${people(ids.map(n=>byId.get(n)))}</div>`);
}
async function handle(button) {
  const act = button.dataset.act, id = Number(button.dataset.id);
  const post = state?.posts.find(p=>p.id===id);
  if (act==='close') return modal.close();
  if (act==='more') return moreMenu();
  if (act==='theme') return chooseTheme(!document.documentElement.classList.contains('dark'));
  if (act==='tag') return addTag(button.textContent);
  if (act==='next-rail' || act==='prev-rail') {
    const rail = $('.rails');
    return rail.scrollBy({left:rail.clientWidth * (act==='next-rail' ? 0.75 : -0.75),behavior:'smooth'});
  }
  if (act==='watch') {
    queue=storyList();
    const index = queue.findIndex(s=>s.key===button.dataset.key);
    if (index<0) { await refresh(); return toast('Story expired'); }
    return watch(index);
  }
  if (act==='pause') return pauseStory();
  if (act==='before' || act==='after') return watch(slide + (act==='before'?-1:1));
  if (act==='remove-story') {
    clearTimeout(playTimer);
    return show('Delete story?', formBox('delete/stories/'+id,'<p class="quiet">Remove this photo story now?</p>','Delete'));
  }
  if (act==='login' || act==='register') return auth(act==='register');
  if (act==='refresh') { await refresh(); toast('Feed updated'); return; }
  if (act==='zoom') return show('Photo by ' + byId.get(post.author).name,`<div class="full-photo">${photo(post)}</div>`,true);
  if (act==='share') {
    const link = location.origin + location.pathname + '#post/' + id;
    try { await navigator.clipboard.writeText(link); toast('Local link copied'); }
    catch { show('Copy local link',`<input readonly value="${esc(link)}">`); }
    return;
  }
  if (act==='followers' || act==='following') return connections(act,id);
  if (act==='comment') {
    if (openThreads.has(id)) openThreads.delete(id); else openThreads.add(id);
    render();
    const thread = $('#thread-'+id);
    if (thread) {
      thread.scrollIntoView({block:'nearest'});
      thread.querySelector('input')?.focus({preventScroll:true});
    }
    return;
  }
  if (!me) return auth();
  if (act==='new-story') return newStory();
  if (act==='activity') { navigate('#activity'); return refresh(); }
  if (act==='edit') return edit();
  if (act==='mine') return navigate(personLink(me.id));
  if (act==='create') return compose();
  if (act==='saved') return navigate('#saved');
  if (act==='feed-following') return navigate('#following');
  if (act==='logout') {
    await api('logout','POST');
    openThreads.clear();
    navigate('#home');
  } else if (act==='follow') {
    await api('users/'+id+'/follow',following.has(id)?'DELETE':'PUT');
  } else if (act==='like' || act==='save') {
    const enabled = act==='like'?post.liked:post.saved;
    await api('posts/'+id+'/'+act,enabled?'DELETE':'PUT');
    if (act==='save') toast(enabled?'Bookmark removed':'Post bookmarked');
  } else if (act==='remove-post' || act==='remove-comment') {
    const type = act==='remove-post'?'post':'comment';
    return show('Delete '+type+'?',formBox('delete/'+type+'s/'+id,
      '<p class="quiet">This will permanently remove your '+type+'.</p>', 'Delete'));
  } else return;
  await refresh();
  const list = modal.querySelector('.connections');
  if (modal.open && list) connections(list.dataset.kind, Number(list.dataset.id));
}
// A single click opens a photo. A double tap likes it once.
let pendingZoom=null, lastPhoto=null;
document.addEventListener('click',async event => {
  if (event.target.closest('dialog a')) modal.close();
  const button = event.target.closest('[data-act]');
  if (!button || button.disabled) return;
  if (button.dataset.act==='zoom' && event.detail!==0) {
    if (pendingZoom && lastPhoto===button) {
      clearTimeout(pendingZoom); pendingZoom=null;
      const like=button.closest('article').querySelector('[data-act="like"]');
      if (!like.classList.contains('on')) like.click();
      if (me) showHeart(event.clientX,event.clientY);
      return;
    }
    clearTimeout(pendingZoom);
    lastPhoto=button;
    pendingZoom=setTimeout(()=>{ pendingZoom=null; if (button.isConnected && !modal.open) handle(button); },300);
    return;
  }
  button.disabled = true;
  try { await handle(button); }
  catch(error) {
    if (error.status===401) { await refresh(); auth(); }
    else toast(error.message);
  } finally { button.disabled = false; }
});
window.addEventListener('hashchange', () => {
  if (modal.open) modal.close();
  if (state) render();
  window.scrollTo(0,0);
});
window.addEventListener('DOMContentLoaded',()=>refresh().catch(() => {
  main.innerHTML = '<section class="panel blank"><h2>Feed unavailable</h2><p>Start Orbit with node server.js and reload this page.</p><button data-act="refresh" class="link">Try again</button></section>';
}));
