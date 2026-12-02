'use strict';

/* FGP Tub — dados, navegação, player e coleções pessoais. */
const JSON_PATHS = {
  youtube: 'tube/json/youtube.json',
  shorts: 'tube/json/short.json',
  tiktok: 'tube/json/tiktok.json',
  community: 'tube/json/ytubeComunity.json'
};
const STORAGE_KEYS = {
  history: 'fgp_tube_history', favorites: 'fgp_tube_favorites',
  watchLater: 'fgp_tube_watch_later', playlists: 'fgp_tube_playlists'
};
const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ytId = url => {
  try {
    const u = new URL(url);
    if (u.hostname === 'youtu.be') return u.pathname.split('/').filter(Boolean)[0] || null;
    return u.searchParams.get('v') || u.pathname.match(/\/(?:shorts|embed)\/([^/?]+)/)?.[1] || null;
  } catch { return String(url || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{6,})/)?.[1] || null; }
};
const stableId = item => String(item.id || item.url || `${item.title || 'item'}-${item.type || 'video'}`);
const read = key => { try { const result=JSON.parse(localStorage.getItem(key)||'[]'); return Array.isArray(result)?result:[]; } catch { return []; } };
let data = { videos: [], shorts: [], tiktoks: [], community: [] };
let activeView = 'home';
let activeItem = null;
let selectedPlaylist = null;
let toast;

function announce(message) {
  if (!toast) { toast=document.createElement('div'); toast.className='tube-toast'; toast.setAttribute('role','status'); toast.setAttribute('aria-live','polite'); document.body.append(toast); }
  toast.textContent=message; toast.classList.add('is-visible'); clearTimeout(announce.timer); announce.timer=setTimeout(()=>toast.classList.remove('is-visible'),2600);
}
function save(key,value) { try { localStorage.setItem(STORAGE_KEYS[key],JSON.stringify(value)); return true; } catch { announce('Não foi possível salvar neste navegador.'); return false; } }
function getItems(key) { return read(STORAGE_KEYS[key]); }
function normalizeList(raw, key) { if(Array.isArray(raw))return raw; if(raw&&Array.isArray(raw[key]))return raw[key]; if(raw&&Array.isArray(raw.items))return raw.items; return []; }
async function fetchJSON(path,optional=false) {
  const response=await fetch(path,{cache:'no-cache'});
  if(!response.ok){if(optional&&response.status===404)return null;throw new Error(`HTTP ${response.status} ao carregar ${path}`);}
  const text=await response.text(); if(!text.trim()){if(optional)return null;throw new Error(`O arquivo ${path} está vazio.`);}
  try{return JSON.parse(text);}catch(error){throw new Error(`JSON inválido em ${path}: ${error.message}`);}
}
function normalizeYouTube(item,type='video') {
  if(!item||!item.title||!item.url)return null;
  const videoId=ytId(item.url);
  const thumbnail=item.thumbnail&&!/youtu\.?be/.test(item.thumbnail)?item.thumbnail:(videoId?`https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`:'');
  return {...item,id:item.id||item.url,videoId,thumbnail,type:item.type==='short'?'short':type,platform:'youtube',description:item.description||'',channel:item.channel||'@freegameplant'};
}
function normalizeTikTok(item) {
  if(!item||!item.title||!item.url)return null;
  return {...item,id:item.id||item.url,type:'tiktok',platform:'tiktok',tiktokId:String(item.url).match(/\/video\/(\d+)/)?.[1],description:item.description||''};
}
function catalog() { return [...data.videos,...data.shorts,...data.tiktoks]; }
function addSeriesNav() {
  const nav=document.querySelector('.side-menu-nav');
  if(nav&&!nav.querySelector('[data-tube-view="series"]')){
    const button=document.createElement('button');button.type='button';button.className='side-menu-item';button.dataset.tubeView='series';button.innerHTML='<i class="fas fa-film" aria-hidden="true"></i><span>Series</span>';
    nav.querySelector('[data-tube-view="playlists"]')?.after(button);
  }
  const main=$('tubeMain');
  if(main&&!$('tubeSeriesView')){
    const view=document.createElement('section');view.id='tubeSeriesView';view.className='tube-view';view.hidden=true;
    view.innerHTML='<header class="tube-view-header"><h2 class="tube-view-title" tabindex="-1"><i class="fas fa-film" aria-hidden="true"></i><span>Series</span></h2><p class="tube-state-desc">As séries e a ordem dos vídeos são definidas no catálogo do site.</p></header><div id="tubeSeriesList"></div>';
    $('tubePlayerOverlay')?.before(view);
  }
}
function injectStyles() {
  const style=document.createElement('style');style.textContent=`
    .tube-player-actions{display:flex;flex-wrap:wrap;gap:.55rem;padding:.8rem 0}.tube-action-btn,.tube-playlist-tools button{display:inline-flex;align-items:center;gap:.5rem;padding:.65rem .85rem;border:1px solid var(--border);border-radius:999px;background:var(--bg-card);color:var(--text);font:inherit;cursor:pointer}.tube-action-btn[aria-pressed=true]{color:var(--primary);border-color:var(--primary)}
    .tube-playlist-picker{padding:1rem;margin:.5rem 0 1rem;border:1px solid var(--border);border-radius:var(--radius-lg);background:var(--bg-soft)}.tube-playlist-picker[hidden]{display:none}.tube-playlist-check{display:flex;align-items:center;gap:.6rem;padding:.45rem 0}
    .tube-playlist-tools{display:flex;gap:.5rem;flex-wrap:wrap;margin:.75rem 0 0}.tube-playlist-card{padding:1rem;border:1px solid var(--border);border-radius:var(--radius-lg);background:var(--bg-card);cursor:grab}.tube-playlist-card.is-dragging{opacity:.45}.tube-playlist-open{width:100%;display:flex;justify-content:space-between;text-align:left;background:transparent;border:0;color:inherit;font:inherit;cursor:pointer}.tube-playlist-card[draggable=true]{touch-action:pan-y}
    .tube-series{padding:1rem 0;border-bottom:1px solid var(--border)}.tube-series h3{margin:0 0 .7rem}.tube-series-videos{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:.8rem}.tube-toast{position:fixed;z-index:2000;left:50%;bottom:1.5rem;transform:translate(-50%,1rem);opacity:0;pointer-events:none;padding:.75rem 1rem;background:#1f2937;color:#fff;border-radius:10px;transition:.2s}.tube-toast.is-visible{opacity:1;transform:translate(-50%,0)}
    @media(max-width:600px){.tube-player-actions{display:grid;grid-template-columns:1fr 1fr}.tube-player-actions button{justify-content:center}}
  `;document.head.append(style);
}
function switchView(name) {
  activeView=name;selectedPlaylist=null;
  document.querySelectorAll('.side-menu-item[data-tube-view]').forEach(button=>{const current=button.dataset.tubeView===name;button.classList.toggle('is-active',current);current?button.setAttribute('aria-current','page'):button.removeAttribute('aria-current');});
  document.querySelectorAll('.tube-view').forEach(view=>{view.hidden=true;view.classList.remove('is-active');});
  const ids={home:'tubeHomeView',history:'tubeHistoryView',playlists:'tubePlaylistsView','watch-later':'tubeWatchLaterView',favorites:'tubeFavoritesView',series:'tubeSeriesView'};
  const panel=$(ids[name]);if(panel){panel.hidden=false;panel.classList.add('is-active');}
  renderAll();document.querySelector(`#${ids[name]} .tube-view-title`)?.focus?.({preventScroll:true});
  $('tubeSideMenu')?.classList.remove('is-open');$('tubeSideOverlay')?.classList.remove('is-open');$('tubeSideMenu')?.setAttribute('aria-hidden','true');$('tubeSideMenu')?.setAttribute('inert','');$('tubeHamburgerBtn')?.setAttribute('aria-expanded','false');
  window.scrollTo({top:0,behavior:'smooth'});
}
function card(item) {
  const image=item.thumbnail?`<img src="${esc(item.thumbnail)}" alt="" loading="lazy" class="tube-thumb-img">`:'<span class="tube-thumb-placeholder" aria-hidden="true"><i class="fas fa-play"></i></span>';
  const cls=item.type==='short'?'tube-short-card':item.type==='tiktok'?'tube-tiktok-card':'tube-video-card';
  const thumbClass=item.type==='short'?'tube-short-thumb':item.type==='tiktok'?'tube-tiktok-thumb':'tube-video-thumb';
  const infoClass=item.type==='short'?'tube-short-info':item.type==='tiktok'?'tube-tiktok-info':'tube-video-info';
  const titleClass=item.type==='short'?'tube-short-title':item.type==='tiktok'?'tube-tiktok-title':'tube-video-title';
  const descClass=item.type==='short'?'tube-short-desc':item.type==='tiktok'?'tube-tiktok-desc':'tube-video-desc';
  return `<article class="${cls}" data-id="${esc(stableId(item))}" data-type="${esc(item.type)}" tabindex="0" role="button" aria-label="Reproduzir: ${esc(item.title)}"><div class="${thumbClass}">${image}</div><div class="${infoClass}"><h3 class="${titleClass}">${esc(item.title)}</h3><p class="${descClass}">${esc(item.description||'')}</p></div></article>`;
}
function renderHome() {
  const groups=[['youtubeGrid','tube-youtube-section',data.videos],['shortsGrid','tube-shorts-section',data.shorts],['tiktokGrid','tube-tiktok-section',data.tiktoks]];
  groups.forEach(([gridId,sectionId,items])=>{const grid=$(gridId),section=$(sectionId);if(grid){grid.innerHTML=items.map(card).join('');}if(section)section.hidden=items.length===0;});
  const communityGrid=$('communityGrid'),communitySection=$('tube-community-section');
  if(communityGrid){communityGrid.innerHTML=data.community.map(post=>`<article class="tube-community-card"><header class="tube-community-header"><strong class="tube-community-author">${esc(post.author||'@freegameplant')}</strong><time class="tube-community-date">${esc(post.publishedLabel||post.publishedAt||'')}</time></header><div class="tube-community-body"><p class="tube-community-text">${esc(post.text||post.description||'')}</p>${post.image?`<img src="${esc(post.image)}" alt="" loading="lazy">`:''}</div><footer class="tube-community-footer"><a href="${esc(post.url)}" target="_blank" rel="noopener noreferrer">Ver publicação original</a></footer></article>`).join('');}
  if(communitySection)communitySection.hidden=data.community.length===0;
}
function renderCollection(view) {
  const config={history:['historyGrid','historyEmptyState','history'],'favorites':['favoritesGrid','favoritesEmptyState','favorites'],'watch-later':['watchLaterGrid','watchLaterEmptyState','watchLater']}[view];if(!config)return;
  const [gridId,emptyId,key]=config,grid=$(gridId),empty=$(emptyId),items=getItems(key);if(!grid||!empty)return;
  grid.innerHTML=items.map(card).join('');empty.hidden=items.length>0;
}
function renderPlaylists() {
  const grid=$('playlistsGrid'),empty=$('playlistsEmptyState');if(!grid||!empty)return;
  const playlists=getItems('playlists');
  if(selectedPlaylist){const playlist=playlists.find(x=>x.id===selectedPlaylist);if(!playlist){selectedPlaylist=null;return renderPlaylists();}
    empty.hidden=true;grid.innerHTML=`<header><button class="tube-action-btn" data-back-playlists><i class="fas fa-arrow-left"></i> Todas as playlists</button><h3>${esc(playlist.name)}</h3><p>${playlist.items.length} vídeo(s)</p></header><div class="tube-playlist-tools"><button data-playlist-rename="${esc(playlist.id)}">Renomear</button><button data-playlist-duplicate="${esc(playlist.id)}">Duplicar</button><button data-playlist-delete="${esc(playlist.id)}">Excluir</button></div><div class="tube-video-grid">${playlist.items.map(id=>{const item=[...catalog(),...getItems('history'),...getItems('favorites'),...getItems('watchLater')].find(x=>stableId(x)===id);return item?card(item):'';}).join('')}</div>`;return;
  }
  empty.hidden=playlists.length>0;grid.innerHTML=playlists.map(p=>`<article class="tube-playlist-card" draggable="true" data-playlist-card="${esc(p.id)}"><button class="tube-playlist-open" data-open-playlist="${esc(p.id)}"><strong>${esc(p.name)}</strong><span>${(p.items||[]).length} vídeo(s)</span></button><div class="tube-playlist-tools"><button data-playlist-rename="${esc(p.id)}">Renomear</button><button data-playlist-duplicate="${esc(p.id)}">Duplicar</button><button data-playlist-delete="${esc(p.id)}">Excluir</button></div></article>`).join('');
}
function renderSeries() {
  const host=$('tubeSeriesList');if(!host)return;
  const groups=new Map();
  [...data.videos,...data.shorts,...data.tiktoks].forEach(item=>{const name=String(item.serie||'').trim();if(!name)return;if(!groups.has(name))groups.set(name,[]);groups.get(name).push(item);});
  host.innerHTML=groups.size?[...groups].map(([name,items])=>`<section class="tube-series"><h3>${esc(name)}</h3><div class="tube-series-videos">${items.map(card).join('')}</div></section>`).join(''):'<p class="tube-state-desc">As séries aparecerão aqui quando os vídeos tiverem o campo "serie" nos JSONs.</p>';
}
function renderAll() { renderHome();renderCollection('history');renderCollection('favorites');renderCollection('watch-later');renderPlaylists();renderSeries(); }
async function loadData() {
  try {
    const [ytRaw,shortRaw,tiktokRaw,communityRaw]=await Promise.all([fetchJSON(JSON_PATHS.youtube),fetchJSON(JSON_PATHS.shorts,true),fetchJSON(JSON_PATHS.tiktok,true),fetchJSON(JSON_PATHS.community,true)]);
    const youtube=normalizeList(ytRaw,'videos');
    data.videos=youtube.filter(x=>x.type!=='short').map(x=>normalizeYouTube(x,'video')).filter(Boolean);
    data.shorts=[...youtube.filter(x=>x.type==='short').map(x=>normalizeYouTube(x,'short')).filter(Boolean),...normalizeList(shortRaw,'shorts').map(x=>normalizeYouTube(x,'short')).filter(Boolean)];
    data.tiktoks=normalizeList(tiktokRaw,'videos').map(normalizeTikTok).filter(Boolean);
    data.community=normalizeList(communityRaw,'posts').filter(x=>x&&x.url&&(x.text||x.image||x.description));
    renderAll();
    const error=$('tubeErrorState');if(error)error.hidden=true;
  } catch(error) {
    console.error('[FGP Tub] Erro ao carregar os catálogos JSON:',error);
    const state=$('tubeErrorState');if(state){state.hidden=false;const desc=state.querySelector('.tube-state-desc');if(desc)desc.textContent=`${error.message} Confira o caminho e a sintaxe do arquivo JSON.`;}
  }
}
function updatePlayerActions() {
  if(!activeItem)return;
  [['favorites','Favorito'],['watchLater','Assistir depois']].forEach(([key,label])=>{const button=document.querySelector(`[data-action="${key}"]`);if(button){const saved=getItems(key).some(x=>stableId(x)===stableId(activeItem));button.setAttribute('aria-pressed',String(saved));button.querySelector('span').textContent=saved?(key==='watchLater'?'Salvo para depois':label):label;}});
}
function renderPlaylistPicker(item) {
  const host=document.querySelector('.tube-playlist-options');if(!host)return;
  const id=stableId(item),playlists=getItems('playlists');host.innerHTML=playlists.length?playlists.map(p=>`<label class="tube-playlist-check"><input type="checkbox" data-playlist-toggle="${esc(p.id)}" ${(p.items||[]).includes(id)?'checked':''}><span>${esc(p.name)}</span></label>`).join(''):'<p>Nenhuma playlist criada.</p>';
  host.querySelectorAll('[data-playlist-toggle]').forEach(input=>input.addEventListener('change',()=>{const list=getItems('playlists'),playlist=list.find(p=>p.id===input.dataset.playlistToggle);if(!playlist)return;playlist.items=Array.isArray(playlist.items)?playlist.items:[];playlist.items=input.checked?[...new Set([...playlist.items,id])]:playlist.items.filter(x=>x!==id);save('playlists',list);renderPlaylists();announce(input.checked?'Adicionado à playlist.':'Removido da playlist.');}));
}
function addPlayerActions(item) {
  const meta=$('tubePlayerMeta');if(!meta)return;document.querySelector('.tube-player-actions')?.remove();document.querySelector('.tube-playlist-picker')?.remove();
  const actions=document.createElement('div');actions.className='tube-player-actions';actions.innerHTML='<button class="tube-action-btn" data-action="favorites" aria-pressed="false"><i class="fas fa-star"></i><span>Favorito</span></button><button class="tube-action-btn" data-action="watchLater" aria-pressed="false"><i class="fas fa-clock"></i><span>Assistir depois</span></button><button class="tube-action-btn" data-action="playlists" aria-expanded="false"><i class="fas fa-list-ul"></i><span>Playlists</span></button>';meta.after(actions);
  const picker=document.createElement('section');picker.className='tube-playlist-picker';picker.hidden=true;picker.setAttribute('aria-label','Adicionar vídeo às playlists');picker.innerHTML='<h3>Adicionar às playlists</h3><div class="tube-playlist-options"></div><button type="button" class="tube-action-btn" data-new-playlist><i class="fas fa-plus"></i> Criar playlist</button>';actions.after(picker);
  actions.querySelector('[data-action="favorites"]').addEventListener('click',()=>toggleSaved('favorites',item));actions.querySelector('[data-action="watchLater"]').addEventListener('click',()=>toggleSaved('watchLater',item));
  actions.querySelector('[data-action="playlists"]').addEventListener('click',event=>{picker.hidden=!picker.hidden;event.currentTarget.setAttribute('aria-expanded',String(!picker.hidden));renderPlaylistPicker(item);});
  picker.querySelector('[data-new-playlist]').addEventListener('click',()=>createPlaylist(item));updatePlayerActions();renderPlaylistPicker(item);
}
function toggleSaved(key,item) {
  const list=getItems(key),id=stableId(item),index=list.findIndex(x=>stableId(x)===id);if(index>=0)list.splice(index,1);else list.unshift(item);save(key,list);renderCollection(key);updatePlayerActions();announce(index>=0?'Removido da lista.':'Adicionado à lista.');
}
function createPlaylist(item=null) {
  const name=prompt('Nome da playlist:');if(!name?.trim())return;
  const list=getItems('playlists');list.push({id:globalThis.crypto?.randomUUID?.()||`playlist-${Date.now()}`,name:name.trim(),items:item?[stableId(item)]:[]});save('playlists',list);renderPlaylists();renderPlaylistPicker(item||activeItem);announce('Playlist criada.');
}
function playlistAction(button) {
  const list=getItems('playlists'),id=button.dataset.playlistRename||button.dataset.playlistDuplicate||button.dataset.playlistDelete,playlist=list.find(x=>x.id===id);if(!playlist)return;
  if(button.hasAttribute('data-playlist-rename')){const name=prompt('Novo nome da playlist:',playlist.name);if(name?.trim())playlist.name=name.trim();}
  else if(button.hasAttribute('data-playlist-duplicate'))list.splice(list.indexOf(playlist)+1,0,{...playlist,id:globalThis.crypto?.randomUUID?.()||`playlist-${Date.now()}`,name:`${playlist.name} (cópia)`,items:[...(playlist.items||[])]});
  else if(confirm(`Excluir a playlist “${playlist.name}”?`)){list.splice(list.indexOf(playlist),1);if(selectedPlaylist===id)selectedPlaylist=null;}
  save('playlists',list);renderPlaylists();
}
function addHistory(item) { const list=getItems('history'),id=stableId(item);save('history',[item,...list.filter(x=>stableId(x)!==id)].slice(0,200));renderCollection('history'); }
function openPlayer(item) {
  if(!item)return;activeItem=item;addHistory(item);
  const overlay=$('tubePlayerOverlay'),stage=$('tubePlayerStage'),meta=$('tubePlayerMeta'),title=$('tubePlayerTitle');if(!overlay||!stage||!meta)return;
  title.textContent=item.title||'Reprodução';meta.innerHTML=`<strong>${esc(item.platform==='tiktok'?'TikTok':'YouTube')} · ${esc(item.channel||'@freegameplant')}</strong><span>${esc(item.description||'')}</span><a class="tube-player-official-link" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">Ver original <i class="fas fa-arrow-up-right-from-square"></i></a>`;
  stage.replaceChildren();stage.classList.toggle('is-vertical',item.type==='short'||item.type==='tiktok');
  const frame=document.createElement('iframe');frame.title=item.title||'Vídeo';frame.allowFullscreen=true;
  if(item.platform==='tiktok'&&item.tiktokId){frame.src=`https://www.tiktok.com/player/v1/${encodeURIComponent(item.tiktokId)}?autoplay=1`;frame.allow='encrypted-media; picture-in-picture; fullscreen';}
  else {const id=item.videoId||ytId(item.url);if(!id){stage.textContent='Não foi possível identificar o vídeo do YouTube.';return;}const params=new URLSearchParams({enablejsapi:'1',origin:window.location.origin,playsinline:'1',rel:'0',autoplay:'1'});if(item.type==='short'){params.set('loop','1');params.set('playlist',id);}frame.src=`https://www.youtube.com/embed/${encodeURIComponent(id)}?${params.toString()}`;frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';}
  stage.append(frame);addPlayerActions(item);overlay.classList.add('is-open');overlay.removeAttribute('inert');overlay.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';$('tubePlayerCloseBtn')?.focus({preventScroll:true});
}
function closePlayer() { const overlay=$('tubePlayerOverlay');overlay?.classList.remove('is-open');overlay?.setAttribute('inert','');overlay?.setAttribute('aria-hidden','true');$('tubePlayerStage')?.replaceChildren();document.querySelector('.tube-player-actions')?.remove();document.querySelector('.tube-playlist-picker')?.remove();document.body.style.overflow='';activeItem=null;$('tubeHamburgerBtn')?.focus({preventScroll:true}); }
function bindEvents() {
  $('tubeHamburgerBtn')?.addEventListener('click',()=>{const menu=$('tubeSideMenu'),open=!menu.classList.contains('is-open');menu.classList.toggle('is-open',open);$('tubeSideOverlay')?.classList.toggle('is-open',open);menu.setAttribute('aria-hidden',String(!open));open?menu.removeAttribute('inert'):menu.setAttribute('inert','');$('tubeHamburgerBtn').setAttribute('aria-expanded',String(open));});
  $('tubeSideOverlay')?.addEventListener('click',()=>{const menu=$('tubeSideMenu');menu.classList.remove('is-open');menu.setAttribute('aria-hidden','true');menu.setAttribute('inert','');$('tubeSideOverlay').classList.remove('is-open');$('tubeHamburgerBtn')?.setAttribute('aria-expanded','false');});
  document.addEventListener('click',event=>{
    const nav=event.target.closest('[data-tube-view]');if(nav){switchView(nav.dataset.tubeView);return;}
    if(event.target.closest('[data-new-playlist]'))return;
    if(event.target.closest('[data-back-playlists]')){selectedPlaylist=null;renderPlaylists();return;}
    const open=event.target.closest('[data-open-playlist]');if(open){selectedPlaylist=open.dataset.openPlaylist;renderPlaylists();return;}
    const action=event.target.closest('[data-playlist-rename],[data-playlist-duplicate],[data-playlist-delete]');if(action){playlistAction(action);return;}
    const target=event.target.closest('[data-id][data-type]');if(target){const item=[...catalog(),...getItems('history'),...getItems('favorites'),...getItems('watchLater')].find(x=>stableId(x)===target.dataset.id);if(item)openPlayer(item);}
  });
  document.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&event.target.matches('[data-id][data-type]')){event.preventDefault();event.target.click();}if(event.key==='Escape'&&$('tubePlayerOverlay')?.classList.contains('is-open'))closePlayer();});
  $('tubePlayerCloseBtn')?.addEventListener('click',closePlayer);$('tubePlayerOverlay')?.addEventListener('click',event=>{if(event.target===$('tubePlayerOverlay'))closePlayer();});
  $('tubeBackBtn')?.addEventListener('click',()=>window.history.length>1?window.history.back():window.location.assign('../index.html'));
  const header=document.querySelector('.tube-view-playlists .tube-view-header');if(header&&!$('tubeCreatePlaylist')){const button=document.createElement('button');button.type='button';button.id='tubeCreatePlaylist';button.className='tube-action-btn';button.innerHTML='<i class="fas fa-plus"></i> Nova playlist';header.append(button);button.addEventListener('click',()=>createPlaylist());}
  $('playlistsGrid')?.addEventListener('dragstart',event=>{const item=event.target.closest('[data-playlist-card]');if(item){item.classList.add('is-dragging');event.dataTransfer.setData('text/plain',item.dataset.playlistCard);}});
  $('playlistsGrid')?.addEventListener('dragend',event=>event.target.closest('[data-playlist-card]')?.classList.remove('is-dragging'));
  $('playlistsGrid')?.addEventListener('dragover',event=>{event.preventDefault();const dragging=document.querySelector('.tube-playlist-card.is-dragging'),target=event.target.closest('[data-playlist-card]');if(!dragging||!target||dragging===target)return;const rect=target.getBoundingClientRect();target.parentNode.insertBefore(dragging,event.clientY<rect.top+rect.height/2?target:target.nextSibling);});
  $('playlistsGrid')?.addEventListener('drop',()=>{const ids=[...$('playlistsGrid').querySelectorAll('[data-playlist-card]')].map(x=>x.dataset.playlistCard),list=getItems('playlists').sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id));save('playlists',list);});
  $('tubeSearchForm')?.addEventListener('submit',event=>{event.preventDefault();const query=$('tubeSearchInput')?.value.trim().toLocaleLowerCase('pt-BR')||'';document.querySelectorAll('#tubeHomeView [data-id]').forEach(item=>{item.hidden=!item.textContent.toLocaleLowerCase('pt-BR').includes(query);});});
  $('tubeClearSearchBtn')?.addEventListener('click',()=>{if($('tubeSearchInput'))$('tubeSearchInput').value='';document.querySelectorAll('#tubeHomeView [data-id]').forEach(item=>item.hidden=false);});
  $('tubeRetryBtn')?.addEventListener('click',loadData);
}
function init() { injectStyles();addSeriesNav();bindEvents();loadData(); }
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
