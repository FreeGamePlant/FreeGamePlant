/* ============================================================
   FGP TECHNOLOGIES — index.js
   Ponto de entrada: inicializa os módulos na ordem correta e
   conecta eventos de front-end que cruzam módulos.
   ============================================================ */

import { initNavigation } from './modules/navigation.js';
import { initPersonalization } from './modules/personalization.js';
import { initCatalog } from './modules/catalog.js';
import { initAssistant, openJourney, closeJourney } from './modules/assistant.js';
import { initModals } from './modules/modals.js';
import { CATEGORIES_DB } from './modules/state.js';
import { initDemos } from './modules/demos.js';
import { initQuoteSimulator } from './modules/quote-simulator.js';
import { initTechGlobe } from './modules/globe.js';

/* ============================================================
   1. Helpers locais
   ============================================================ */

function $(id) {
  return document.getElementById(id);
}

function safeCall(label, fn) {
  try {
    if (typeof fn === 'function') fn();
  } catch (err) {
    console.error(`[FGP][index] Erro ao inicializar "${label}":`, err);
  }
}

/* ============================================================
   2. Botões que abrem a jornada
   ============================================================ */

function bindJourneyTriggers() {
  const resetStart = () => openJourney({ reset: false });

  $('heroStartBtn')?.addEventListener('click', resetStart);
  $('contactStartBtn')?.addEventListener('click', resetStart);
  $('sideMenuStartBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    // Fecha o menu lateral se estiver aberto
    $('sideMenu')?.classList.remove('open');
    $('sideOverlay')?.classList.remove('open');
    document.body.classList.remove('menu-open');
    resetStart();
  });

  // Qualquer elemento com [data-open-journey]
  document.querySelectorAll('[data-open-journey]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openJourney({
        reset: el.dataset.reset === 'true',
        category: el.dataset.category || undefined,
        subcategory: el.dataset.subcategory || undefined
      });
    });
  });
}

/* ============================================================
   3. Fechar jornada com clique fora e tecla ESC
   ============================================================

function bindJourneyOverlayDismiss() {
  const modal = $('journeyModal');
  if (!modal) return;

  // Clicar fora do container fecha (mas com confirmação implícita
  // — preserva o estado, então reabrir continua de onde parou)
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeJourney();
  });

  // ESC fecha qualquer modal aberto
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;

    const journey = $('journeyModal');
    if (journey?.classList.contains('open')) {
      closeJourney();
      return;
    }

    document.querySelectorAll('.modal-overlay.open').forEach(m => {
      m.classList.remove('open');
      m.setAttribute('aria-hidden', 'true');
    });
    document.body.classList.remove('modal-open');
  });
}
*/
/* ============================================================
   4. Reveal on scroll (animações suaves das seções)
   ============================================================ */


/* ============================================================
   10. Navegação contextual + progresso de leitura
   ============================================================ */
function initSectionExperience() {
  const progress = document.getElementById('techScrollProgress');
  const header = document.getElementById('siteHeader');
  const backToTop = document.getElementById('techBackToTop');
  const navLinks = [...document.querySelectorAll('.main-nav a[href^="#"]')];
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  let ticking = false;
  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progress) progress.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    header?.classList.toggle('is-scrolled', window.scrollY > 24);
    if (backToTop) backToTop.hidden = window.scrollY < Math.max(420, window.innerHeight * 0.65);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });
  updateProgress();

  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  if (!('IntersectionObserver' in window) || !navLinks.length) return;
  const observer = new IntersectionObserver(entries => {
    const visible = entries
      .filter(entry => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    navLinks.forEach(link => {
      const active = link.getAttribute('href') === `#${visible.target.id}`;
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-22% 0px -62% 0px', threshold: [0, .15, .35, .6] });
  sections.forEach(section => observer.observe(section));
}

function initCardSpotlights() {
  const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
  if (!finePointer) return;

  const cards = document.querySelectorAll('.portfolio-card,.demo-card,.model-info-card,.category-card,.subcategory-card,.flow-step');
  cards.forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--pointer-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--pointer-y', `${event.clientY - rect.top}px`);
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--pointer-x');
      card.style.removeProperty('--pointer-y');
    }, { passive: true });
  });
}

function initReveal() {
  const targets = document.querySelectorAll('.reveal');
  if (!targets.length) return;

  if (!('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('revealed'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => observer.observe(el));
}

/* ============================================================
   5. Smooth scroll para âncoras internas
   ============================================================ */

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const headerOffset = 70;
      const y = target.getBoundingClientRect().top + window.pageYOffset - headerOffset;
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });
}

/* ============================================================
   6. Fallback de imagem com erro (logos, ícones)
   ============================================================ */

function initImageFallbacks() {
  document.querySelectorAll('img[onerror]').forEach(img => {
    // O atributo onerror inline já trata; nada a fazer aqui.
    // Mantido para futuras substituições programáticas.
    img.addEventListener('error', () => {
      img.style.visibility = 'hidden';
    }, { once: true });
  });
}

/* ============================================================
   7. Log de inicialização (dev)
   ============================================================ */

function logBootInfo() {
  const env = (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
    ? 'dev' : 'prod';
  console.info(
    `%c FGP Technologies %c ${env} `,
    'background:#3b82f6;color:#fff;padding:2px 6px;border-radius:4px 0 0 4px;font-weight:700;',
    'background:#06b6d4;color:#0a0e17;padding:2px 6px;border-radius:0 4px 4px 0;font-weight:700;'
  );
  console.info(
    `[FGP] ${CATEGORIES_DB.length} categorias carregadas, ` +
    `${CATEGORIES_DB.reduce((a, c) => a + c.subcategories.length, 0)} serviços disponíveis.`
  );
}

/* ============================================================
   8. BOOT
   ============================================================ */

function boot() {
  // Ordem importa: personalização define as CSS vars antes do restante
  safeCall('Personalization', initPersonalization);
  safeCall('Navigation', initNavigation);
  safeCall('Modals', initModals);
  safeCall('Catalog', initCatalog);
  safeCall('Assistant', initAssistant);
  safeCall('Demos', initDemos);
  safeCall('Quote simulator', initQuoteSimulator);
  safeCall('3D globe', initTechGlobe);

  // Eventos que dependem de múltiplos módulos
  bindJourneyTriggers();
  //bindJourneyOverlayDismiss();

  // Melhorias de UI
  initReveal();
  initSectionExperience();
  initCardSpotlights();
  initSmoothScroll();
  initImageFallbacks();

  logBootInfo();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}

/* ============================================================
   9. API global (opcional, para debug)
   ============================================================ */

window.FGP = window.FGP || {};
window.FGP.openJourney = openJourney;
window.FGP.closeJourney = closeJourney;
