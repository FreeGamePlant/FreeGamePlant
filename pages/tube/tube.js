/* FGP Tub — UI, reprodução e coleções pessoais. */
'use strict';

const PATHS = {
  youtube: 'tube/json/youtube.json',
  shorts: 'tube/json/short.json',
  tiktok: 'tube/json/tiktok.json',
  community: 'tube/json/ytubeComunity.json',
  series: 'tube/json/series.json'
};
const KEYS = {
  history: 'fgp_tube_history', favorites: 'fgp_tube_favorites',
  watchLater: 'fgp_tube_watch_later', playlists: 'fgp_tube_playlists'
};
const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ytId = url => {
  try { const u = new URL(url); return u.hostname.includes('youtu.be') ? u.pathname.slice(1).split('/')[0] : (u.searchParams.get('v') || u.pathname.match(/\/(?:shorts|embed)\/([^/?]+)/)?.[1] || null); }
  catch { return String(url || '').match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{6,})/)?.[1] || null; }
};
const stableId = item => String(item.id || item.url || `${item.title || 'item'}-${item.type || 'video'}`);
const read = key => { try { const v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { announce('Não foi possível salvar: o armazenamento do navegador está indisponível.'); return false; } };
let data = { videos: [], shorts: [], tiktoks: [], series: [] };
let activeItem = null;
let activeView = 'home';
let selectedPlaylist = null;
let announcement;

function announce(message) {
  if (!announcement) { announcement = document.createElement('div'); announcement.className = 'tube-toast'; announcement.setAttribute('role','status'); announcement.setAttribute('aria-live','polite'); document.body.append(announcement); }
  announcement.textContent = message;
  announcement.classList.add('is-visible');
  clearTimeout(announce.timer); announce.timer = setTimeout(() => announcement.classList.remove('is-visible'), 2600);
}
function records(key) { return read(KEYS[key]); }
function isSaved(key, item) { return records(key).some(x => stableId(x) === stableId(item)); }
function toggleRecord(key, item) {
  const list = records(key), id = stableId(item), at = list.findIndex(x => stableId(x) === id);
  if (at >= 0) list.splice(at, 1); else list.unshift(item);
  save(KEYS[key], list); renderCollection(key); updatePlayerActions();
  announce(at >= 0 ? 'Removido da lista.' : 'Adicionado à lista.');
}
function itemPools() { return [...data.videos.map(x=>({...x,type:'video',platform:'youtube'})), ...data.shorts.map(x=>({...x,type:'short',platform:'youtube'})), ...data.tiktoks.map(x=>({...x,type:'tiktok',platform:'tiktok'}))]; }
function normalizeYT(item, type='video') {
  if (!item || !item.title || !item.url) return null;
  const id = ytId(item.url);
  return {...item, id: item.id || item.url, videoId:id, type, platform:'youtube', thumbnail: item.thumbnail && !/youtu\.?be/.test(item.thumbnail) ? item.thumbnail : (id ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : '')};
}
async function fetchJSON(path, optional=false) {
  const res = await fetch(path, {cache:'no-cache'});
  if (!res.ok) { if (optional && res.status===404) return null; throw new Error(`HTTP ${res.status}: ${path}`); }
  const text = await res.text();
  if (!text.trim()) { if (optional) return null; throw new Error(`JSON vazio: ${path}`); }
  try { return JSON.parse(text); } catch (e) { throw new Error(`JSON inválido em ${path}: ${e.message}`); }
}
async function loadData() {
  try {
    const [yt,sh,tt,series] = await Promise.all([
      fetchJSON(PATHS.youtube), fetchJSON(PATHS.shorts,true), fetchJSON(PATHS.tiktok,true), fetchJSON(PATHS.series,true)
    ]);
    const asList = x => Array.isArray(x) ? x : [];
    const ytList = asList(yt);
    data.videos = ytList.filter(x => x.type !== 'short').map(x=>normalizeYT(x)).filter(Boolean);
    data.shorts = [...ytList.filter(x=>x.type==='short').map(x=>normalizeYT(x,'short')).filter(Boolean), ...asList(sh).map(x=>normalizeYT(x,'short')).filter(Boolean)];
    data.tiktoks = asList(tt).filter(x=>x?.title&&x?.url).map(x=>({...x,id:x.id||x.url,type:'tiktok',platform:'tiktok',tiktokId:String(x.url).match(/\/video\/(\d+)/)?.[1]}));
    data.series = asList(series).map(s=>({...s, items:(Array.isArray(s.items)?s.items:[]).map(id=>itemPools().find(x=>stableId(x)===String(id)||x.videoId===String(id)||x.url===String(id))).filter(Boolean)}));
    renderAll();
  } catch (error) {
    console.error('[FGP Tub] Falha ao carregar os JSONs:', error);
    const state = $('tubeErrorState'); if (state) state.hidden = false;
    announce(error.message);
  }
}
function injectStyles() {
  const style = document.createElement('style');
  style.textContent = `
    .tube-player-actions{display:flex;flex-wrap:wrap;gap:.55rem;padding:.8rem 0}
    .tube-action-btn,.tube-playlist-tools button,.tube-playlist-card button,.tube-series-link{display:inline-flex;align-items:center;gap:.5rem;padding:.65rem .85rem;border:1px solid var(--border);border-radius:999px;background:var(--bg-card);color:var(--text);font:inherit;cursor:pointer}
    .tube-action-btn[aria-pressed=true]{color:var(--primary);border-color:var(--primary)}
    .tube-playlist-picker{padding:1rem;margin:.5rem 0 1rem;border:1px solid var(--border);border-radius:var(--radius-lg);background:var(--bg-soft)}
    .tube-playlist-picker[hidden]{display:none}.tube-playlist-picker h3{margin:0 0 .7rem}.tube-playlist-check{display:flex;align-items:center;gap:.6rem;padding:.45rem 0}
    .tube-playlist-tools{display:flex;gap:.5rem;flex-wrap:wrap;margin:0 0 1rem}.tube-playlist-card{position:relative;padding:1rem;border:1px solid var(--border);border-radius:var(--radius-lg);background:var(--bg-card);cursor:grab}.tube-playlist-card.is-dragging{opacity:.45}.tube-playlist-card h3{margin:0 0 .5rem}.tube-playlist-card .tube-playlist-tools{margin:.75rem 0 0}
    .tube-series{padding:1rem 0;border-bottom:1px solid var(--border)}.tube-series h3{margin:0 0 .7rem}.tube-series-videos{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:.8rem}
    .tube-toast{position:fixed;z-index:2000;left:50%;bottom:1.5rem;transform:translate(-50%,1rem);opacity:0;pointer-events:none;padding:.75rem 1rem;background:#1f2937;color:#fff;border-radius:10px;transition:.2s}.tube-toast.is-visible{opacity:1;transform:translate(-50%,0)}
    .tube-playlist-card .tube-playlist-open{width:100%;display:flex;justify-content:space-between;text-align:left;background:transparent;border:0;color:inherit;font:inherit;cursor:pointer}
    .tube-playlist-card[draggable=true]{touch-action:pan-y}
    @media(max-width:600px){.tube-player-actions{display:grid;grid-template-columns:1fr 1fr}.tube-player-actions button{justify-content:center}}
  `;
  document.head.append(style);
}
function setupSeriesView() {
  const nav = document.querySelector('.side-menu-nav');
  if (nav && !nav.querySelector('[data-tube-view="series"]')) {
    const button=document.createElement('button'); button.type='button'; button.className='side-menu-item'; button.dataset.tubeView='series'; button.innerHTML='<i class="fas fa-film" aria-hidden="true"></i><span>Series</span>';
    const after=nav.querySelector('[data-tube-view="playlists"]'); after?.after(button);
  }
  const main=$('tubeMain');
  if(main&&!$('tubeSeriesView')) { const view=document.createElement('section'); view.id='tubeSeriesView'; view.className='tube-view'; view.hidden=true; view.innerHTML='<header class="tube-view-header"><h2 class="tube-view-title"><i class="fas fa-film"></i><span>Series</span></h2><p class="tube-state-desc">Organização definida pelo sistema do site; a ordem dos vídeos não pode ser alterada aqui.</p></header><div id="tubeSeriesList"></div>'; $('tubePlayerOverlay')?.before(view); }
}
function viewPanel(name) { return name==='series'?$('tubeSeriesView'):$({home:'tubeHomeView',history:'tubeHistoryView',playlists:'tubePlaylistsView','watch-later':'tubeWatchLaterView',favorites:'tubeFavoritesView'}[name]); }
function switchView(name) {
  activeView=name; selectedPlaylist=null;
  document.querySelectorAll('.side-menu-item[data-tube-view]').forEach(x=>{const on=x.dataset.tubeView===name;x.classList.toggle('is-active',on);on?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current');});
  document.querySelectorAll('.tube-view').forEach(x=>{x.hidden=true;x.classList.remove('is-active');});
  const panel=viewPanel(name); if(panel){panel.hidden=false;panel.classList.add('is-active');}
  renderAll(); document.querySelector('#'+(panel?.id||'tubeMain')+' .tube-view-title')?.focus?.({preventScroll:true});
  document.querySelector('#tubeSideMenu')?.classList.remove('is-open'); $('tubeSideOverlay')?.classList.remove('is-open'); $('tubeSideMenu')?.setAttribute('aria-hidden','true'); $('tubeSideMenu')?.setAttribute('inert',''); $('tubeHamburgerBtn')?.setAttribute('aria-expanded','false');
  window.scrollTo({top:0,behavior:'smooth'});
}
function makeCard(item) {
  const image=item.thumbnail?`<img src="${esc(item.thumbnail)}" alt="" loading="lazy">`:'<span class="tube-thumb-placeholder"><i class="fas fa-play"></i></span>';
  const cls=item.type==='short'?'tube-short-card':item.type==='tiktok'?'tube-tiktok-card':'tube-video-card';
  return `<article class="${cls}" data-id="${esc(stableId(item))}" data-type="${esc(item.type)}" tabindex="0" role="button" aria-label="Reproduzir: ${esc(item.title)}"><div class="tube-video-thumb">${image}</div><div class="tube-video-info"><h3 class="tube-video-title">${esc(item.title)}</h3><p class="tube-video-desc">${esc(item.description||'')}</p></div></article>`;
}
function renderCollection(name) {
  const map={history:['historyGrid','historyEmptyState','history'],favorites:['favoritesGrid','favoritesEmptyState','favorites'],'watch-later':['watchLaterGrid','watchLaterEmptyState','watchLater']};
  const entry=map[name]; if(!entry)return;
  const [gridId,emptyId,key]=entry,g=$(gridId),e=$(emptyId),list=records(key);
  if(!g||!e)return; e.hidden=list.length>0; g.innerHTML=list.map(makeCard).join('');
}
function renderPlaylists() {
  const grid=$('playlistsGrid'),empty=$('playlistsEmptyState'); if(!grid||!empty)return;
  const list=records('playlists');
  if(selectedPlaylist){
    const p=list.find(x=>x.id===selectedPlaylist); if(!p){selectedPlaylist=null;return renderPlaylists();}
    empty.hidden=true; grid.innerHTML=`<header class="tube-view-header"><button class="tube-action-btn" data-back-playlists><i class="fas fa-arrow-left"></i> Todas as playlists</button><h3>${esc(p.name)}</h3><p>${p.items.length} vídeo(s)</p></header><div class="tube-playlist-tools"><button data-playlist-rename="${esc(p.id)}">Renomear</button><button data-playlist-duplicate="${esc(p.id)}">Duplicar</button><button data-playlist-delete="${esc(p.id)}">Excluir</button></div><div class="tube-video-grid">${p.items.map(id=>{const item=itemPools().find(x=>stableId(x)===id);return item?makeCard(item):''}).join('')}</div>`; return;
  }
  empty.hidden=list.length>0; grid.innerHTML=list.map(p=>`<article class="tube-playlist-card" draggable="true" data-playlist-card="${esc(p.id)}"><button class="tube-playlist-open" data-open-playlist="${esc(p.id)}"><strong>${esc(p.name)}</strong><span>${p.items.length} vídeo(s)</span></button><div class="tube-playlist-tools"><button data-playlist-rename="${esc(p.id)}">Renomear</button><button data-playlist-duplicate="${esc(p.id)}">Duplicar</button><button data-playlist-delete="${esc(p.id)}">Excluir</button></div></article>`).join('');
}
function renderSeries() {
  const host=$('tubeSeriesList');if(!host)return;
  host.innerHTML=data.series.length?data.series.map(s=>`<section class="tube-series"><h3>${esc(s.name||s.title||'Série')}</h3><div class="tube-series-videos">${s.items.map(makeCard).join('')}</div></section>`).join(''):'<p class="tube-state-desc">As séries aparecerão quando forem definidas no arquivo series.json.</p>';
}
function renderAll() {
  renderCollection('history');renderCollection('favorites');renderCollection('watch-later');renderPlaylists();renderSeries();
}
function addHistory(item) { const list=records('history'),id=stableId(item);save(KEYS.history,[item,...list.filter(x=>stableId(x)!==id)].slice(0,200));renderCollection('history'); }
function buildEmbed(id,type) {
  const params=new URLSearchParams({enablejsapi:'1',origin:window.location.origin,playsinline:'1',rel:'0',autoplay:'1'});
  if(type==='short'){params.set('loop','1');params.set('playlist',id);}
  return `https://www.youtube.com/embed/${encodeURIComponent(id)}?${params}`;
}
function addPlayerActions(item) {
  const meta=$('tubePlayerMeta');if(!meta)return;
  document.querySelector('.tube-player-actions')?.remove();document.querySelector('.tube-playlist-picker')?.remove();
  const actions=document.createElement('div');actions.className='tube-player-actions';actions.innerHTML=`<button class="tube-action-btn" data-action="favorites" aria-pressed="false"><i class="fas fa-star"></i><span>Favorito</span></button><button class="tube-action-btn" data-action="watchLater" aria-pressed="false"><i class="fas fa-clock"></i><span>Assistir depois</span></button><button class="tube-action-btn" data-action="playlists" aria-expanded="false"><i class="fas fa-list-ul"></i><span>Playlists</span></button>`;meta.after(actions);
  const picker=document.createElement('section');picker.className='tube-playlist-picker';picker.hidden=true;picker.setAttribute('aria-label','Adicionar vídeo a playlists');picker.innerHTML='<h3>Adicionar às playlists</h3><div class="tube-playlist-options"></div><button class="tube-action-btn" data-new-playlist>Novo playlist</button>';actions.after(picker);
  actions.querySelector('[data-action="favorites"]').onclick=()=>toggleRecord('favorites',item);
  actions.querySelector('[data-action="watchLater"]').onclick=()=>toggleRecord('watchLater',item);
  actions.querySelector('[data-action="playlists"]').onclick=()=>{picker.hidden=!picker.hidden;actions.querySelector('[data-action="playlists"]').setAttribute('aria-expanded',String(!picker.hidden));renderPicker(item);};
  picker.querySelector('[data-new-playlist]').onclick=()=>{const name=prompt('Nome da nova playlist:');if(name?.trim()){const list=records('playlists');list.push({id:crypto.randomUUID?.()||`pl-${Date.now()}`,name:name.trim(),items:[stableId(item)]});save(KEYS.playlists,list);renderPicker(item);renderAll();announce('Playlist criada e vídeo adicionado.');}};
  updatePlayerActions();renderPicker(item);
}
function updatePlayerActions() {
  if(!activeItem)return;
  for(const [key,btn] of [['favorites',document.querySelector('[data-action="favorites"]')],['watchLater',document.querySelector('[data-action="watchLater"]')]])if(btn){const on=isSaved(key,activeItem);btn.setAttribute('aria-pressed',String(on));btn.querySelector('span').textContent=key==='favorites'?(on?'Favorito':'Favorito'):(on?'Salvo para depois':'Assistir depois');}
}
function renderPicker(item) {
  const host=document.querySelector('.tube-playlist-options');if(!host)return;
  const playlists=records('playlists'),id=stableId(item);
  host.innerHTML=playlists.length?playlists.map(p=>`<label class="tube-playlist-check"><input type="checkbox" data-playlist-toggle="${esc(p.id)}" ${p.items.includes(id)?'checked':''}><span>${esc(p.name)}</span></label>`).join(''):'<p>Nenhuma playlist criada.</p>';
  host.querySelectorAll('[data-playlist-toggle]').forEach(input=>input.onchange=()=>{const list=records('playlists'),p=list.find(x=>x.id===input.dataset.playlistToggle);if(!p)return;p.items=Array.isArray(p.items)?p.items:[];p.items=input.checked?[...new Set([...p.items,id])]:p.items.filter(x=>x!==id);save(KEYS.playlists,list);renderAll();announce(input.checked?'Vídeo adicionado à playlist.':'Vídeo removido da playlist.');});
}
async function openPlayer(item) {
  if(!item||item.type==='community')return;
  activeItem=item; addHistory(item);
  const overlay=$('tubePlayerOverlay'),stage=$('tubePlayerStage'),meta=$('tubePlayerMeta'),title=$('tubePlayerTitle');if(!overlay||!stage||!meta)return;
  title.textContent=item.title||'Reprodução';
  meta.innerHTML=`<strong>${esc(item.platform==='tiktok'?'TikTok':'YouTube')} · ${esc(item.channel||'@freegameplant')}</strong><span>${esc(item.description||'')}</span><a class="tube-player-official-link" target="_blank" rel="noopener noreferrer" href="${esc(item.url)}">Ver original <i class="fas fa-arrow-up-right-from-square"></i></a>`;
  stage.innerHTML='';stage.classList.toggle('is-vertical',item.type==='short'||item.type==='tiktok');
  if(item.platform==='tiktok'&&item.tiktokId){const frame=document.createElement('iframe');frame.src=`https://www.tiktok.com/player/v1/${encodeURIComponent(item.tiktokId)}?autoplay=1`;frame.allow='encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;frame.title=item.title;stage.append(frame);}
  else {const id=item.videoId||ytId(item.url);if(!id){stage.textContent='ID do vídeo inválido.';}else{const frame=document.createElement('iframe');frame.id='fgpYtPlayer';frame.src=buildEmbed(id,item.type);frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';frame.allowFullscreen=true;frame.title=item.title;stage.append(frame);}}
  addPlayerActions(item);overlay.classList.add('is-open');overlay.removeAttribute('inert');overlay.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';$('tubePlayerCloseBtn')?.focus({preventScroll:true});
}
function closePlayer() { const overlay=$('tubePlayerOverlay');overlay?.classList.remove('is-open');overlay?.setAttribute('inert','');overlay?.setAttribute('aria-hidden','true');$('tubePlayerStage')?.replaceChildren();document.querySelector('.tube-player-actions')?.remove();document.querySelector('.tube-playlist-picker')?.remove();document.body.style.overflow='';activeItem=null;$('tubeHamburgerBtn')?.focus({preventScroll:true}); }
function createPlaylist() { const name=prompt('Nome da nova playlist:');if(!name?.trim())return;const list=records('playlists');list.push({id:crypto.randomUUID?.()||`pl-${Date.now()}`,name:name.trim(),items:[]});save(KEYS.playlists,list);renderPlaylists();announce('Playlist criada.'); }
function playlistAction(target) {
  const list=records('playlists'),id=target.dataset.playlistRename||target.dataset.playlistDuplicate||target.dataset.playlistDelete,p=list.find(x=>x.id===id);if(!p)return;
  if(target.hasAttribute('data-playlist-rename')){const name=prompt('Novo nome da playlist:',p.name);if(name?.trim())p.name=name.trim();}
  if(target.hasAttribute('data-playlist-duplicate'))list.splice(list.indexOf(p)+1,0,{...p,id:crypto.randomUUID?.()||`pl-${Date.now()}`,name:`${p.name} (cópia)`,items:[...p.items]});
  if(target.hasAttribute('data-playlist-delete')&&confirm(`Excluir a playlist “${p.name}”?`))list.splice(list.indexOf(p),1);
  save(KEYS.playlists,list);renderPlaylists();
}
function bindEvents() {
  $('tubeHamburgerBtn')?.addEventListener('click',()=>{const menu=$('tubeSideMenu'),open=!menu.classList.contains('is-open');menu.classList.toggle('is-open',open);$('tubeSideOverlay')?.classList.toggle('is-open',open);menu.setAttribute('aria-hidden',String(!open));open?menu.removeAttribute('inert'):menu.setAttribute('inert','');$('tubeHamburgerBtn').setAttribute('aria-expanded',String(open));});
  $('tubeSideOverlay')?.addEventListener('click',()=>switchView(activeView));
  document.addEventListener('click',e=>{
    const nav=e.target.closest('[data-tube-view]');if(nav){switchView(nav.dataset.tubeView);return;}
    const card=e.target.closest('[data-id][data-type]');if(card){const item=itemPools().find(x=>stableId(x)===card.dataset.id)||[...records('history'),...records('favorites'),...records('watchLater')].find(x=>stableId(x)===card.dataset.id);if(item)openPlayer(item);return;}
    if(e.target.closest('[data-new-playlist]'))return;
    if(e.target.closest('[data-back-playlists]')){selectedPlaylist=null;renderPlaylists();return;}
    const open=e.target.closest('[data-open-playlist]');if(open){selectedPlaylist=open.dataset.openPlaylist;renderPlaylists();return;}
    const action=e.target.closest('[data-playlist-rename],[data-playlist-duplicate],[data-playlist-delete]');if(action){playlistAction(action);return;}
  });
  document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-id][data-type]')){e.preventDefault();e.target.click();}if(e.key==='Escape'&&$('tubePlayerOverlay')?.classList.contains('is-open'))closePlayer();});
  $('tubePlayerCloseBtn')?.addEventListener('click',closePlayer);$('tubePlayerOverlay')?.addEventListener('click',e=>{if(e.target===$('tubePlayerOverlay'))closePlayer();});
  $('tubeBackBtn')?.addEventListener('click',()=>window.history.length>1?window.history.back():window.location.assign('../index.html'));
  $('playlistsGrid')?.addEventListener('dragstart',e=>{const card=e.target.closest('[data-playlist-card]');if(card){e.dataTransfer.setData('text/plain',card.dataset.playlistCard);card.classList.add('is-dragging');}});
  $('playlistsGrid')?.addEventListener('dragend',e=>e.target.closest('[data-playlist-card]')?.classList.remove('is-dragging'));
  $('playlistsGrid')?.addEventListener('dragover',e=>{e.preventDefault();const dragging=document.querySelector('.tube-playlist-card.is-dragging'),target=e.target.closest('[data-playlist-card]');if(dragging&&target&&dragging!==target){const r=target.getBoundingClientRect();target.parentNode.insertBefore(dragging,e.clientY<r.top+r.height/2?target:target.nextSibling);}});
  $('playlistsGrid')?.addEventListener('drop',()=>{const ids=[...$('playlistsGrid').querySelectorAll('[data-playlist-card]')].map(x=>x.dataset.playlistCard),list=records('playlists').sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id));save(KEYS.playlists,list);});
  document.querySelector('.tube-view-playlists .tube-view-header')?.insertAdjacentHTML('beforeend','<button type="button" class="tube-action-btn" id="tubeCreatePlaylist"><i class="fas fa-plus"></i> Nova playlist</button>');
  $('tubeCreatePlaylist')?.addEventListener('click',createPlaylist);
  $('tubeSearchForm')?.addEventListener('submit',e=>{e.preventDefault();const q=$('tubeSearchInput')?.value.trim().toLocaleLowerCase('pt-BR')||'';document.querySelectorAll('#tubeHomeView [data-id]').forEach(card=>card.hidden=!card.textContent.toLocaleLowerCase('pt-BR').includes(q));});
}
function init() { injectStyles();setupSeriesView();bindEvents();loadData(); }
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
