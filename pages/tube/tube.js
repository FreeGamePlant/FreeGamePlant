/* ============================================================
   FGP TUBE — tube.js (v3 — REPRODUÇÃO INTEGRADA)
   Player in-page para YouTube e TikTok, tela final FGP,
   carregamento dos 4 JSONs (youtube, short, tiktok, community).
   ============================================================ */

'use strict';

/* ============================================================
   1. CONSTANTES
   ============================================================ */

const JSON_PATHS = {
  youtube:   'tube/json/youtube.json',
  short:     'tube/json/short.json',
  tiktok:    'tube/json/tiktok.json',
  community: 'tube/json/ytubeComunity.json'
};

const STORAGE_KEYS = {
  history:    'fgp_tube_history',
  favorites:  'fgp_tube_favorites',
  watchLater: 'fgp_tube_watch_later',
  playlists:  'fgp_tube_playlists'
};

const OFFICIAL_CHANNEL = '@freegameplant';
const COMMUNITY_URL    = 'https://www.youtube.com/@freegameplant/community';
const YT_THUMB_BASE    = 'https://i.ytimg.com/vi';
const YT_EMBED_BASE    = 'https://www.youtube.com/embed';

const USER_COLLECTION_VIEWS = ['history', 'favorites', 'watch-later', 'playlists'];

const VIEW_TO_CONTAINER = {
  home:          'tubeHomeView',
  history:       'tubeHistoryView',
  playlists:     'tubePlaylistsView',
  'watch-later': 'tubeWatchLaterView',
  favorites:     'tubeFavoritesView'
};

/* ============================================================
   2. STATE
   ============================================================ */

const state = {
  data: {
    youtubeVideos:  [],
    youtubeShorts:  [],
    tiktoks:        [],
    communityPosts: []
  },
  user: {
    history:    [],
    favorites:  [],
    watchLater: [],
    playlists:  []
  },
  ui: {
    activeView:  'home',
    searchQuery: '',
    loading:     false,
    error:       null,
    player: {
      open:       false,
      item:       null,
      platform:   null,
      type:       null,
      ytPlayer:   null, // instância YT.Player
      endTimeout: null  // fallback para TikTok
    }
  }
};

/* ============================================================
   3. UTILS
   ============================================================ */

const $  = (id) => document.getElementById(id);
const $$ = (sel, root = document) => root.querySelectorAll(sel);

function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
const escapeAttr = escapeHtml;

function debounce(fn, delay = 250) {
  let timer = null;
  return function debounced(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

function formatDate(iso) {
  if (!iso) return 'Data indisponível';
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return 'Data indisponível';
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  } catch (_) { return 'Data indisponível'; }
}

function formatWhen(item) {
  if (item && item.publishedLabel) return item.publishedLabel;
  return formatDate(item && item.publishedAt);
}

function formatViews(count) {
  if (count == null || isNaN(count)) return null;
  const n = Number(count);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace('.', ',')} mi`;
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1).replace('.', ',')} mil`;
  return String(n);
}

/** Extrai ID do YouTube de youtu.be/ID, youtube.com/watch?v=ID ou /shorts/ID. */
function extractYouTubeId(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) {
      return u.pathname.replace(/^\//, '').split(/[?&#]/)[0] || null;
    }
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/shorts/')) {
        return u.pathname.replace('/shorts/', '').split(/[?&#]/)[0] || null;
      }
      return u.searchParams.get('v');
    }
  } catch (_) { /* fallback regex */ }
  const m = String(url).match(/(?:youtu\.be\/|v=|shorts\/)([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : null;
}

/** Extrai ID do TikTok de tiktok.com/@user/video/ID. */
function extractTikTokId(url) {
  if (!url) return null;
  const m = String(url).match(/\/video\/(\d+)/);
  return m ? m[1] : null;
}

/* ============================================================
   4. STORAGE
   ============================================================ */

function readStorage(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch (_) { return fallback; }
}

function writeStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (_) { return false; }
}

function loadUserData() {
  state.user.history    = readStorage(STORAGE_KEYS.history);
  state.user.favorites  = readStorage(STORAGE_KEYS.favorites);
  state.user.watchLater = readStorage(STORAGE_KEYS.watchLater);
  state.user.playlists  = readStorage(STORAGE_KEYS.playlists);
}

/* ============================================================
   5. NORMALIZADORES
   ============================================================ */

function normalizeYouTubeItem(item) {
  if (!item) return null;
  const videoId = extractYouTubeId(item.url);
  let thumbnail = item.thumbnail;
  const looksLikeVideoUrl =
    !thumbnail ||
    thumbnail === item.url ||
    (/youtu\.?be/.test(thumbnail) && !/i\.ytimg\.com/.test(thumbnail));

  if (looksLikeVideoUrl) {
    thumbnail = videoId ? `${YT_THUMB_BASE}/${videoId}/mqdefault.jpg` : null;
  }

  return {
    ...item,
    videoId,
    thumbnail,
    channel: item.channel || OFFICIAL_CHANNEL,
    description: item.description || '',
    publishedAt: item.publishedAt || null,
    publishedLabel: item.publishedLabel || null,
    views: typeof item.views === 'number' ? item.views : null,
    duration: item.duration || null
  };
}

function normalizeYouTubeData(raw) {
  if (!raw) return { videos: [], shorts: [] };
  if (Array.isArray(raw)) {
    const videos = [];
    for (const item of raw) {
      if (!item || !item.title || !item.url) continue;
      const n = normalizeYouTubeItem(item);
      if (n) videos.push(n);
    }
    return { videos, shorts: [] };
  }
  const videos = (Array.isArray(raw.videos) ? raw.videos : [])
    .filter(v => v && v.title && v.url).map(normalizeYouTubeItem).filter(Boolean);
  const shorts = (Array.isArray(raw.shorts) ? raw.shorts : [])
    .filter(v => v && v.title && v.url).map(normalizeYouTubeItem).filter(Boolean);
  return { videos, shorts };
}

function normalizeShortsData(raw) {
  if (!raw) return [];
  const list = Array.isArray(raw) ? raw : (Array.isArray(raw.shorts) ? raw.shorts : []);
  return list.filter(v => v && v.title && v.url)
    .map(item => ({ ...normalizeYouTubeItem(item), type: 'short' }))
    .filter(Boolean);
}

function normalizeTikTokData(raw) {
  if (!raw) return [];
  const list = Array.isArray(raw) ? raw : (Array.isArray(raw.videos) ? raw.videos : []);
  return list.filter(v => v && v.title && v.url)
    .map(v => ({
      ...v,
      tiktokId: extractTikTokId(v.url),
      channel: v.channel || OFFICIAL_CHANNEL,
      description: v.description || '',
      publishedAt: v.publishedAt || null,
      publishedLabel: v.publishedLabel || null
    }));
}

function normalizeCommunityData(raw) {
  if (!raw) return [];
  const list = Array.isArray(raw) ? raw : (Array.isArray(raw.posts) ? raw.posts : []);
  return list.filter(p => p && (p.text || p.image) && p.url)
    .map(p => ({
      ...p,
      author: p.author || OFFICIAL_CHANNEL,
      publishedAt: p.publishedAt || null,
      publishedLabel: p.publishedLabel || null
    }));
}

/* ============================================================
   6. UI STATE MACHINE (inalterado)
   ============================================================ */

function computeState() {
  if (USER_COLLECTION_VIEWS.includes(state.ui.activeView)) return 'ready';
  if (state.ui.loading) return 'loading';
  if (state.ui.error)   return 'error';

  const total =
    state.data.youtubeVideos.length +
    state.data.youtubeShorts.length +
    state.data.tiktoks.length +
    state.data.communityPosts.length;

  if (total === 0) return 'empty';

  if (state.ui.searchQuery) {
    const f = getFilteredData();
    const ft =
      f.youtubeVideos.length + f.youtubeShorts.length +
      f.tiktoks.length + f.communityPosts.length;
    if (ft === 0) return 'no-results';
  }
  return 'ready';
}

function updateVisibility(uiState) {
  ['tubeLoadingState', 'tubeErrorState', 'tubeEmptyState', 'tubeNoResultsState']
    .forEach(id => { const el = $(id); if (el) el.hidden = true; });

  Object.values(VIEW_TO_CONTAINER).forEach(id => {
    const el = $(id);
    if (el) { el.hidden = true; el.classList.remove('is-active'); }
  });

  switch (uiState) {
    case 'loading':    $('tubeLoadingState').hidden = false; break;
    case 'error':      $('tubeErrorState').hidden   = false; break;
    case 'empty':      $('tubeEmptyState').hidden   = false; break;
    case 'no-results': $('tubeNoResultsState').hidden = false; break;
    case 'ready': {
      const targetId = VIEW_TO_CONTAINER[state.ui.activeView];
      if (targetId) {
        const el = $(targetId);
        if (el) { el.hidden = false; el.classList.add('is-active'); }
      }
      break;
    }
  }
}

/* ============================================================
   7. SIDE MENU (inalterado)
   ============================================================ */

let lastFocusedBeforeMenu = null;

function openSideMenu() {
  const menu = $('tubeSideMenu'), overlay = $('tubeSideOverlay'), btn = $('tubeHamburgerBtn');
  if (!menu || !overlay) return;
  lastFocusedBeforeMenu = document.activeElement;
  menu.classList.add('is-open');
  overlay.classList.add('is-open');
  menu.removeAttribute('inert');
  menu.setAttribute('aria-hidden', 'false');
  overlay.setAttribute('aria-hidden', 'false');
  btn?.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => {
    const first = menu.querySelector('button, a');
    try { first?.focus({ preventScroll: true }); } catch (_) {}
  });
}

function closeSideMenu() {
  const menu = $('tubeSideMenu'), overlay = $('tubeSideOverlay'), btn = $('tubeHamburgerBtn');
  if (!menu || !overlay) return;
  menu.classList.remove('is-open');
  overlay.classList.remove('is-open');
  menu.setAttribute('inert', '');
  menu.setAttribute('aria-hidden', 'true');
  overlay.setAttribute('aria-hidden', 'true');
  btn?.setAttribute('aria-expanded', 'false');
  if (lastFocusedBeforeMenu?.focus) {
    try { lastFocusedBeforeMenu.focus({ preventScroll: true }); } catch (_) {}
  }
  lastFocusedBeforeMenu = null;
}

function toggleSideMenu() {
  const menu = $('tubeSideMenu');
  if (!menu) return;
  menu.classList.contains('is-open') ? closeSideMenu() : openSideMenu();
}

function setupMenu() {
  $('tubeHamburgerBtn')?.addEventListener('click', toggleSideMenu);
  $('tubeSideOverlay')?.addEventListener('click', closeSideMenu);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('tubeSideMenu')?.classList.contains('is-open')) {
      closeSideMenu();
    }
  });
}

/* ============================================================
   8. VIEW SWITCHING (inalterado)
   ============================================================ */

function updateSideMenuActive(viewName) {
  $$('.side-menu-item[data-tube-view]').forEach(item => {
    const isActive = item.dataset.tubeView === viewName;
    item.classList.toggle('is-active', isActive);
    isActive ? item.setAttribute('aria-current', 'page')
             : item.removeAttribute('aria-current');
  });
}

function focusViewHeader(viewName) {
  const viewId = VIEW_TO_CONTAINER[viewName];
  if (!viewId) return;
  const header = document.querySelector(`#${viewId} .tube-view-title`);
  if (!header) return;
  header.setAttribute('tabindex', '-1');
  try { header.focus({ preventScroll: true }); } catch (_) {}
  header.addEventListener('blur', () => header.removeAttribute('tabindex'), { once: true });
}

function switchView(viewName) {
  if (!VIEW_TO_CONTAINER[viewName]) return;
  state.ui.activeView = viewName;
  if (USER_COLLECTION_VIEWS.includes(viewName) && state.ui.searchQuery) {
    state.ui.searchQuery = '';
    const input = $('tubeSearchInput');
    if (input) input.value = '';
  }
  updateSideMenuActive(viewName);
  renderAll();
  closeSideMenu();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  focusViewHeader(viewName);
}

function setupViewSwitching() {
  $$('.side-menu-item[data-tube-view]').forEach(item => {
    item.addEventListener('click', () => {
      const view = item.dataset.tubeView;
      if (view) switchView(view);
    });
  });
  $('tubeBackBtn')?.addEventListener('click', () => {
    if (window.history.length > 1) window.history.back();
    else window.location.href = '../index.html';
  });
}

/* ============================================================
   9. SEARCH (inalterado)
   ============================================================ */

function normalizeQuery(str) { return String(str || '').toLowerCase().trim(); }

function matchesQuery(item, query) {
  if (!query) return true;
  const q = normalizeQuery(query);
  const haystack = [item.title, item.description, item.text, item.channel, item.author]
    .filter(Boolean).join(' ').toLowerCase();
  return haystack.includes(q);
}

function getFilteredData() {
  const q = state.ui.searchQuery;
  if (!q) return state.data;
  return {
    youtubeVideos:  state.data.youtubeVideos.filter(v => matchesQuery(v, q)),
    youtubeShorts:  state.data.youtubeShorts.filter(v => matchesQuery(v, q)),
    tiktoks:        state.data.tiktoks.filter(v => matchesQuery(v, q)),
    communityPosts: state.data.communityPosts.filter(v => matchesQuery(v, q))
  };
}

function performSearch(query) {
  state.ui.searchQuery = String(query || '').trim();
  if (state.ui.searchQuery && state.ui.activeView !== 'home') {
    state.ui.activeView = 'home';
    updateSideMenuActive('home');
  }
  renderAll();
}

function setupSearch() {
  const form = $('tubeSearchForm'), input = $('tubeSearchInput');
  if (!form || !input) return;
  const debounced = debounce(() => performSearch(input.value), 220);
  input.addEventListener('input', debounced);
  input.addEventListener('search', () => performSearch(input.value));
  form.addEventListener('submit', (e) => { e.preventDefault(); performSearch(input.value); });
  $('tubeClearSearchBtn')?.addEventListener('click', () => {
    input.value = ''; performSearch('');
    try { input.focus({ preventScroll: true }); } catch (_) {}
  });
}

/* ============================================================
   10. VOICE SEARCH (inalterado)
   ============================================================ */

function setupVoiceSearch() {
  const btn = $('tubeVoiceSearchBtn'), input = $('tubeSearchInput');
  if (!btn || !input) return;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    btn.disabled = true;
    btn.title = 'Pesquisa por voz não suportada neste navegador';
    btn.setAttribute('aria-disabled', 'true');
    return;
  }
  const rec = new SR();
  rec.lang = 'pt-BR';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  let listening = false;
  const stop = () => {
    listening = false;
    btn.classList.remove('is-listening');
    btn.setAttribute('aria-pressed', 'false');
  };
  btn.addEventListener('click', () => {
    if (listening) { try { rec.stop(); } catch (_) {} return; }
    listening = true;
    btn.classList.add('is-listening');
    btn.setAttribute('aria-pressed', 'true');
    try { rec.start(); } catch (_) { stop(); }
  });
  rec.addEventListener('result', (e) => {
    const t = e.results?.[0]?.[0]?.transcript || '';
    if (t) { input.value = t; performSearch(t); }
  });
  rec.addEventListener('error', stop);
  rec.addEventListener('end', stop);
}

/* ============================================================
   11. DATA LOADING — 4 JSONs
   ============================================================ */

async function fetchJSON(path, { optional = false } = {}) {
  const res = await fetch(path, { cache: 'no-cache' });
  if (!res.ok) {
    if (optional && res.status === 404) return null;
    throw new Error(`HTTP ${res.status} em ${path}`);
  }
  return res.json();
}

async function loadData() {
  state.ui.loading = true;
  state.ui.error   = null;
  renderAll();

  try {
    const [ytR, shR, ttR, cmR] = await Promise.allSettled([
      fetchJSON(JSON_PATHS.youtube),
      fetchJSON(JSON_PATHS.short,     { optional: true }),
      fetchJSON(JSON_PATHS.tiktok,    { optional: true }),
      fetchJSON(JSON_PATHS.community, { optional: true })
    ]);

    if (ytR.status === 'rejected') throw ytR.reason;

    const yt = normalizeYouTubeData(ytR.value);
    const sh = normalizeShortsData(shR.status === 'fulfilled' ? shR.value : null);
    const tt = normalizeTikTokData(ttR.status === 'fulfilled' ? ttR.value : null);
    const cm = normalizeCommunityData(cmR.status === 'fulfilled' ? cmR.value : null);

    state.data.youtubeVideos  = yt.videos;
    state.data.youtubeShorts  = [...yt.shorts, ...sh]; // une shorts do youtube.json + short.json
    state.data.tiktoks        = tt;
    state.data.communityPosts = cm;

    if (shR.status === 'rejected') console.info('[FGP][tube] short.json ausente (opcional).');
    if (ttR.status === 'rejected') console.info('[FGP][tube] tiktok.json ausente (opcional).');
    if (cmR.status === 'rejected') console.info('[FGP][tube] ytubeComunity.json ausente (opcional).');

    state.ui.loading = false;
    renderAll();
  } catch (err) {
    console.error('[FGP][tube] Erro ao carregar dados:', err);
    state.ui.loading = false;
    state.ui.error   = err;
    renderAll();
  }
}

function setupRetry() {
  $('tubeRetryBtn')?.addEventListener('click', () => loadData());
}

/* ============================================================
   12. CARD RENDERING
   ------------------------------------------------------------
   MUDANÇA CRÍTICA: os cartões NÃO são mais <a target="_blank">.
   O clique abre o player in-page. Os links externos ficam
   apenas na meta do player, como "Ver no YouTube/TikTok" opcional.
   ============================================================ */

function thumbHtml(item, opts = {}) {
  const { vertical = false, icon = 'fas fa-play' } = opts;
  if (item.thumbnail) {
    return `<img src="${escapeAttr(item.thumbnail)}" alt="" loading="lazy" class="tube-thumb-img" />`;
  }
  const extra = vertical ? ' tube-thumb-vertical' : '';
  return `<span class="tube-thumb-placeholder${extra}" aria-hidden="true"><i class="${icon}"></i></span>`;
}

function renderYoutubeCard(video) {
  const durationBadge = video.duration
    ? `<span class="tube-badge tube-badge-duration" aria-hidden="true">${escapeHtml(video.duration)}</span>` : '';
  const viewsLabel = formatViews(video.views);
  const viewsText  = viewsLabel ? `${viewsLabel} visualizações` : 'Visualizações indisponíveis';

  return `
    <article class="tube-video-card" data-id="${escapeAttr(video.id || '')}"
             data-type="video" data-platform="youtube" tabindex="0"
             role="button"
             aria-label="Reproduzir: ${escapeAttr(video.title)}">
      <div class="tube-video-thumb">
        ${thumbHtml(video)}
        ${durationBadge}
      </div>
      <div class="tube-video-info">
        <h3 class="tube-video-title">${escapeHtml(video.title)}</h3>
        <p class="tube-video-desc">${escapeHtml(video.description || '')}</p>
        <div class="tube-video-meta">
          <span class="tube-channel">
            <i class="fab fa-youtube" aria-hidden="true"></i>
            <span>${escapeHtml(video.channel || OFFICIAL_CHANNEL)}</span>
          </span>
          <span class="tube-date">${escapeHtml(formatWhen(video))}</span>
          <span class="tube-views">${escapeHtml(viewsText)}</span>
        </div>
      </div>
    </article>
  `;
}

function renderShortCard(short) {
  return `
    <article class="tube-short-card" data-id="${escapeAttr(short.id || '')}"
             data-type="short" data-platform="youtube" tabindex="0"
             role="button"
             aria-label="Reproduzir Short: ${escapeAttr(short.title)}">
      <div class="tube-short-thumb">
        ${thumbHtml(short, { vertical: true })}
        <span class="tube-badge tube-badge-short" aria-hidden="true">Short</span>
      </div>
      <div class="tube-short-info">
        <h3 class="tube-short-title">${escapeHtml(short.title)}</h3>
        <p class="tube-short-desc">${escapeHtml(short.description || '')}</p>
      </div>
    </article>
  `;
}

function renderTiktokCard(tiktok) {
  return `
    <article class="tube-tiktok-card" data-id="${escapeAttr(tiktok.id || '')}"
             data-type="tiktok" data-platform="tiktok" tabindex="0"
             role="button"
             aria-label="Reproduzir TikTok: ${escapeAttr(tiktok.title)}">
      <div class="tube-tiktok-thumb">
        ${thumbHtml(tiktok, { vertical: true, icon: 'fab fa-tiktok' })}
        <span class="tube-badge tube-badge-tiktok" aria-hidden="true">TikTok</span>
      </div>
      <div class="tube-tiktok-info">
        <h3 class="tube-tiktok-title">${escapeHtml(tiktok.title)}</h3>
        <p class="tube-tiktok-desc">${escapeHtml(tiktok.description || '')}</p>
        <span class="tube-tiktok-channel">
          <i class="fab fa-tiktok" aria-hidden="true"></i>
          <span>${escapeHtml(tiktok.channel || OFFICIAL_CHANNEL)}</span>
        </span>
      </div>
    </article>
  `;
}

function renderCommunityCard(post) {
  const imageHtml = post.image
    ? `<img src="${escapeAttr(post.image)}" alt="" loading="lazy" class="tube-thumb-img" />`
    : `<span>Sem imagem</span>`;
  const datetimeAttr = post.publishedAt ? `datetime="${escapeAttr(post.publishedAt)}"` : '';

  return `
    <article class="tube-community-card" data-id="${escapeAttr(post.id || '')}"
             data-type="community" tabindex="0" role="button"
             aria-label="Ver publicação da Comunidade FGP">
      <header class="tube-community-header">
        <span class="tube-community-avatar" aria-hidden="true">
          <img src="../assets/img/lOGOFGP.png" alt="" onerror="this.style.display='none'" />
        </span>
        <div class="tube-community-meta">
          <strong class="tube-community-author">${escapeHtml(post.author || OFFICIAL_CHANNEL)}</strong>
          <time class="tube-community-date" ${datetimeAttr}>${escapeHtml(formatWhen(post))}</time>
        </div>
      </header>
      <div class="tube-community-body">
        <p class="tube-community-text">${escapeHtml(post.text || '')}</p>
        <div class="tube-community-image" role="img" aria-label="Publicação da Comunidade">
          ${imageHtml}
        </div>
      </div>
      <footer class="tube-community-footer">
        <a href="${escapeAttr(post.url || COMMUNITY_URL)}"
           target="_blank" rel="noopener noreferrer"
           aria-label="Ver publicação original no YouTube (abre em nova aba)">
          <span>Ver original</span>
          <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i>
        </a>
      </footer>
    </article>
  `;
}

/* ============================================================
   13. SECTION RENDERING (inalterado)
   ============================================================ */

function renderYoutubeSection(items) {
  const s = $('tube-youtube-section'), g = $('youtubeGrid');
  if (!s || !g) return;
  s.hidden = items.length === 0;
  if (items.length) g.innerHTML = items.map(renderYoutubeCard).join('');
}
function renderShortsSection(items) {
  const s = $('tube-shorts-section'), g = $('shortsGrid');
  if (!s || !g) return;
  s.hidden = items.length === 0;
  if (items.length) g.innerHTML = items.map(renderShortCard).join('');
}
function renderTiktokSection(items) {
  const s = $('tube-tiktok-section'), g = $('tiktokGrid');
  if (!s || !g) return;
  s.hidden = items.length === 0;
  if (items.length) g.innerHTML = items.map(renderTiktokCard).join('');
}
function renderCommunitySection(items) {
  const s = $('tube-community-section'), g = $('communityGrid');
  if (!s || !g) return;
  s.hidden = items.length === 0;
  if (items.length) g.innerHTML = items.map(renderCommunityCard).join('');
}

function renderHomeView() {
  const f = getFilteredData();
  renderYoutubeSection(f.youtubeVideos);
  renderShortsSection(f.youtubeShorts);
  renderTiktokSection(f.tiktoks);
  renderCommunitySection(f.communityPosts);
}

/* ============================================================
   14. USER COLLECTIONS (inalterado)
   ============================================================ */

function renderCollectionGrid(gridId, emptyId, items) {
  const g = $(gridId), e = $(emptyId);
  if (!g || !e) return;
  if (items.length === 0) { g.innerHTML = ''; e.hidden = false; return; }
  e.hidden = true;
  g.innerHTML = items.map(item => {
    if (item.type === 'short')     return renderShortCard(item);
    if (item.type === 'tiktok')    return renderTiktokCard(item);
    if (item.type === 'community') return renderCommunityCard(item);
    return renderYoutubeCard(item);
  }).join('');
}
function renderHistory()     { renderCollectionGrid('historyGrid', 'historyEmptyState', state.user.history); }
function renderFavorites()   { renderCollectionGrid('favoritesGrid', 'favoritesEmptyState', state.user.favorites); }
function renderWatchLater()  { renderCollectionGrid('watchLaterGrid', 'watchLaterEmptyState', state.user.watchLater); }

function renderPlaylists() {
  const g = $('playlistsGrid'), e = $('playlistsEmptyState');
  if (!g || !e) return;
  if (state.user.playlists.length === 0) { g.innerHTML = ''; e.hidden = false; return; }
  e.hidden = true;
  g.innerHTML = state.user.playlists.map(p => `
    <article class="tube-playlist-card" data-id="${escapeAttr(p.id || '')}">
      <h3 class="tube-playlist-title">${escapeHtml(p.name || 'Playlist')}</h3>
      <p class="tube-playlist-count">${(p.items || []).length} item(ns)</p>
    </article>
  `).join('');
}

/* ============================================================
   15. PLAYER — ABERTURA E FECHAMENTO
   ============================================================ */

let ytApiPromise = null;

/** Carrega a IFrame API do YouTube uma única vez. */
function loadYouTubeAPI() {
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prev === 'function') prev();
      resolve();
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.onerror = () => reject(new Error('Falha ao carregar YouTube IFrame API'));
    document.head.appendChild(tag);
  });
  return ytApiPromise;
}

/** Monta a URL de embed do YouTube com parâmetros oficiais. */
function buildYouTubeEmbedUrl(videoId, { isShort = false } = {}) {
  const params = new URLSearchParams({
    enablejsapi: '1',
    rel: '0',                // restringe recomendações ao mesmo canal
    modestbranding: '1',     // reduz logo (deprecated em alguns players, mas inofensivo)
    iv_load_policy: '3',     // sem anotações
    playsinline: '1',        // iOS inline
    autoplay: '1'
  });
  // Para loop de Shorts, o parâmetro playlist é obrigatório
  if (isShort) {
    params.set('loop', '1');
    params.set('playlist', videoId);
  }
  return `${YT_EMBED_BASE}/${videoId}?${params.toString()}`;
}

/** Monta a URL de embed oficial do TikTok. */
function buildTikTokEmbedUrl(postId) {
  const params = new URLSearchParams({
    rel: '0',          // 0 = apenas vídeos do mesmo autor como relacionados
    autoplay: '1',
    controls: '1'
  });
  return `https://www.tiktok.com/player/v1/${postId}?${params.toString()}`;
}

function openPlayer(item, { platform, type }) {
  const overlay = $('tubePlayerOverlay');
  const stage   = $('tubePlayerStage');
  const meta    = $('tubePlayerMeta');
  const title   = $('tubePlayerTitle');
  const end     = $('tubePlayerEndscreen');
  if (!overlay || !stage || !meta || !title || !end) return;

  // Reset
  cleanupPlayer();
  end.hidden = true;
  stage.classList.toggle('is-vertical', type === 'short' || type === 'tiktok');
  stage.innerHTML = '';

  state.ui.player = { open: true, item, platform, type, ytPlayer: null, endTimeout: null };

  // Título do modal
  title.textContent = item.title || 'Reprodução';

  // Meta info
  const platformLabel = platform === 'youtube' ? 'YouTube' : 'TikTok';
  const officialUrl   = item.url;
  meta.innerHTML = `
    <strong>${escapeHtml(platformLabel)} · ${escapeHtml(item.channel || OFFICIAL_CHANNEL)}</strong>
    <span>${escapeHtml(item.description || '')}</span>
    <a href="${escapeAttr(officialUrl)}" target="_blank" rel="noopener noreferrer"
       class="tube-player-official-link">
      Ver original no ${escapeHtml(platformLabel)}
      <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i>
    </a>
  `;

  if (platform === 'youtube') {
    const videoId = item.videoId || extractYouTubeId(item.url);
    if (!videoId) { showPlayerError('ID do vídeo não encontrado.'); return; }

    loadYouTubeAPI().then(() => {
      const iframe = document.createElement('iframe');
      iframe.id = 'fgpYtPlayer';
      iframe.src = buildYouTubeEmbedUrl(videoId, { isShort: type === 'short' });
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      iframe.title = item.title;
      stage.appendChild(iframe);

      // Instancia YT.Player sobre o iframe existente
      state.ui.player.ytPlayer = new window.YT.Player('fgpYtPlayer', {
        events: {
          onStateChange: (e) => {
            if (e.data === window.YT.PlayerState.ENDED) {
              showEndscreen();
            }
          },
          onError: () => showPlayerError('Não foi possível reproduzir este vídeo.')
        }
      });
    }).catch(() => showPlayerError('Falha ao carregar o player do YouTube.'));
  } else if (platform === 'tiktok') {
    const postId = item.tiktokId || extractTikTokId(item.url);
    if (!postId) { showPlayerError('ID do TikTok não encontrado.'); return; }

    const iframe = document.createElement('iframe');
    iframe.src = buildTikTokEmbedUrl(postId);
    iframe.allow = 'encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.title = item.title;
    stage.appendChild(iframe);

    // TikTok não expõe evento de "ended" via API pública;
    // usamos timeout como fallback (duração + 3s), quando disponível.
    if (item.duration) {
      const [m, s] = item.duration.split(':').map(Number);
      const total = (m * 60 + (s || 0) + 3) * 1000;
      state.ui.player.endTimeout = setTimeout(showEndscreen, total);
    }
  }

  overlay.classList.add('is-open');
  overlay.removeAttribute('inert');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  $('tubePlayerCloseBtn')?.focus({ preventScroll: true });
}

function showPlayerError(msg) {
  const stage = $('tubePlayerStage');
  if (stage) {
    stage.innerHTML = `
      <div class="tube-state tube-state-error" style="position:absolute;inset:0;">
        <i class="fas fa-circle-exclamation tube-state-icon"></i>
        <h2 class="tube-state-title">Erro na reprodução</h2>
        <p class="tube-state-desc">${escapeHtml(msg)}</p>
      </div>`;
  }
}

function cleanupPlayer() {
  const p = state.ui.player;
  if (p.endTimeout) { clearTimeout(p.endTimeout); p.endTimeout = null; }
  if (p.ytPlayer && typeof p.ytPlayer.destroy === 'function') {
    try { p.ytPlayer.destroy(); } catch (_) {}
  }
  p.ytPlayer = null;
}

function closePlayer() {
  const overlay = $('tubePlayerOverlay');
  const stage   = $('tubePlayerStage');
  if (!overlay) return;

  cleanupPlayer();
  overlay.classList.remove('is-open');
  overlay.setAttribute('inert', '');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (stage) stage.innerHTML = '';

  state.ui.player = { open: false, item: null, platform: null, type: null, ytPlayer: null, endTimeout: null };

  $('tubeHamburgerBtn')?.focus({ preventScroll: true });
}

/* ============================================================
   16. TELA FINAL — RECOMENDAÇÕES FGP
   ============================================================ */

function getRecommendationsFor(current) {
  const all = [
    ...state.data.youtubeVideos.map(v => ({ ...v, type: 'video', platform: 'youtube' })),
    ...state.data.youtubeShorts.map(v => ({ ...v, type: 'short', platform: 'youtube' })),
    ...state.data.tiktoks.map(v => ({ ...v, type: 'tiktok', platform: 'tiktok' }))
  ];

  // Exclui o vídeo atual
  const filtered = all.filter(x => x.id !== current.id && x.url !== current.url);

  // Prioriza mesma plataforma, depois outros vídeos da FGP
  const samePlatform = filtered.filter(x => x.platform === current.platform);
  const others       = filtered.filter(x => x.platform !== current.platform);

  // Embaralha levemente para não ser sempre a mesma ordem
  const shuffle = (arr) => arr.sort(() => Math.random() - 0.5);

  return [...shuffle(samePlatform), ...shuffle(others)].slice(0, 8);
}

function showEndscreen() {
  const end = $('tubePlayerEndscreen');
  const rec = $('tubePlayerRecommendations');
  if (!end || !rec) return;

  const current = state.ui.player.item;
  if (!current) return;

  const recommendations = getRecommendationsFor(current);

  if (recommendations.length === 0) {
    rec.innerHTML = `<p class="journey-hint">Não há outras recomendações da FGP no momento.</p>`;
  } else {
    rec.innerHTML = recommendations.map(item => `
      <button type="button" class="tube-player-recommendation"
              data-rec-id="${escapeAttr(item.id || '')}"
              aria-label="Reproduzir ${escapeAttr(item.title)}">
        <span class="tube-player-recommendation-thumb">
          ${item.thumbnail
            ? `<img src="${escapeAttr(item.thumbnail)}" alt="" loading="lazy" />`
            : `<span class="tube-thumb-placeholder" aria-hidden="true"><i class="fas fa-play"></i></span>`}
        </span>
        <span class="tube-player-recommendation-title">${escapeHtml(item.title)}</span>
      </button>
    `).join('');

    rec.querySelectorAll('[data-rec-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.recId;
        const all = [
          ...state.data.youtubeVideos.map(v => ({ ...v, type: 'video', platform: 'youtube' })),
          ...state.data.youtubeShorts.map(v => ({ ...v, type: 'short', platform: 'youtube' })),
          ...state.data.tiktoks.map(v => ({ ...v, type: 'tiktok', platform: 'tiktok' }))
        ];
        const next = all.find(x => x.id === id);
        if (next) openPlayer(next, { platform: next.platform, type: next.type });
      });
    });
  }

  end.hidden = false;
  end.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ============================================================
   17. CARD CLICK → PLAYER
   ============================================================ */

function findItemInState(id) {
  const pools = [
    ...state.data.youtubeVideos.map(v => ({ ...v, type: 'video', platform: 'youtube' })),
    ...state.data.youtubeShorts.map(v => ({ ...v, type: 'short', platform: 'youtube' })),
    ...state.data.tiktoks.map(v => ({ ...v, type: 'tiktok', platform: 'tiktok' })),
    ...state.data.communityPosts.map(v => ({ ...v, type: 'community', platform: 'youtube' }))
  ];
  return pools.find(x => x.id === id) || null;
}

function attachCardListeners() {
  // Delegação de eventos no main (funciona para cards re-renderizados)
  const main = $('tubeMain');
  if (!main || main.dataset.playerBound === '1') return;
  main.dataset.playerBound = '1';

  main.addEventListener('click', (e) => {
    const card = e.target.closest('[data-type]');
    if (!card) return;

    // Ignora cliques em links externos (ex.: "Ver original" na comunidade)
    if (e.target.closest('a[target="_blank"]')) return;

    const id = card.dataset.id;
    if (!id) return;

    const item = findItemInState(id);
    if (!item) return;

    if (item.type === 'community') {
      // Comunidade não tem player próprio; abre link original
      window.open(item.url || COMMUNITY_URL, '_blank', 'noopener');
      return;
    }

    openPlayer(item, { platform: item.platform, type: item.type });
  });

  // Acessibilidade: Enter/Espaço em cards com tabindex="0"
  main.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('[data-type][tabindex="0"]');
    if (!card) return;
    e.preventDefault();
    card.click();
  });
}

/* ============================================================
   18. RENDER ALL (inalterado)
   ============================================================ */

function renderAll() {
  const uiState = computeState();
  updateVisibility(uiState);
  if (uiState !== 'ready') return;
  switch (state.ui.activeView) {
    case 'home':        renderHomeView();   break;
    case 'history':     renderHistory();    break;
    case 'playlists':   renderPlaylists();  break;
    case 'watch-later': renderWatchLater(); break;
    case 'favorites':   renderFavorites();  break;
  }
}

/* ============================================================
   19. INIT
   ============================================================ */

function setupPlayerEvents() {
  $('tubePlayerCloseBtn')?.addEventListener('click', closePlayer);
  $('tubePlayerOverlay')?.addEventListener('click', (e) => {
    if (e.target === $('tubePlayerOverlay')) closePlayer();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.ui.player.open) closePlayer();
  });
}

function init() {
  console.log('[FGP][tube] Inicializando FGP Tube (v3 — player integrado)');
  loadUserData();
  setupMenu();
  setupViewSwitching();
  setupSearch();
  setupVoiceSearch();
  setupRetry();
  setupPlayerEvents();
  attachCardListeners();

  state.ui.activeView  = 'home';
  state.ui.searchQuery = '';
  updateSideMenuActive('home');

  loadData();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
