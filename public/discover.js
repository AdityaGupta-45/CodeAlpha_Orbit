// Shared discovery views. A tag is counted once per post, ignoring letter case.
const hashPattern = /#[\p{L}\p{N}_][\p{L}\p{M}\p{N}_]*/gu;
function tagsOf(body) { return body.match(hashPattern) || []; }
function textLinks(body) {
  return body.split(/(#[\p{L}\p{N}_][\p{L}\p{M}\p{N}_]*)/gu).map((part,i) =>
    i%2 ? `<a class="tag" href="${searchLink(part)}">${esc(part)}</a>` : esc(part)).join('');
}
function trending() {
  const counts = new Map();
  for (const p of state.posts) {
    const seen = new Set();
    for (const name of tagsOf(p.body)) {
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      if (!counts.has(key)) counts.set(key,{ name, count:0 });
      counts.get(key).count++;
    }
  }
  return [...counts.values()].sort((a,b)=>b.count-a.count || a.name.localeCompare(b.name));
}
function tagButton(tag, index) {
  return `<a class="topic-link" href="${searchLink(tag.name)}"><span class="tag-icon color${index%5}">#</span>
    <span><b>${esc(tag.name)}</b><small>${tag.count} ${tag.count===1?'post':'posts'}</small></span>${icon('up',16)}</a>`;
}
function directory(view) {
  const isTags = view==='tags';
  const query = view===directoryView ? directoryQuery : '';
  directoryView = view;
  directoryQuery = query;
  return heading(isTags?'Hashtags':'People') + `
    <div class="filter-search">${icon('search',19)}<input id="filter" type="search" value="${esc(query)}" placeholder="${isTags?'Find a hashtag':'Find a name or username'}" aria-label="Filter ${view}"></div>
    <p class="quiet" id="matches" aria-live="polite"></p><section id="directory-list" class="${isTags?'hashtag-list':'people-list'}"></section>`;
}
let directoryView = '', directoryQuery = '';
function filterDirectory() {
  const isTags = directoryView==='tags';
  const q = directoryQuery.trim().toLowerCase().replace(/^[@#]/,'');
  const list = isTags ? trending().filter(t=>t.name.toLowerCase().includes(q)) :
    state.users.filter(u=>(u.name+' '+u.handle).toLowerCase().includes(q));
  $('#matches').textContent = list.length + (isTags?' hashtags':' profiles');
  $('#directory-list').innerHTML = list.map((entry,i)=> isTags ? tagButton(entry,i) : `
    <article class="panel user-card">
      ${identity(entry)}
      <p>${esc(entry.bio || 'New to Orbit')}</p>
      ${entry.id===me?.id ? '<button class="follow" data-act="mine">My profile</button>' : followButton(entry)}
    </article>`).join('') || '<p>No matches. Try another search.</p>';
}
main.addEventListener('input',event=>{
  if(event.target.id==='filter') { directoryQuery = event.target.value; filterDirectory(); }
});
function photoGrid(posts) {
  const pictures = posts.filter(p=>p.scene || p.hasPhoto);
  return `<div class="photo-grid">${pictures.map(p=>`
    <a href="#post/${p.id}" aria-label="Photo by @${byId.get(p.author).handle}">
      ${photo(p)}<span class="photo-stats">${icon('heart',17)} ${p.likes} ${icon('chat',17)} ${p.comments.length}</span>
    </a>`).join('') || '<p class="quiet">No photos yet.</p>'}</div>`;
}
function explore() {
  const tags = trending().slice(0,14);
  return heading('Explore')+`<div class="tag-strip"><a class="chip" href="#tags">All hashtags</a>${tags.map(t=>
    `<a class="chip" href="${searchLink(t.name)}">${t.name}</a>`).join('')}</div>` + photoGrid(state.posts);
}
function activity() {
  const rows = [];
  function line(author,text,post) {
    const u = byId.get(author);
    const link = post ? '#post/'+post : personLink(author);
    rows.push(`<a href="${link}" class="activity-item">${avatar(u)}<span><b>${esc(u.name)}</b> ${esc(text)}</span>${icon('next',17)}</a>`);
  }
  for (const post of state.posts.filter(p=>p.author===me.id)) {
    for (const c of [...post.comments].reverse()) {
      if (c.author!==me.id) line(c.author,'commented “'+c.body.slice(0,90)+'”',post.id);
    }
  }
  state.reactions.forEach(r=>line(r.author,'liked your post',r.post));
  state.follows.filter(f=>f.followed===me.id).forEach(f=>line(f.follower,'follows you'));
  return heading('Activity') + `<div class="panel activity">${rows.join('')||'<p class="quiet">Likes, comments and new followers will appear here.</p>'}</div>`;
}
function chooseTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  $('#theme').innerHTML = icon(dark?'sun':'moon');
  $('#theme').setAttribute('aria-label',dark?'Light mode':'Dark mode');
  localStorage.setItem('orbit-theme',dark?'dark':'light');
}
chooseTheme(localStorage.getItem('orbit-theme')==='dark');
function moreMenu() {
  show('More',`<div class="more-links">
    <a href="#tags">${icon('hash')} Hashtags</a>
    <button data-act="mine">${icon('person')} My profile</button>
    <button data-act="activity">${icon('bell')} Activity</button>
    <button data-act="saved">${icon('save')} Bookmarks</button>
    <button data-act="new-story">${icon('photo')} Add story</button>
    </div>`);
}

// A post can be shared as a photo story. Uploaded stories expire on the server.
// The small selection of demo highlights is permanent and labelled separately.
let queue = [], slide = 0, playTimer, paused = false;
function storyList() {
  const real = state.stories.filter(s=>s.expires>Date.now()).map(s=>({...s,key:'story'+s.id}));
  const picks = [7,12,13,8,16,20,30,2,26,24,32,9,25,6,4,18,28];
  const sample = picks.map(n=>state.posts.find(p=>p.scene===n)).filter(Boolean)
    .map(p=>({author:p.author,id:p.id,key:'pick'+p.id,scene:p.scene,caption:p.body.split('#')[0].trim()}));
  return real.concat(sample);
}
function storyStrip() {
  const add = me ? avatar(me) : icon('photo',27);
  return `<section class="tray" aria-label="Stories and highlights">
    <div class="rails">
      <button class="bubble" data-act="new-story"><span class="ring add-story">${add}<i>${icon('plus',14)}</i></span>Add story</button>
      ${storyList().map(s=>{
        const u = byId.get(s.author);
        return `<button class="bubble" data-act="watch" data-key="${s.key}">
          <span class="ring ${localStorage.getItem('orbit-seen-'+s.key)?'seen':''}">${avatar(u)}</span>
          <span>${esc(u.id===me?.id?'Your story':u.name.split(' ')[0])}</span></button>`;
      }).join('')}
    </div>
    <button class="scroll-story prev" data-act="prev-rail" aria-label="Previous stories" hidden>${icon('prev',18)}</button>
    <button class="scroll-story next" data-act="next-rail" aria-label="More stories">${icon('next',18)}</button>
  </section>`;
}
function setupRail(scroll) {
  const rail = $('.rails');
  if (!rail) return;
  function visible() {
    $('.scroll-story.prev').hidden = rail.scrollLeft < 2;
    $('.scroll-story.next').hidden = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
  }
  rail.scrollLeft = scroll;
  rail.addEventListener('scroll',visible);
  visible();
}
function newStory() {
  show('Add story', formBox('stories',`
    <p class="quiet">Your photo will be visible on Orbit for 24 hours.</p>
    ${photoField('Story photo')}
    <label>Caption (optional)<input name="caption" maxlength="160" placeholder="Add a caption"></label>`, 'Share story'));
  modal.querySelector('[type=file]').required=true;
}
function watch(index) {
  clearTimeout(playTimer);
  if (index<0 || index>=queue.length) { modal.close(); return; }
  slide = index;
  const s = queue[slide], u = byId.get(s.author);
  if (s.expires && s.expires <= Date.now()) return watch(index+1);
  paused=false;
  localStorage.setItem('orbit-seen-'+s.key,'1');
  document.querySelector('[data-key="'+s.key+'"] .ring')?.classList.add('seen');
  modal.className='viewer';
  modal.innerHTML=`
    <div class="progress"><span></span></div>
    <div class="viewer-top"><a href="${personLink(u.id)}">${avatar(u)}<span id="modal-title">${esc(u.name)}
      <small>${s.scene?'Highlight':time(s.created)}</small></span></a>
      ${s.author===me?.id && !s.scene ? action('remove-story',s.id,'trash','Delete story'):''}
      <button data-act="pause" aria-label="Pause">${icon('pause')}</button>
      <button data-act="close" aria-label="Close">${icon('close')}</button>
    </div>
    <div class="viewer-art">${s.scene ? photo(s) : `<img src="/api/stories/${s.id}/photo" alt="Photo story by @${u.handle}">`}</div>
    <p>${esc(s.caption)}</p>
    <button class="story-side left-side" aria-label="Previous story" data-act="before" ${slide===0?'hidden':''}>${icon('prev')}</button>
    <button class="story-side right-side" aria-label="Next story" data-act="after">${icon('next')}</button>`;
  if (!modal.open) modal.showModal();
  playTimer=setTimeout(()=>watch(slide+1),7000);
}
function pauseStory() {
  const btn=modal.querySelector('[data-act="pause"]');
  paused=!paused;
  clearTimeout(playTimer);
  btn.innerHTML=icon(paused?'play':'pause');
  btn.setAttribute('aria-label',paused?'Play':'Pause');
  const line=modal.querySelector('.progress span');
  line.classList.toggle('paused',paused);
  if (!paused) {
    const animation=line.getAnimations()[0];
    playTimer=setTimeout(()=>watch(slide+1),Math.max(50,7000-(animation?.currentTime||0)));
  }
}
modal.addEventListener('close',()=>clearTimeout(playTimer));
modal.addEventListener('keydown',event=>{
  if(!modal.classList.contains('viewer')) return;
  if(event.key==='ArrowRight') watch(slide+1);
  if(event.key==='ArrowLeft' && slide>0) watch(slide-1);
  if(event.code==='Space') { event.preventDefault();pauseStory(); }
});
function suggestTags() {
  const field = modal.querySelector('[name="body"]');
  const list = modal.querySelector('.tag-suggestions');
  if (!field || !list) return;
  const text = field.value.slice(0,field.selectionStart);
  const part = text.match(/(?:^|\s)(#[\p{L}\p{N}\p{M}_]*)$/u)?.[1] || '';
  const used = tagsOf(field.value).map(t=>t.toLowerCase());
  list.innerHTML=trending().filter(t=>!used.includes(t.name.toLowerCase()) && t.name.toLowerCase().startsWith(part.toLowerCase()))
    .slice(0,6).map(t=>`<button type="button" data-act="tag" class="chip">${t.name}</button>`).join('');
}
function addTag(tag) {
  const field = modal.querySelector('textarea');
  const left = field.value.slice(0,field.selectionStart).replace(/#[\p{L}\p{N}\p{M}_]*$/u,'');
  const right = field.value.slice(field.selectionEnd);
  const start = left + (left && !/\s$/.test(left)?' ':'') + tag + ' ';
  if (start.length+right.length > field.maxLength) return;
  field.value=start+right;
  field.focus();
  field.setSelectionRange(start.length,start.length);
  suggestTags();
}
modal.addEventListener('input', e=>{ if(e.target.name==='body') suggestTags(); });

function showHeart(x,y) {
  const heart = document.createElement('div');
  heart.className='burst';
  heart.innerHTML=icon('heart',70);
  heart.style.left=x+'px';
  heart.style.top=y+'px';
  document.body.append(heart);
  setTimeout(()=>heart.remove(),780);
}
