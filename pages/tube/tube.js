/* ============================================================
   FGP TUBE — tube.js
   Etapa 3: lógica completa.
   ------------------------------------------------------------
   Responsabilidades:
   - Navegação entre views (home, histórico, playlists, etc.)
   - Toggle do sidebar em mobile (com overlay + Escape)
   - YouTube Data API v3 (vídeos, shorts; comunidade via JSON local)
   - TikTok via JSON curado (não há API pública oficial)
   - Pesquisa local (cache) + voz (Web Speech API)
   - Histórico / Favoritos / Playlists / Assistir depois (localStorage)
   - Tema customizável via CSS custom properties

   IMPORTANTE — Configuração obrigatória para a YouTube API:
     1. Obtenha uma chave em
        https://console.cloud.google.com/apis/credentials
        habilitando "YouTube Data API v3".
     2. Descubra o Channel ID (UC...) do canal @freegameplant em
        https://www.youtube.com/@freegameplant (View Source → channelId).
     3. Preencha CONFIG.youtube.apiKey e CONFIG.youtube.channelId.
   Enquanto estiverem vazios, o app exibirá um estado de erro
   instrutivo — NENHUM dado fictício será exibido.

   TikTok:
     Não existe API pública oficial para listar vídeos de um perfil.
     Por isso, os itens vêm de `data/tiktok.json` (mantido manualmente
     ou gerado por um coletor externo). Se o arquivo não existir,
     o estado vazio com link para o perfil será exibido.

   Comunidade YouTube:
     A API de Activities não expõe Community Posts com confiabilidade.
     Por isso, itens vêm de `data/community.json` (curado manualmente).
     Se o arquivo não existir, o estado vazio será exibido.
   ============================================================ */

'use strict';

/* ============================================================
   1. CONFIGURAÇÃO
   ============================================================ */
const CONFIG = {
  youtube: {
    handle: '@freegameplant',
    channelId: '', // ex.: 'UCxxxxxxxxxxxxxxxxxxxxxx'
    apiKey: '',    // ex.: 'AIzaSy...'
    maxVideos: 24,
    maxShorts: 12,
    shortsMaxDurationSec: 60,
    cacheTTL: 60 * 60 * 1000 // 1 hora
  },
  tiktok: {
    handle: '@freegameplant',
    profileUrl: 'https://www.tiktok.com/@freegameplant',
    dataUrl: 'data/tiktok.json'
  },
  community: {
    postsUrl: 'data/community.json',
    postsPageUrl: 'https://www.youtube.com/@freegameplant/posts'
  },
  storage: {
    history:      'fgp_tube_history',
    favorites:    'fgp_tube_favorites',
    playlists:    'fgp_tube_playlists',
    watchLater:   'fgp_tube_watch_later',
    theme:        'fgp_tube_theme',
    youtubeCache: 'fgp_tube_youtube_cache',
    tiktokCache:  'fgp_tube_tiktok_cache'
  },
  theme: {
    presets: [
      { name: 'FGP Tech',    palette: { '--fgp-primary': '#3b82f6', '--fgp-accent': '#06b6d4', '--fgp-bg': '#0a0e17', '--fgp-text': '#f1f5f9' } },
      { name: 'Corporativo', palette: { '--fgp-primary': '#2563eb', '--fgp-accent': '#f59e0b', '--fgp-bg': '#0c1424', '--fgp-text': '#f8fafc' } },
      { name: 'Minimal',     palette: { '--fgp-primary': '#64748b', '--fgp-accent': '#0ea5e9', '--fgp-bg': '#0f172a', '--fgp-text': '#f1f5f9' } },
      { name: 'Claro',       palette: { '--fgp-primary': '#2563eb', '--fgp-accent': '#0891b2', '--fgp-bg': '#f8fafc', '--fgp-text': '#0f172a' } }
    ]
  }
};

/* ============================================================
   2. HELPERS
   ============================================================ */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const $id = (id) => document.getElementById(id);

function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function debounce(fn, delay = 250) {
  let timer = null;
  return function debounced(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

function safeGetJSON(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.warn(`[FGP][tube] Falha ao ler "${key}":`, err);
    return fallback;
  }
}

function safeSetJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`[FGP][tube] Falha ao salvar "${key}":`, err);
    return false;
  }
}

function formatViews(n) {
  const num = Number(n) || 0;
  if (num < 1000) return `${num} ${num === 1 ? 'visualização' : 'visualizações'}`;
  if (num < 1_000_000) return `${(num / 1000).toFixed(num < 10_000 ? 1 : 0).replace('.', ',')} mil visualizações`;
  return `${(num / 1_000_000).toFixed(1).replace('.', ',')} mi de visualizações`;
}

function formatDate(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return '';
  }
}

function formatDuration(totalSeconds) {
  const s = Math.max(0, Number(totalSeconds) || 0);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
}

function parseISODuration(iso) {
  if (!iso || typeof iso !== 'string') return 0;
  const m = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!m) return 0;
  const [, h, min, s] = m;
  return (parseInt(h || '0', 10) * 3600) + (parseInt(min || '0', 10) * 60) + parseInt(s || '0', 10);
}

/* ============================================================
   3. ESTADO
   ============================================================ */
const State = {
  view: 'home',
  youtubeCache: { videos: [], shorts: [], loadedAt: 0 },
  tiktokCache: [],
  searchQuery: '',
  isSidebarOpen: false
};

/* ============================================================
   4. STORAGE (histórico, favoritos, playlists, assistir depois)
   ============================================================ */
const Storage = {
  get(key, fallback) {
    return safeGetJSON(key, fallback);
  },
  set(key, value) {
    return safeSetJSON(key, value);
  },

  /* ---- Histórico ---- */
  getHistory() {
    const h = this.get(CONFIG.storage.history, []);
    return Array.isArray(h) ? h : [];
  },
  addToHistory(item) {
    if (!item || !item.id) return;
    const list = this.getHistory().filter(x => x.id !== item.id);
    list.unshift({
      id: item.id,
      title: item.title || '',
      thumbnail: item.thumbnail || '',
      url: item.url || '',
      channelTitle: item.channelTitle || '',
      platform: item.platform || 'youtube',
      watchedAt: Date.now()
    });
    this.set(CONFIG.storage.history, list.slice(0, 100));
  },
  clearHistory() {
    this.set(CONFIG.storage.history, []);
  },

  /* ---- Favoritos ---- */
  getFavorites() {
    const f = this.get(CONFIG.storage.favorites, []);
    return Array.isArray(f) ? f : [];
  },
  isFavorite(id) {
    return this.getFavorites().some(x => x.id === id);
  },
  toggleFavorite(item) {
    if (!item || !item.id) return false;
    const list = this.getFavorites();
    const idx = list.findIndex(x => x.id === item.id);
    if (idx >= 0) {
      list.splice(idx, 1);
      this.set(CONFIG.storage.favorites, list);
      return false;
    }
    list.unshift(item);
    this.set(CONFIG.storage.favorites, list);
    return true;
  },

  /* ---- Assistir depois ---- */
  getWatchLater() {
    const w = this.get(CONFIG.storage.watchLater, []);
    return Array.isArray(w) ? w : [];
  },
  isInWatchLater(id) {
    return this.getWatchLater().some(x => x.id === id);
  },
  toggleWatchLater(item) {
    if (!item || !item.id) return false;
    const list = this.getWatchLater();
    const idx = list.findIndex(x => x.id === item.id);
    if (idx >= 0) {
      list.splice(idx, 1);
      this.set(CONFIG.storage.watchLater, list);
      return false;
    }
    list.unshift(item);
    this.set(CONFIG.storage.watchLater, list);
    return true;
  },

  /* ---- Playlists (estrutura preparada) ---- */
  getPlaylists() {
    const p = this.get(CONFIG.storage.playlists, []);
    return Array.isArray(p) ? p : [];
  },
  savePlaylists(list) {
    this.set(CONFIG.storage.playlists, Array.isArray(list) ? list : []);
  }
};

/* ============================================================
   5. VIEWS / NAVEGAÇÃO
   ============================================================ */
const VIEWS = ['home', 'history', 'playlists', 'watch-later', 'favorites'];

function setView(name, opts = {}) {
  if (!VIEWS.includes(name)) name = 'home';
  State.view = name;

  /* Esconde todas as views */
  VIEWS.forEach(v => {
    const el = $id(`view-${v}`);
    if (el) el.hidden = (v !== name);
  });

  /* Atualiza aria-current nos links de navegação */
  $$('[data-view]').forEach(link => {
    const matches = link.dataset.view === name;
    if (matches) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  /* Atualiza hash */
  if (!opts.skipHash) {
    const hash = name === 'home' ? '#home' : `#${name}`;
    if (location.hash !== hash) {
      history.replaceState(null, '', hash);
    }
  }

  /* Fecha sidebar em mobile */
  closeSidebar();

  /* Scroll para topo */
  window.scrollTo({ top: 0, behavior: 'smooth' });

  /* Popula views de coleção */
  if (name === 'history')    renderCollectionView('history');
  if (name === 'watch-later') renderCollectionView('watch-later');
  if (name === 'favorites')  renderCollectionView('favorites');
  if (name === 'playlists')  renderPlaylistsView();

  /* Scroll até âncora, se solicitado */
  if (opts.anchor) {
    setTimeout(() => {
      const target = $id(opts.anchor);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }
}

function bindNavigation() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-view]');
    if (!link) return;
    /* Deixa o browser lidar com links externos */
    const href = link.getAttribute('href') || '';
    if (href && !href.startsWith('#') && !href.startsWith('javascript:')) return;
    e.preventDefault();
    const view = link.dataset.view;
    const anchor = link.dataset.anchor || null;
    setView(view, { anchor });
  });

  /* Hash inicial */
  const initial = (location.hash || '').replace('#', '');
  if (VIEWS.includes(initial)) setView(initial, { skipHash: true });
  else setView('home', { skipHash: true });

  window.addEventListener('hashchange', () => {
    const name = (location.hash || '').replace('#', '');
    if (VIEWS.includes(name) && name !== State.view) setView(name, { skipHash: true });
  });
}

/* ============================================================
   6. SIDEBAR (mobile)
   ============================================================ */
function openSidebar() {
  const sidebar = $id('tubeSidebar');
  const overlay = $id('sideOverlay');
  const hamburger = $id('hamburgerBtn');
  if (!sidebar) return;

  sidebar.classList.add('is-open');
  if (overlay) overlay.classList.add('is-visible');
  document.body.classList.add('sidebar-open');
  if (hamburger) hamburger.setAttribute('aria-expanded', 'true');
  State.isSidebarOpen = true;
}

function closeSidebar() {
  const sidebar = $id('tubeSidebar');
  const overlay = $id('sideOverlay');
  const hamburger = $id('hamburgerBtn');
  if (!sidebar) return;

  sidebar.classList.remove('is-open');
  if (overlay) overlay.classList.remove('is-visible');
  document.body.classList.remove('sidebar-open');
  if (hamburger) hamburger.setAttribute('aria-expanded', 'false');
  State.isSidebarOpen = false;
}

function toggleSidebar() {
  State.isSidebarOpen ? closeSidebar() : openSidebar();
}

function bindSidebar() {
  $id('hamburgerBtn')?.addEventListener('click', toggleSidebar);
  $id('sideOverlay')?.addEventListener('click', closeSidebar);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && State.isSidebarOpen) closeSidebar();
  });
}

/* ============================================================
   7. YOUTUBE API
   ============================================================ */
function youtubeConfigured() {
  return Boolean(CONFIG.youtube.apiKey && CONFIG.youtube.channelId);
}

async function fetchChannelVideos({ maxResults = 24 } = {}) {
  if (!youtubeConfigured()) {
    throw Object.assign(new Error('YOUTUBE_NOT_CONFIGURED'), { code: 'NOT_CONFIGURED' });
  }
  const searchUrl =
    'https://www.googleapis.com/youtube/v3/search' +
    `?part=snippet&channelId=${encodeURIComponent(CONFIG.youtube.channelId)}` +
    `&type=video&order=date&maxResults=${maxResults}` +
    `&key=${encodeURIComponent(CONFIG.youtube.apiKey)}`;

  const resp = await fetch(searchUrl);
  if (!resp.ok) throw new Error(`YouTube search falhou (HTTP ${resp.status})`);
  const data = await resp.json();
  const ids = (data.items || []).map(i => i.id?.videoId).filter(Boolean);
  if (ids.length === 0) return [];

  const detailsUrl =
    'https://www.googleapis.com/youtube/v3/videos' +
    `?part=snippet,contentDetails,statistics&id=${ids.join(',')}` +
    `&key=${encodeURIComponent(CONFIG.youtube.apiKey)}`;

  const detailsResp = await fetch(detailsUrl);
  if (!detailsResp.ok) throw new Error(`YouTube details falhou (HTTP ${detailsResp.status})`);
  const details = await detailsResp.json();

  return (details.items || []).map(item => ({
    id: item.id,
    title: item.snippet?.title || 'Sem título',
    channelTitle: item.snippet?.channelTitle || CONFIG.youtube.handle,
    publishedAt: item.snippet?.publishedAt || '',
    thumbnail: item.snippet?.thumbnails?.high?.url
            || item.snippet?.thumbnails?.medium?.url
            || item.snippet?.thumbnails?.default?.url
            || '',
    durationSec: parseISODuration(item.contentDetails?.duration),
    viewCount: parseInt(item.statistics?.viewCount || '0', 10) || 0,
    url: `https://www.youtube.com/watch?v=${item.id}`,
    platform: 'youtube'
  }));
}

async function loadYouTube(force = false) {
  const cache = safeGetJSON(CONFIG.storage.youtubeCache, null);
  const isFresh = cache && cache.loadedAt && (Date.now() - cache.loadedAt < CONFIG.youtube.cacheTTL);

  if (!force && isFresh) {
    State.youtubeCache = cache;
    renderYouTube();
    return;
  }

  showState('youtubeLoading', true);
  showState('youtubeEmpty', false);
  showState('youtubeError', false);

  try {
    const videos = await fetchChannelVideos({ maxResults: CONFIG.youtube.maxVideos + 12 });
    const shorts = videos
      .filter(v => v.durationSec > 0 && v.durationSec <= CONFIG.youtube.shortsMaxDurationSec)
      .slice(0, CONFIG.youtube.maxShorts);
    const longVideos = videos.filter(v => !shorts.includes(v));

    State.youtubeCache = {
      videos: longVideos,
      shorts,
      loadedAt: Date.now()
    };
    safeSetJSON(CONFIG.storage.youtubeCache, State.youtubeCache);
    showState('youtubeLoading', false);
    renderYouTube();
  } catch (err) {
    console.error('[FGP][tube] YouTube falhou:', err);
    showState('youtubeLoading', false);
    if (err.code === 'NOT_CONFIGURED' || /API key|HTTP 403/.test(err.message)) {
      showYouTubeConfigError();
    } else {
      showState('youtubeError', true);
      showState('shortsError', true);
    }
  }
}

function showYouTubeConfigError() {
  const ytErr = $id('youtubeError');
  const shErr = $id('shortsError');
  if (ytErr) {
    ytErr.hidden = false;
    ytErr.innerHTML = `
      <i class="fas fa-key" aria-hidden="true"></i>
      <h3>YouTube não configurado</h3>
      <p>Preencha <code>CONFIG.youtube.apiKey</code> e <code>CONFIG.youtube.channelId</code> em <code>tube/tube.js</code> para carregar os vídeos. Enquanto isso, você pode assistir diretamente no canal.</p>
      <a class="btn-link" href="https://www.youtube.com/${escapeHtml(CONFIG.youtube.handle)}" target="_blank" rel="noopener noreferrer">
        <i class="fab fa-youtube" aria-hidden="true"></i> Abrir canal no YouTube
      </a>`;
  }
  if (shErr) shErr.hidden = true;
}

function renderYouTube() {
  const { videos, shorts } = State.youtubeCache;

  /* Vídeos */
  if (!videos || videos.length === 0) {
    showState('youtubeEmpty', true);
    showState('youtubeError', false);
  } else {
    showState('youtubeEmpty', false);
    showState('youtubeError', false);
    const list = $id('youtubeList');
    if (list) renderVideoCards(list, videos);
  }

  /* Shorts */
  if (!shorts || shorts.length === 0) {
    showState('shortsEmpty', true);
    showState('shortsError', false);
  } else {
    showState('shortsEmpty', false);
    showState('shortsError', false);
    const row = $id('shortsRow');
    if (row) renderShortCards(row, shorts);
  }
}

/* ============================================================
   8. TIKTOK (JSON curado)
   ============================================================ */
async function loadTikTok(force = false) {
  const cache = safeGetJSON(CONFIG.storage.tiktokCache, null);
  const isFresh = cache && cache.loadedAt && (Date.now() - cache.loadedAt < CONFIG.youtube.cacheTTL);

  if (!force && isFresh) {
    State.tiktokCache = cache.items || [];
    renderTikTok();
    return;
  }

  showState('tiktokLoading', true);
  showState('tiktokEmpty', false);
  showState('tiktokError', false);

  try {
    const resp = await fetch(CONFIG.tiktok.dataUrl, { cache: 'no-cache' });
    if (!resp.ok) {
      if (resp.status === 404) throw Object.assign(new Error('NOT_FOUND'), { code: 'NOT_FOUND' });
      throw new Error(`HTTP ${resp.status}`);
    }
    const data = await resp.json();
    const items = Array.isArray(data?.items) ? data.items : [];
    State.tiktokCache = items;
    safeSetJSON(CONFIG.storage.tiktokCache, { items, loadedAt: Date.now() });
    showState('tiktokLoading', false);
    renderTikTok();
  } catch (err) {
    console.warn('[FGP][tube] TikTok não disponível:', err.message);
    showState('tiktokLoading', false);
    if (err.code === 'NOT_FOUND') {
      showTikTokEmpty();
    } else {
      showState('tiktokError', true);
    }
  }
}

function showTikTokEmpty() {
  const empty = $id('tiktokEmpty');
  if (!empty) return;
  empty.hidden = false;
  empty.innerHTML = `
    <i class="fab fa-tiktok" aria-hidden="true"></i>
    <h3>Nenhum TikTok carregado ainda</h3>
    <p>Os vídeos do TikTok aparecerão aqui quando estiverem disponíveis em <code>tube/data/tiktok.json</code>.</p>
    <a class="btn-link" href="${escapeHtml(CONFIG.tiktok.profileUrl)}" target="_blank" rel="noopener noreferrer">
      <i class="fab fa-tiktok" aria-hidden="true"></i> Abrir perfil no TikTok
    </a>`;
}

function renderTikTok() {
  const row = $id('tiktokRow');
  if (!row) return;

  if (State.tiktokCache.length === 0) {
    showState('tiktokEmpty', true);
    row.innerHTML = '';
    return;
  }

  showState('tiktokEmpty', false);
  showState('tiktokError', false);
  row.innerHTML = State.tiktokCache.map(item => {
    const safeUrl = escapeHtml(item.url || CONFIG.tiktok.profileUrl);
    const safeThumb = escapeHtml(item.thumbnail || '');
    const safeTitle = escapeHtml(item.title || item.description || 'TikTok');
    return `
      <article class="tiktok-card" role="listitem">
        <a class="tiktok-thumb" href="${safeUrl}" target="_blank" rel="noopener noreferrer" aria-label="Abrir TikTok: ${safeTitle}">
          <img src="${safeThumb}" alt="Miniatura do TikTok: ${safeTitle}" loading="lazy" />
          <span class="tiktok-badge"><i class="fab fa-tiktok" aria-hidden="true"></i> TikTok</span>
        </a>
        <h3 class="tiktok-title">
          <a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${safeTitle}</a>
        </h3>
      </article>`;
  }).join('');
}

/* ============================================================
   9. COMUNIDADE (JSON curado)
   ============================================================ */
async function loadCommunity() {
  showState('communityLoading', true);
  showState('communityEmpty', false);
  showState('communityError', false);

  try {
    const resp = await fetch(CONFIG.community.postsUrl, { cache: 'no-cache' });
    if (!resp.ok) {
      if (resp.status === 404) throw Object.assign(new Error('NOT_FOUND'), { code: 'NOT_FOUND' });
      throw new Error(`HTTP ${resp.status}`);
    }
    const data = await resp.json();
    const posts = Array.isArray(data?.posts) ? data.posts : [];
    showState('communityLoading', false);
    if (posts.length === 0) {
      showCommunityEmpty();
    } else {
      renderCommunity(posts);
    }
  } catch (err) {
    console.warn('[FGP][tube] Comunidade não disponível:', err.message);
    showState('communityLoading', false);
    if (err.code === 'NOT_FOUND') {
      showCommunityEmpty();
    } else {
      showState('communityError', true);
    }
  }
}

function showCommunityEmpty() {
  const empty = $id('communityEmpty');
  if (!empty) return;
  empty.hidden = false;
  empty.innerHTML = `
    <i class="fas fa-comments" aria-hidden="true"></i>
    <h3>Nenhuma publicação da comunidade ainda</h3>
    <p>As publicações do canal aparecerão aqui quando estiverem disponíveis em <code>tube/data/community.json</code>.</p>
    <a class="btn-link" href="${escapeHtml(CONFIG.community.postsPageUrl)}" target="_blank" rel="noopener noreferrer">
      <i class="fab fa-youtube" aria-hidden="true"></i> Ver publicações no YouTube
    </a>`;
}

function renderCommunity(posts) {
  const list = $id('communityList');
  if (!list) return;
  showState('communityEmpty', false);
  showState('communityError', false);

  list.innerHTML = posts.map(p => {
    const channel = escapeHtml(p.channel || CONFIG.youtube.handle);
    const text = escapeHtml(p.text || '');
    const date = formatDate(p.publishedAt);
    const img = p.imageUrl
      ? `<img class="community-image" src="${escapeHtml(p.imageUrl)}" alt="Imagem da publicação" loading="lazy" />`
      : '';
    const url = escapeHtml(p.url || CONFIG.community.postsPageUrl);
    const isoDate = escapeHtml(p.publishedAt || '');
    return `
      <article class="community-post" role="listitem">
        <header class="community-post-header">
          <span class="community-channel">${channel}</span>
          ${date ? `<time class="community-date" datetime="${isoDate}">${escapeHtml(date)}</time>` : ''}
        </header>
        <p class="community-text">${text}</p>
        ${img}
        <footer class="community-footer">
          <a class="community-link" href="${url}" target="_blank" rel="noopener noreferrer">
            Ver publicação original <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i>
          </a>
        </footer>
      </article>`;
  }).join('');
}

/* ============================================================
   10. RENDER DE CARDS
   ============================================================ */
function renderVideoCards(container, videos) {
  container.innerHTML = videos.map(v => {
    const id = escapeHtml(v.id);
    const title = escapeHtml(v.title);
    const thumb = escapeHtml(v.thumbnail);
    const channel = escapeHtml(v.channelTitle);
    const url = escapeHtml(v.url);
    const duration = formatDuration(v.durationSec);
    const views = formatViews(v.viewCount);
    const date = formatDate(v.publishedAt);
    const isoDate = escapeHtml(v.publishedAt || '');
    return `
      <article class="video-card" role="listitem" data-video-id="${id}">
        <a class="video-thumb" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="Assistir: ${title}">
          <img src="${thumb}" alt="Miniatura do vídeo: ${title}" loading="lazy" />
          ${duration ? `<span class="video-duration" aria-label="Duração: ${duration}">${duration}</span>` : ''}
        </a>
        <div class="video-info">
          <h3 class="video-title">
            <a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>
          </h3>
          <p class="video-channel">${channel}</p>
          <p class="video-meta">
            <span class="video-views">${views}</span>
            ${date ? ` · <time datetime="${isoDate}">${escapeHtml(date)}</time>` : ''}
          </p>
        </div>
      </article>`;
  }).join('');

  /* Delega clique para registrar no histórico */
  container.addEventListener('click', (e) => {
    const link = e.target.closest('a[href*="youtube.com/watch"]');
    if (!link) return;
    const card = link.closest('[data-video-id]');
    if (!card) return;
    const video = videos.find(v => v.id === card.dataset.videoId);
    if (video) Storage.addToHistory(video);
  }, { once: false });
}

function renderShortCards(container, shorts) {
  container.innerHTML = shorts.map(s => {
    const id = escapeHtml(s.id);
    const title = escapeHtml(s.title);
    const thumb = escapeHtml(s.thumbnail);
    const url = escapeHtml(s.url.replace('/watch?v=', '/shorts/'));
    return `
      <article class="short-card" role="listitem">
        <a class="short-thumb" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="Abrir Short: ${title}">
          <img src="${thumb}" alt="Miniatura do Short: ${title}" loading="lazy" />
          <span class="short-badge">Short</span>
        </a>
        <h3 class="short-title">
          <a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>
        </h3>
      </article>`;
  }).join('');
}

/* ============================================================
   11. VIEWS DE COLEÇÃO (histórico, favoritos, assistir depois)
   ============================================================ */
function renderCollectionView(name) {
  const viewEl = $id(`view-${name}`);
  if (!viewEl) return;

  const storageKey = {
    'history':     () => Storage.getHistory(),
    'watch-later': () => Storage.getWatchLater(),
    'favorites':   () => Storage.getFavorites()
  }[name];

  if (!storageKey) return;
  const items = storageKey();

  const emptyId = {
    'history': 'historyEmpty',
    'watch-later': 'watchLaterEmpty',
    'favorites': 'favoritesEmpty'
  }[name];

  const listId = {
    'history': 'historyList',
    'watch-later': 'watchLaterList',
    'favorites': 'favoritesList'
  }[name];

  const emptyEl = $id(emptyId);
  let listEl = $id(listId);

  /* Cria container de lista se não existir */
  if (!listEl && emptyEl) {
    listEl = document.createElement('div');
    listEl.id = listId;
    listEl.className = 'video-list';
    listEl.setAttribute('role', 'list');
    listEl.setAttribute('aria-label', `Conteúdos em ${name}`);
    listEl.hidden = true;
    emptyEl.after(listEl);
  }

  if (!items.length) {
    if (emptyEl) emptyEl.hidden = false;
    if (listEl)  listEl.hidden = true;
    return;
  }

  if (emptyEl) emptyEl.hidden = true;
  if (!listEl) return;
  listEl.hidden = false;

  /* Converte o formato simplificado do storage para o formato de card */
  const cardData = items.map(it => ({
    id: it.id,
    title: it.title || 'Sem título',
    thumbnail: it.thumbnail || '',
    channelTitle: it.channelTitle || CONFIG.youtube.handle,
    publishedAt: '',
    durationSec: 0,
    viewCount: 0,
    url: it.url || (it.id ? `https://www.youtube.com/watch?v=${it.id}` : ''),
    platform: it.platform || 'youtube'
  }));

  listEl.innerHTML = cardData.map(v => {
    const id = escapeHtml(v.id);
    const title = escapeHtml(v.title);
    const thumb = escapeHtml(v.thumbnail);
    const channel = escapeHtml(v.channelTitle);
    const url = escapeHtml(v.url);
    return `
      <article class="video-card" role="listitem">
        <a class="video-thumb" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="Assistir: ${title}">
          <img src="${thumb}" alt="Miniatura: ${title}" loading="lazy" />
        </a>
        <div class="video-info">
          <h3 class="video-title">
            <a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>
          </h3>
          <p class="video-channel">${channel}</p>
        </div>
      </article>`;
  }).join('');
}

function renderPlaylistsView() {
  const viewEl = $id('view-playlists');
  if (!viewEl) return;
  const list = Storage.getPlaylists();
  const emptyEl = $id('playlistsEmpty');

  if (!list.length) {
    if (emptyEl) emptyEl.hidden = false;
    const existing = $id('playlistsList');
    if (existing) existing.hidden = true;
    return;
  }

  if (emptyEl) emptyEl.hidden = true;
  let listEl = $id('playlistsList');
  if (!listEl) {
    listEl = document.createElement('div');
    listEl.id = 'playlistsList';
    listEl.className = 'video-list';
    listEl.setAttribute('role', 'list');
    emptyEl.after(listEl);
  }
  listEl.hidden = false;
  listEl.innerHTML = list.map(pl => `
    <article class="video-card" role="listitem">
      <div class="video-info">
        <h3 class="video-title">${escapeHtml(pl.name || 'Playlist')}</h3>
        <p class="video-channel">${(pl.items || []).length} itens</p>
      </div>
    </article>`).join('');
}

/* ============================================================
   12. ESTADOS (loading/empty/error)
   ============================================================ */
function showState(id, visible) {
  const el = $id(id);
  if (el) el.hidden = !visible;
}

/* ============================================================
   13. PESQUISA
   ============================================================ */
function bindSearch() {
  const form = $id('tubeSearchForm');
  const input = $id('tubeSearchInput');
  if (!form || !input) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    performSearch(input.value.trim());
  });

  /* Busca em tempo real (debounced) */
  const liveSearch = debounce(() => {
    const q = input.value.trim();
    if (q.length >= 2) performSearch(q);
    else if (q.length === 0) hideSearchResults();
  }, 400);
  input.addEventListener('input', liveSearch);

  /* Botão de teclado: foca o input (teclado nativo do dispositivo) */
  $id('searchKeyboardBtn')?.addEventListener('click', () => {
    input.focus();
  });

  /* Busca por voz */
  bindVoiceSearch(input);
}

function performSearch(query) {
  const section = $id('searchResultsSection');
  const list = $id('searchResultsList');
  const queryEl = $id('searchResultsQuery');
  if (!section || !list) return;

  if (!query) {
    hideSearchResults();
    return;
  }

  State.searchQuery = query;
  section.hidden = false;
  showState('searchLoading', false);
  showState('searchNoResults', false);
  showState('searchError', false);

  if (queryEl) queryEl.textContent = `"${query}"`;

  try {
    const q = query.toLowerCase();
    const pool = [
      ...State.youtubeCache.videos.map(v => ({ ...v, _type: 'video' })),
      ...State.youtubeCache.shorts.map(v => ({ ...v, _type: 'short' })),
      ...State.tiktokCache.map(v => ({ ...v, _type: 'tiktok', platform: 'tiktok' }))
    ];

    const results = pool.filter(item => {
      const haystack = `${item.title || ''} ${item.channelTitle || ''}`.toLowerCase();
      return haystack.includes(q);
    });

    if (results.length === 0) {
      list.innerHTML = '';
      showState('searchNoResults', true);
      return;
    }

    showState('searchNoResults', false);
    renderSearchResults(list, results);

    /* Scroll suave até os resultados */
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    console.error('[FGP][tube] Erro na busca:', err);
    showState('searchError', true);
  }
}

function renderSearchResults(container, results) {
  const videos = results.filter(r => r._type !== 'short' && r._type !== 'tiktok');
  const shorts = results.filter(r => r._type === 'short');
  const tiktoks = results.filter(r => r._type === 'tiktok');

  container.innerHTML = '';

  if (videos.length) {
    const wrap = document.createElement('div');
    wrap.className = 'video-list';
    wrap.setAttribute('role', 'list');
    wrap.setAttribute('aria-label', 'Vídeos encontrados');
    container.appendChild(wrap);
    renderVideoCards(wrap, videos);
  }
  if (shorts.length) {
    const wrap = document.createElement('div');
    wrap.className = 'shorts-row';
    wrap.setAttribute('role', 'list');
    wrap.setAttribute('aria-label', 'Shorts encontrados');
    container.appendChild(wrap);
    renderShortCards(wrap, shorts);
  }
  if (tiktoks.length) {
    const wrap = document.createElement('div');
    wrap.className = 'tiktok-row';
    wrap.setAttribute('role', 'list');
    wrap.setAttribute('aria-label', 'TikToks encontrados');
    container.appendChild(wrap);
    /* renderTikTok usa State.tiktokCache — renderizamos manualmente */
    wrap.innerHTML = tiktoks.map(item => {
      const safeUrl = escapeHtml(item.url || CONFIG.tiktok.profileUrl);
      const safeThumb = escapeHtml(item.thumbnail || '');
      const safeTitle = escapeHtml(item.title || 'TikTok');
      return `
        <article class="tiktok-card" role="listitem">
          <a class="tiktok-thumb" href="${safeUrl}" target="_blank" rel="noopener noreferrer" aria-label="Abrir TikTok: ${safeTitle}">
            <img src="${safeThumb}" alt="Miniatura do TikTok: ${safeTitle}" loading="lazy" />
            <span class="tiktok-badge"><i class="fab fa-tiktok" aria-hidden="true"></i> TikTok</span>
          </a>
          <h3 class="tiktok-title">
            <a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${safeTitle}</a>
          </h3>
        </article>`;
    }).join('');
  }
}

function hideSearchResults() {
  const section = $id('searchResultsSection');
  if (section) section.hidden = true;
  State.searchQuery = '';
}

function bindVoiceSearch(input) {
  const btn = $id('searchVoiceBtn');
  if (!btn) return;

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    btn.addEventListener('click', () => {
      alert('Busca por voz não suportada neste navegador. Use o campo de pesquisa.');
    });
    return;
  }

  let recognition = null;
  let listening = false;

  btn.addEventListener('click', () => {
    if (listening) {
      recognition?.stop();
      return;
    }

    recognition = new SR();
    recognition.lang = 'pt-BR';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.addEventListener('start', () => {
      listening = true;
      btn.classList.add('is-listening');
      btn.setAttribute('aria-label', 'Ouvindo...');
    });

    recognition.addEventListener('result', (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        input.value = transcript;
        performSearch(transcript.trim());
      }
    });

    recognition.addEventListener('error', (event) => {
      console.warn('[FGP][tube] Erro na busca por voz:', event.error);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        alert('Permissão para microfone negada. Habilite nas configurações do navegador.');
      }
    });

    recognition.addEventListener('end', () => {
      listening = false;
      btn.classList.remove('is-listening');
      btn.setAttribute('aria-label', 'Pesquisar por voz');
    });

    try {
      recognition.start();
    } catch (err) {
      console.warn('[FGP][tube] Não foi possível iniciar o reconhecimento:', err);
    }
  });
}

function bindKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    /* Ignora se estiver digitando em input/textarea */
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    const isTyping = tag === 'input' || tag === 'textarea' || document.activeElement?.isContentEditable;

    /* Ctrl/Cmd + K → foca na busca */
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      $id('tubeSearchInput')?.focus();
      return;
    }

    /* "/" → foca na busca (somente se não estiver digitando) */
    if (e.key === '/' && !isTyping) {
      e.preventDefault();
      $id('tubeSearchInput')?.focus();
    }
  });
}

/* ============================================================
   14. TEMA
   ============================================================ */
let currentThemeIndex = 0;

function applyTheme(palette) {
  const root = document.documentElement;
  Object.entries(palette).forEach(([k, v]) => {
    if (k.startsWith('--fgp-')) root.style.setProperty(k, v);
  });
}

function loadStoredTheme() {
  const stored = safeGetJSON(CONFIG.storage.theme, null);
  if (stored && stored.palette) {
    applyTheme(stored.palette);
    currentThemeIndex = stored.index || 0;
  }
}

function cycleTheme() {
  currentThemeIndex = (currentThemeIndex + 1) % CONFIG.theme.presets.length;
  const preset = CONFIG.theme.presets[currentThemeIndex];
  applyTheme(preset.palette);
  safeSetJSON(CONFIG.storage.theme, { palette: preset.palette, index: currentThemeIndex, name: preset.name });

  /* Feedback visual no botão */
  const btn = $id('themeBtn');
  if (btn) {
    btn.setAttribute('aria-label', `Tema: ${preset.name}`);
    btn.setAttribute('title', `Tema: ${preset.name} (clique para alternar)`);
  }
}

/* ============================================================
   15. RETRY
   ============================================================ */
function bindRetryButtons() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-retry]');
    if (!btn) return;
    const target = btn.dataset.retry;
    if (target === 'youtube')  loadYouTube(true);
    if (target === 'shorts')   loadYouTube(true);
    if (target === 'tiktok')   loadTikTok(true);
    if (target === 'community') loadCommunity();
  });
}

/* ============================================================
   16. INIT
   ============================================================ */
async function init() {
  loadStoredTheme();

  /* Tema */
  $id('themeBtn')?.addEventListener('click', cycleTheme);

  /* Sidebar */
  bindSidebar();

  /* Navegação */
  bindNavigation();

  /* Pesquisa */
  bindSearch();
  bindKeyboardShortcuts();

  /* Retry */
  bindRetryButtons();

  /* Carrega conteúdos em paralelo (sem bloquear a UI) */
  loadYouTube();
  loadTikTok();
  loadCommunity();

  /* Log de configuração (dev) */
  if (!youtubeConfigured()) {
    console.info(
      '%c[FGP Tube]%c YouTube API não configurada. Preencha CONFIG.youtube.apiKey e CONFIG.youtube.channelId em tube/tube.js para carregar os vídeos automaticamente.',
      'background:#06b6d4;color:#fff;padding:2px 6px;border-radius:4px;font-weight:700',
      'color:inherit'
    );
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
