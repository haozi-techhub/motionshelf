'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icons = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.7M3 12h.7M3 19h.7"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  bookmark: '<path d="M6 3.5a1 1 0 0 0-1 1V21l7-4.6 7 4.6V4.5a1 1 0 0 0-1-1Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
  copy: '<rect x="8" y="8" width="12.5" height="13" rx="2.3"/><path d="M15.5 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9.5a1 1 0 0 0 1 1h1"/>',
  play:'<path fill="currentColor" stroke="none" d="M5 4.5a1.8 1.8 0 0 1 2.7-1.6l13 7.5a1.8 1.8 0 0 1 0 3.2l-13 7.5A1.8 1.8 0 0 1 5 19.5Z"/>',
  x: '<path d="m6 6 12 12M6 18 18 6"/>',
  prev: '<path d="m15 5-7 7 7 7"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  up:'<path d="M12 21V3m-7 7 7-7 7 7"/>',
  external: '<path d="M6 18 18 6M7 6h11v11"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  scroll:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
  hover:'<path d="m3 3 7 18 3-8 8-3Z"/>',
  drag:'<path d="M3 12h18M7 8l-4 4 4 4m10-8 4 4-4 4M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>',
  click:'<path d="M4 4l2 2M11 2v3m-9 6h3m10-5 2-2M4 17l2-2m3-6 4 12 2-5 5 5 1-1-5-5 5-2Z"/>',
  loop:'<path d="M12 12C9 7 8 6 6 6c-5 0-5 12 0 12 4 0 8-12 12-12 5 0 5 12 0 12-2 0-3-1-6-6Z"/>',
  spark:'<path d="M9 5c0 5-2 8-7 8 5 0 7 3 7 8 0-5 2-8 7-8-5 0-7-3-7-8ZM18 2v7m-3.5-3.5h7"/>'
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
}
$$('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));
const filters = {全部:'grid', 滚动:'scroll', 悬停:'hover', 拖拽:'drag', 点击与长按:'click', 自动:'loop'};
const byId = new Map(motionItems.map(x => [x.id,x]));
// 首页交错展示不同来源，选定来源时按原片或网站顺序排列。
const featured = [
  'ux-01','dy-01','mob-gallery','leo-01','ux-02','dy-06',
  'mob-iris','dy-10','leo-09','dy-15','mob-arrivals','dy-02',
  'mob-menu','dy-17','leo-08','dy-03','mob-horizontal','dy-18',
  'leo-04','dy-09','mob-letters','dy-07','leo-05','dy-11',
  'mob-intro','dy-14','leo-07','dy-16','mob-hover','dy-20',
  'leo-02','dy-04','mob-social','dy-08','leo-03','dy-19',
  'mob-pointer','dy-12','leo-06','dy-05','mob-logo','dy-13','mob-transition'
];
const sorted = [...new Set([...featured.map(id=>byId.get(id)).filter(Boolean), ...motionItems])];
const cards = $('#cards'), detail = $('#detail'), player = $('#player'), query = $('#query');
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem('motion.' + key)) ?? fallback; } catch { return fallback; }
};
function remember(key, value) {
  try { localStorage.setItem('motion.'+key, JSON.stringify(value)); }
  catch { toast('此浏览器只在本次打开期间保留更改'); }
}
const saved = new Set(read('bookmarks', []).filter(id => byId.has(id)));
let category = '全部', source = '', favorites = false, mode = read('view', 'grid');
let visible = [], activeId, speed = 1, toastTimer, hover, hovered, timer;
function toast(text) {
  clearTimeout(toastTimer);
  const box = $('#toast');
  (document.querySelector('dialog[open]') || document.body).append(box);
  box.textContent = text;
  box.hidden = false;
  toastTimer = setTimeout(() => box.hidden = true, 1900);
}
function showSaved(button, id) {
  const isSaved = saved.has(id);
  button.setAttribute('aria-pressed', String(isSaved));
  button.title = isSaved ? '取消收藏' : '收藏';
  button.setAttribute('aria-label', button.title+' · '+byId.get(id).title);
  button.innerHTML = icon('bookmark');
}
function toggle(id) {
  const add = !saved.has(id);
  if (add) saved.add(id);
  else saved.delete(id);
  remember('bookmarks', [...saved]);
  if (detail.open) showSaved($('#detailSave'), id);
  showSaved($('#' + id + ' .save'),id);
  if (favorites && !detail.open) render();
  else countSaved();
}
function countSaved() { $('#savedCount').textContent = saved.size || ''; }
async function copy(item, button) {
  try {
    await navigator.clipboard.writeText(item.prompt);
  } catch {
    const field = document.createElement('textarea');
    field.style.cssText = 'position:fixed;left:-9999px;top:0';
    (detail.open ? detail : document.body).append(field);
    field.value = item.prompt;
    field.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    field.remove();
    if (!ok) {
      const manual = $('#manual');
      manual.querySelector('textarea').value = item.prompt;
      manual.showModal();
      manual.querySelector('textarea').select();
      return;
    }
  }
  if (button === $('#detailCopy') && activeId !== item.id) return;
  clearTimeout(button.reset);
  button.classList.add('copied');
  button.innerHTML = icon('check')+'已复制';
  button.reset = setTimeout(() => resetCopy(button), 1600);
}
function resetCopy(button) {
  clearTimeout(button.reset);
  button.innerHTML = icon('copy') + '复制提示词';
  button.classList.remove('copied');
}
function stopPreview() {
  clearTimeout(timer);
  if (hover) {
    hover.pause();
    hover.removeAttribute('src');
    hover.load();
    hover.remove();
    hover = null;
  }
  hovered?.classList.remove('playing');
  hovered = null;
}
function preview(button, item) {
  stopPreview();
  if (!matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches || detail.open) return;
  hovered = button;
  timer = setTimeout(() => {
    const v = document.createElement('video');
    hover = v;
    v.muted = v.loop = v.playsInline = true;
    v.src = item.path+'.mp4';
    button.append(v);
    v.play().then(()=>{ if (hover === v) button.classList.add('playing'); }).catch(()=>{if (hover===v) stopPreview();});
  },120);
}
function makeCard(item, i) {
  const article = document.createElement('article');
  article.id = item.id;
  const lead = item.triggers.split(' ')[0];
  article.innerHTML =
    '<button class="visual '+item.source+'" aria-label="播放 '+item.title+'">'+
      '<img src="'+item.path+'.jpg" alt="" loading="'+(i<6?'eager':'lazy')+'">'+
      '<span class="trigger">'+icon('play')+lead+'</span></button>'+
    '<div class="summary"><div class="description"><h2><button>'+item.title+'</button></h2><span class="sub">'+item.en+'</span>'+
    '<div class="line">'+item.src.name+' · '+item.place+' · '+item.scene+'</div></div>'+
    '<div class="actions"><button class="save"></button><button class="copy" aria-label="复制提示词 · '+item.title+'">'+icon('copy')+'复制提示词</button></div></div>';
  const visual = article.querySelector('.visual');
  visual.onpointerenter = event => { if(event.pointerType === 'mouse') preview(visual,item); };
  visual.onpointerleave = () => {if (hovered === visual) stopPreview();};
  visual.onclick = article.querySelector('h2 button').onclick = () => openItem(item.id);
  const bookmark = article.querySelector('.save');
  showSaved(bookmark, item.id);
  bookmark.onclick = () => toggle(item.id);
  article.querySelector('.copy').onclick = e => copy(item,e.currentTarget);
  return article;
}
function normalize(text) { return text.toLowerCase().replace(/[\s·/_.-]/g,''); }
function render() {
  stopPreview();
  const words = query.value.trim().split(/\s+/).map(normalize);
  visible = (source ? motionItems : sorted).filter(item =>
    (!favorites || saved.has(item.id)) && (!source || source === item.source) &&
    (category === '全部' || item.triggers.split(' ').some(t=>category.includes(t))) && words.every(w=>normalize(item.search).includes(w)));
  $('#clear').hidden = !query.value;
  $('.search kbd').hidden = !!query.value;
  $('#title').textContent = favorites ? '我的收藏' : '网页动效库';
  $('#count').textContent = visible.length;
  $('#count').setAttribute('aria-label',visible.length + ' 个案例');
  countSaved();
  $('#all').setAttribute('aria-pressed', !favorites);
  $('#saved').setAttribute('aria-pressed', favorites);
  $('#chooser span').textContent = sources[source]?.name || '全部来源';
  $('#chooser').classList.toggle('filtered',!!source);
  $$('#categories button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.category===category));
  $$('#choices button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.source===source));
  cards.replaceChildren(...visible.map(makeCard));
  $('#export').disabled = !visible.length;
  $('#empty').hidden = !!visible.length;
  if (!visible.length) {
    const first = favorites && !saved.size;
    $('#empty h2').textContent = first?'还没有收藏':'没有匹配的动效';
    $('#empty p').textContent = first?'点击动效旁边的书签，就能把它保存在这个浏览器里。':'换个关键词，或清除当前筛选条件再查找。';
    $('#empty button').textContent = first?'浏览动效库':'清除筛选';
    $('#empty button').onclick = ()=>reset(first?false:favorites);
  }
  $('#footInfo').textContent = visible.length+' 个案例 · '+new Set(visible.map(x=>x.source)).size+' 个来源 · 静音短片';
}
function reset(toFavorites, chosen='') {
  favorites = toFavorites;
  source = chosen;
  query.value = '';
  category = '全部';
  render();
  window.scrollTo(0,0);
}
function setMode(value) {
  mode = value;
  cards.classList.toggle('rows',mode==='list');
  $('#grid').setAttribute('aria-pressed',mode==='grid');
  $('#list').setAttribute('aria-pressed',mode==='list');
}
function chooseSource(open) {
  $('#choices').hidden = !open;
  $('#chooser').setAttribute('aria-expanded', String(open));
}
for (const [name, glyph] of Object.entries(filters)) {
  const button = document.createElement('button');
  button.dataset.category = name;
  button.innerHTML = icon(glyph) + name;
  button.onclick = () => { category = name; render(); };
  $('#categories').append(button);
}
for (const key of ['', ...Object.keys(sources)]) {
  const group = motionItems.filter(x=>!key || x.source===key);
  const src = sources[key];
  const button = document.createElement('button');
  button.innerHTML = (src?.name || '全部来源')+'<span>'+group.length+'</span>';
  button.dataset.source = key;
  button.onclick = () => {source = key; chooseSource(false); render(); $('#chooser').focus();};
  $('#choices').append(button);
  if (!key) continue;
  const row = document.createElement('article');
  row.innerHTML = '<div><strong>'+ src.platform +' · '+ src.name +'</strong><a href="'+src.url+'" target="_blank" rel="noopener noreferrer">'+src.title+icon('external')+'</a><p>'+src.note+'</p></div><button>查看 '+group.length+' 条'+icon('next')+'</button>';
  row.querySelector('button').onclick = () => {$('#sourceDialog').close();reset(false,key);};
  $('#sourceList').append(row);
}
$('#chooser').onclick = ()=>chooseSource($('#choices').hidden);
document.addEventListener('click',e=>{if (!e.target.closest('.dropdown')) chooseSource(false);});
document.addEventListener('focusin',e=>{if (!e.target.closest('.dropdown')) chooseSource(false);});
$('#all').onclick = ()=>reset(false);
$('#saved').onclick = ()=>reset(true);
$('.search').onclick = () => query.focus();
$('#clear').onclick = ()=>{query.value='';render();query.focus();};
query.oninput = render;
$('#sources').onclick = () => $('#sourceDialog').showModal();
$('#top').onclick = () => window.scrollTo(0,0);
$$('.views button').forEach(b=>b.onclick=()=>{setMode(b.id);remember('view',b.id);});
$('#export').onclick = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([asMarkdown(visible)],{type:'text/markdown;charset=utf-8'}));
  link.download = (favorites?'我的收藏':'网页动效')+'-'+visible.length+'条.md';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),15000);
};
function openItem(id) {
  stopPreview();
  const item = byId.get(id);
  if (!item) return;
  activeId = id;
  const pos = visible.indexOf(item);
  $('#position').textContent = (pos+1)+' / '+visible.length;
  $('#prev').disabled = $('#next').disabled = visible.length<=1;
  $('#itemTitle').textContent = item.title;
  $('#english').textContent = item.en;
  $('#ref').innerHTML = '<a href="'+item.src.url+'" target="_blank" rel="noopener noreferrer" title="'+item.src.title+'">'+item.src.name+icon('external')+'</a> · '+(item.source==='mob'?'':'原片 ')+item.place;
  $('#scene').textContent = item.scene+'  ·  '+item.triggers.split(' ').join(' / ');
  $('#observed').textContent = item.observed;
  $('#prompt').textContent = item.prompt;
  showSaved($('#detailSave'),id);
  resetCopy($('#detailCopy'));
  $('.preview').classList.toggle('portrait',item.source==='leo');
  player.pause();
  player.poster = item.path+'.jpg';
  player.src = item.path+'.mp4';
  player.defaultPlaybackRate = player.playbackRate = speed;
  $('#file').href = player.src;
  if (!detail.open) detail.showModal();
  detail.scrollTop = $('.info').scrollTop = 0;
  player.play().catch(()=>{});
}
function step(offset) {
  const index = visible.findIndex(x=>x.id===activeId);
  openItem(visible[(index+offset+visible.length)%visible.length].id);
}
$('#prev').onclick = ()=>step(-1);
$('#next').onclick = ()=>step(1);
$('#detailSave').onclick = ()=>toggle(activeId);
$('#detailCopy').onclick = ()=>copy(byId.get(activeId),$('#detailCopy'));
$('#speeds').onclick = e => {
  if (e.target.dataset.rate) speed = player.playbackRate = Number(e.target.dataset.rate);
};
player.onratechange = () => {
  $$('#speeds button').forEach(b=>b.setAttribute('aria-pressed', Number(b.dataset.rate)===player.playbackRate));
};
detail.onclose = () => {
  player.pause();
  player.removeAttribute('src');
  player.load();
  if (favorites) render();
  const opener = $('#'+activeId+' .visual');
  if (opener) { opener.focus({preventScroll:true}); opener.scrollIntoView({block:'nearest'}); }
};
$$('dialog').forEach(d=>{
  d.querySelector('.close').onclick = ()=>d.close();
  d.onclick = e => {
    if (e.target !== d) return;
    const rect = d.getBoundingClientRect();
    if (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) d.close();
  };
});
document.addEventListener('keydown',e=>{
  if (e.metaKey || e.altKey || e.ctrlKey) return;
  if ($('#manual').open || $('#sourceDialog').open) return;
  if (detail.open) {
    if (e.target===player) return;
    if(e.key==='ArrowLeft') step(-1);
    if(e.key==='ArrowRight') step(1);
    return;
  }
  if (e.key==='Escape') chooseSource(false);
  if (e.key==='/' && document.activeElement!==query) {e.preventDefault(); query.focus();}
});
document.addEventListener('visibilitychange',()=>{if (document.hidden) {stopPreview();player.pause();}});
setMode(mode);
render();
