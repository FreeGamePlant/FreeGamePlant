/* ============================================================
   FGP TECHNOLOGIES — Galeria de demonstrações
   Filtros acessíveis e prévias conceituais em diálogo nativo.
   ============================================================ */

export function initDemos() {
  const grid = document.getElementById('demosGrid');
  const count = document.getElementById('demosCount');
  const filters = [...document.querySelectorAll('[data-demo-filter]')];
  const dialog = document.getElementById('demoDialog');
  if (!grid || !count || !dialog) return;

  const cards = [...grid.querySelectorAll('.demo-card')];
  const title = document.getElementById('demoDialogTitle');
  const type = document.getElementById('demoDialogType');
  const description = document.getElementById('demoDialogDescription');
  const preview = document.getElementById('demoDialogPreview');
  const features = document.getElementById('demoDialogFeatures');
  const closeButtons = [
    document.getElementById('demoDialogClose'),
    document.getElementById('demoDialogCloseBottom')
  ];
  let lastTrigger = null;

  function applyFilter(filter) {
    let visible = 0;
    cards.forEach(card => {
      const show = filter === 'all' || card.dataset.demoCategory === filter;
      card.hidden = !show;
      if (show) visible++;
    });
    filters.forEach(button => {
      const active = button.dataset.demoFilter === filter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    count.textContent = `${visible} demonstraç${visible === 1 ? 'ão disponível' : 'ões disponíveis'}`;
  }

  filters.forEach(button => {
    button.addEventListener('click', () => applyFilter(button.dataset.demoFilter));
  });

  function openDemo(card, trigger) {
    lastTrigger = trigger;
    title.textContent = card.dataset.demoTitle || 'Demonstração';
    type.textContent = card.dataset.demoType || 'Demonstração ilustrativa';
    description.textContent = card.dataset.demoDescription || '';
    const sourcePreview = card.querySelector('.demo-preview');
    preview.replaceChildren();
    if (sourcePreview) {
      const clone = sourcePreview.cloneNode(true);
      clone.removeAttribute('aria-hidden');
      preview.append(clone);
    }
    features.replaceChildren();
    (card.dataset.demoFeatures || '').split('|').filter(Boolean).forEach(item => {
      const li = document.createElement('li');
      li.textContent = item;
      features.append(li);
    });
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  grid.addEventListener('click', event => {
    const trigger = event.target.closest('.demo-open');
    if (!trigger) return;
    const card = trigger.closest('.demo-card');
    if (card) openDemo(card, trigger);
  });

  function closeDemo() {
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else dialog.removeAttribute('open');
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
  }

  closeButtons.forEach(button => button?.addEventListener('click', closeDemo));
  dialog.addEventListener('click', event => {
    if (event.target === dialog) closeDemo();
  });

  document.getElementById('demoDialogRequest')?.addEventListener('click', () => {
    closeDemo();
    const contact = document.getElementById('contato');
    if (contact) {
      const headerOffset = 76;
      const top = contact.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
    document.getElementById('contactStartBtn')?.focus({ preventScroll: true });
  });

  applyFilter('all');
}
