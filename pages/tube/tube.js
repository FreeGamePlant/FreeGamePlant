/* ============================================================
   FGP TUBE — tube.js (Etapa 3 · v2 — ADAPTADO AO JSON REAL)

   Aceita DOIS formatos de JSON por fonte:
     (a) Array plano:    [{...}, {...}]
     (b) Objeto aninhado: { videos: [...], shorts: [...] }

   Deriva thumbnails do YouTube quando `thumbnail` é a URL do vídeo.
   Prefere `publishedLabel` ("há 3 anos") quando `publishedAt` é null.
   Trata `tiktok.json` / `ytubeComunity.json` como OPCIONAIS (404 = vazio).
   ============================================================ */

'use strict';

/* ============================================================
   1. CONSTANTES
   ============================================================ */

const JSON_PATHS = {
  youtube:   'tube/json/youtube.json',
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
    error:       null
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
  } catch (_) {
    return 'Data indisponível';
  }
}

/** Prefere `publishedLabel` ("há 3 anos") quando existir; senão, formata ISO. */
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

/** Extrai o ID de um vídeo YouTube de youtu.be/ID, youtube.com/watch?v=ID, /shorts/ID. */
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
  } catch (_) { /* fallback abaixo */ }
  const m = String(url).match(/(?:youtu\.be\/|v=|shorts\/)([A-Za-z0-9_-]{6,})/);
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
  } catch (err) {
    console.warn(`[FGP][tube] Falha ao ler ${key}:`, err);
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`[FGP][tube] Falha ao salvar ${key}:`, err);
    return false;
  }
}

function loadUserData() {
  state.user.history    = readStorage(STORAGE_KEYS.history);
  state.user.favorites  = readStorage(STORAGE_KEYS.favorites);
  state.user.watchLater = readStorage(STORAGE_KEYS.watchLater);
  state.user.playlists  = readStorage(STORAGE_KEYS.playlists);
}

/* ============================================================
   5. NORMALIZADORES (JSON → formato interno)
   ------------------------------------------------------------
   Todos preservam campos extras. Só derivam o que falta.
   ============================================================ */

function normalizeYouTubeItem(item) {
  if (!item) return null;

  const videoId = extractYouTubeId(item.url);
  let thumbnail = item.thumbnail;

  // Se `thumbnail` for a própria URL do vídeo (ou ausente), deriva do ID
  const looksLikeVideoUrl =
    !thumbnail ||
    thumbnail === item.url ||
    /youtu\.?be/.test(thumbnail) && !/i\.ytimg\.com/.test(thumbnail);

  if (looksLikeVideoUrl) {
    // mqdefault = 320x180, 16:9 nativo, 100% disponível em qualquer vídeo.
    thumbnail = videoId ? `${YT_THUMB_BASE}/${videoId}/mqdefault.jpg` : null;
  }

  return {
    ...item,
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

  // Formato A — array plano
  if (Array.isArray(raw)) {
    const videos = [];
    const shorts = [];
    for (const item of raw) {
      if (!item || !item.title || !item.url) continue;
      const normalized = normalizeYouTubeItem(item);
      if (!normalized) continue;
      if (item.type === 'short') shorts.push(normalized);
      else videos.push(normalized);
    }
    return { videos, shorts };
  }

  // Formato B — objeto { videos, shorts }
  const videos = (Array.isArray(raw.videos) ? raw.videos : [])
    .filter(v => v && v.title && v.url)
    .map(normalizeYouTubeItem)
    .filter(Boolean);

  const shorts = (Array.isArray(raw.shorts) ? raw.shorts : [])
    .filter(v => v && v.title && v.url)
    .map(normalizeYouTubeItem)
    .filter(Boolean);

  return { videos, shorts };
}

function normalizeTikTokData(raw) {
  if (!raw) return [];
  const list = Array.isArray(raw) ? raw : (Array.isArray(raw.videos) ? raw.videos : []);
  return list
    .filter(v => v && v.title && v.url)
    .map(v => ({
      ...v,
      channel: v.channel || OFFICIAL_CHANNEL,
      description: v.description || '',
      publishedAt: v.publishedAt || null,
      publishedLabel: v.publishedLabel || null
    }));
}

function normalizeCommunityData(raw) {
  if (!raw) return [];
  const list = Array.isArray(raw) ? raw : (Array.isArray(raw.posts) ? raw.posts : []);
  return list
    .filter(p => p && (p.text || p.image) && p.url)
    .map(p => ({
      ...p,
      author: p.author || OFFICIAL_CHANNEL,
      publishedAt: p.publishedAt || null,
      publishedLabel: p.publishedLabel || null
    }));
}

/* ============================================================
   6. UI STATE MACHINE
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
      f.youtubeVideos.length +
      f.youtubeShorts.length +
      f.tiktoks.length +
      f.communityPosts.length;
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
   7. SIDE MENU
   ============================================================ */

let lastFocusedBeforeMenu = null;

function openSideMenu() {
  const menu    = $('tubeSideMenu');
  const overlay = $('tubeSideOverlay');
  const btn     = $('tubeHamburgerBtn');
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
  const menu    = $('tubeSideMenu');
  const overlay = $('tubeSideOverlay');
  const btn     = $('tubeHamburgerBtn');
  if (!menu || !overlay) return;

  menu.classList.remove('is-open');
  overlay.classList.remove('is-open');
  menu.setAttribute('inert', '');
  menu.setAttribute('aria-hidden', 'true');
  overlay.setAttribute('aria-hidden', 'true');
  btn?.setAttribute('aria-expanded', 'false');

  if (lastFocusedBeforeMenu && typeof lastFocusedBeforeMenu.focus === 'function') {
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
   8. VIEW SWITCHING
   ============================================================ */

function updateSideMenuActive(viewName) {
  $$('.side-menu-item[data-tube-view]').forEach(item => {
    const isActive = item.dataset.tubeView === viewName;
    item.classList.toggle('is-active', isActive);
    isActive
      ? item.setAttribute('aria-current', 'page')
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
   9. SEARCH
   ============================================================ */

function normalizeQuery(str) {
  return String(str || '').toLowerCase().trim();
}

function matchesQuery(item, query) {
  if (!query) return true;
  const q = normalizeQuery(query);
  const haystack = [
    item.title,
    item.description,
    item.text,
    item.channel,
    item.author
  ].filter(Boolean).join(' ').toLowerCase();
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
  const form  = $('tubeSearchForm');
  const input = $('tubeSearchInput');
  if (!form || !input) return;

  const debounced = debounce(() => performSearch(input.value), 220);
  input.addEventListener('input', debounced);
  input.addEventListener('search', () => performSearch(input.value));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    performSearch(input.value);
  });

  $('tubeClearSearchBtn')?.addEventListener('click', () => {
    input.value = '';
    performSearch('');
    try { input.focus({ preventScroll: true }); } catch (_) {}
  });
}

/* ============================================================
   10. VOICE SEARCH
   ============================================================ */

function setupVoiceSearch() {
  const btn   = $('tubeVoiceSearchBtn');
  const input = $('tubeSearchInput');
  if (!btn || !input) return;

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    btn.disabled = true;
    btn.title = 'Pesquisa por voz não suportada neste navegador';
    btn.setAttribute('aria-disabled', 'true');
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'pt-BR';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  let listening = false;
  const stop = () => {
    listening = false;
    btn.classList.remove('is-listening');
    btn.setAttribute('aria-pressed', 'false');
  };

  btn.addEventListener('click', () => {
    if (listening) { try { recognition.stop(); } catch (_) {} return; }
    listening = true;
    btn.classList.add('is-listening');
    btn.setAttribute('aria-pressed', 'true');
    try { recognition.start(); } catch (_) { stop(); }
  });

  recognition.addEventListener('result', (e) => {
    const transcript = e.results?.[0]?.[0]?.transcript || '';
    if (transcript) {
      input.value = transcript;
      performSearch(transcript);
    }
  });
  recognition.addEventListener('error', () => stop());
  recognition.addEventListener('end',   () => stop());
}

/* ============================================================
   11. DATA LOADING
   ------------------------------------------------------------
   `tiktok.json` e `ytubeComunity.json` são OPCIONAIS:
   - 404 → tratado como array vazio
   - erro de rede nesses arquivos → também ignorado (vira vazio)
   `youtube.json` é OBRIGATÓRIO. Se falhar, cai em estado de erro.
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
    const [ytR, ttR, commR] = await Promise.allSettled([
      fetchJSON(JSON_PATHS.youtube),
      fetchJSON(JSON_PATHS.tiktok,    { optional: true }),
      fetchJSON(JSON_PATHS.community, { optional: true })
    ]);

    // YouTube é obrigatório
    if (ytR.status === 'rejected') throw ytR.reason;

    const yt = normalizeYouTubeData(ytR.value);
    const tt = normalizeTikTokData(ttR.status === 'fulfilled' ? ttR.value : null);
    const cm = normalizeCommunityData(commR.status === 'fulfilled' ? commR.value : null);

    state.data.youtubeVideos  = yt.videos;
    state.data.youtubeShorts  = yt.shorts;
    state.data.tiktoks        = tt;
    state.data.communityPosts = cm;

    // Avisos silenciosos no console (não bloqueiam o carregamento)
    if (ttR.status === 'rejected') {
      console.info('[FGP][tube] tiktok.json ausente ou inválido (opcional).');
    }
    if (commR.status === 'rejected') {
      console.info('[FGP][tube] ytubeComunity.json ausente ou inválido (opcional).');
    }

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
    ? `<span class="tube-badge tube-badge-duration" aria-hidden="true">${escapeHtml(video.duration)}</span>`
    : '';
  const viewsLabel = formatViews(video.views);
  const viewsText  = viewsLabel ? `${viewsLabel} visualizações` : 'Visualizações indisponíveis';

  return `
    <article class="tube-video-card" data-id="${escapeAttr(video.id || '')}" data-type="video">
      <a href="${escapeAttr(video.url)}" class="tube-video-thumb"
         target="_blank" rel="noopener noreferrer"
         aria-label="Abrir vídeo no YouTube: ${escapeAttr(video.title)}">
        ${thumbHtml(video)}
        ${durationBadge}
      </a>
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
    <article class="tube-short-card" data-id="${escapeAttr(short.id || '')}" data-type="short">
      <a href="${escapeAttr(short.url)}" class="tube-short-thumb"
         target="_blank" rel="noopener noreferrer"
         aria-label="Abrir Short no YouTube: ${escapeAttr(short.title)}">
        ${thumbHtml(short, { vertical: true })}
        <span class="tube-badge tube-badge-short" aria-hidden="true">Short</span>
      </a>
      <div class="tube-short-info">
        <h3 class="tube-short-title">${escapeHtml(short.title)}</h3>
        <p class="tube-short-desc">${escapeHtml(short.description || '')}</p>
      </div>
    </article>
  `;
}

function renderTiktokCard(tiktok) {
  return `
    <article class="tube-tiktok-card" data-id="${escapeAttr(tiktok.id || '')}" data-type="tiktok">
      <a href="${escapeAttr(tiktok.url)}" class="tube-tiktok-thumb"
         target="_blank" rel="noopener noreferrer"
         aria-label="Abrir TikTok: ${escapeAttr(tiktok.title)}">
        ${thumbHtml(tiktok, { vertical: true, icon: 'fab fa-tiktok' })}
        <span class="tube-badge tube-badge-tiktok" aria-hidden="true">TikTok</span>
      </a>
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
  const datetimeAttr = post.publishedAt
    ? `datetime="${escapeAttr(post.publishedAt)}"`
    : '';

  return `
    <article class="tube-community-card" data-id="${escapeAttr(post.id || '')}" data-type="community">
      <header class="tube-community-header">
        <span class="tube-community-avatar" aria-hidden="true">
          <img src="../assets/img/lOGOFGP.png" alt="" onerror="this.style.display='none'" />
        </span>
        <div class="tube-community-meta">
          <strong class="tube-community-author">${escapeHtml(post.author || OFFICIAL_CHANNEL)}</strong>
          <time class="tube-community-date" ${datetimeAttr}>
            ${escapeHtml(formatWhen(post))}
          </time>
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
           aria-label="Ver publicação no YouTube (abre em nova aba)">
          <span>Ver no YouTube</span>
          <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i>
        </a>
      </footer>
    </article>
  `;
}

/* ============================================================
   13. SECTION RENDERING (Home)
   ============================================================ */

function renderYoutubeSection(items) {
  const section = $('tube-youtube-section');
  const grid    = $('youtubeGrid');
  if (!section || !grid) return;
  if (items.length === 0) { section.hidden = true; return; }
  section.hidden = false;
  grid.innerHTML = items.map(renderYoutubeCard).join('');
}

function renderShortsSection(items) {
  const section = $('tube-shorts-section');
  const grid    = $('shortsGrid');
  if (!section || !grid) return;
  if (items.length === 0) { section.hidden = true; return; }
  section.hidden = false;
  grid.innerHTML = items.map(renderShortCard).join('');
}

function renderTiktokSection(items) {
  const section = $('tube-tiktok-section');
  const grid    = $('tiktokGrid');
  if (!section || !grid) return;
  if (items.length === 0) { section.hidden = true; return; }
  section.hidden = false;
  grid.innerHTML = items.map(renderTiktokCard).join('');
}

function renderCommunitySection(items) {
  const section = $('tube-community-section');
  const grid    = $('communityGrid');
  if (!section || !grid) return;
  if (items.length === 0) { section.hidden = true; return; }
  section.hidden = false;
  grid.innerHTML = items.map(renderCommunityCard).join('');
}

function renderHomeView() {
  const f = getFilteredData();
  renderYoutubeSection(f.youtubeVideos);
  renderShortsSection(f.youtubeShorts);
  renderTiktokSection(f.tiktoks);
  renderCommunitySection(f.communityPosts);
}

/* ============================================================
   14. USER COLLECTIONS
   ============================================================ */

function renderCollectionGrid(gridId, emptyId, items) {
  const grid  = $(gridId);
  const empty = $(emptyId);
  if (!grid || !empty) return;
  if (items.length === 0) { grid.innerHTML = ''; empty.hidden = false; return; }
  empty.hidden = true;
  grid.innerHTML = items.map(item => {
    if (item.type === 'short')     return renderShortCard(item);
    if (item.type === 'tiktok')    return renderTiktokCard(item);
    if (item.type === 'community') return renderCommunityCard(item);
    return renderYoutubeCard(item);
  }).join('');
}

function renderHistory() {
  renderCollectionGrid('historyGrid', 'historyEmptyState', state.user.history);
}
function renderFavorites() {
  renderCollectionGrid('favoritesGrid', 'favoritesEmptyState', state.user.favorites);
}
function renderWatchLater() {
  renderCollectionGrid('watchLaterGrid', 'watchLaterEmptyState', state.user.watchLater);
}

function renderPlaylists() {
  const grid  = $('playlistsGrid');
  const empty = $('playlistsEmptyState');
  if (!grid || !empty) return;
  const items = state.user.playlists;
  if (items.length === 0) { grid.innerHTML = ''; empty.hidden = false; return; }
  empty.hidden = true;
  grid.innerHTML = items.map(p => `
    <article class="tube-playlist-card" data-id="${escapeAttr(p.id || '')}">
      <h3 class="tube-playlist-title">${escapeHtml(p.name || 'Playlist')}</h3>
      <p class="tube-playlist-count">${(p.items || []).length} item(ns)</p>
    </article>
  `).join('');
}

/* ============================================================
   15. RENDER ALL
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
   16. INIT
   ============================================================ */

function init() {
  console.log('[FGP][tube] Inicializando FGP Tube (v2 — adaptado)');
  loadUserData();
  setupMenu();
  setupViewSwitching();
  setupSearch();
  setupVoiceSearch();
  setupRetry();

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
