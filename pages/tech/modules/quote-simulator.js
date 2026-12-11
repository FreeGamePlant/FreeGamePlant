/* ============================================================
   FGP TECHNOLOGIES — quote-simulator.js
   Simulador híbrido: usa referências estruturadas do catálogo
   e nunca inventa adicionais ou preços para itens sem tarifa.
   ============================================================ */
import { CATEGORIES_DB } from './state.js';
import { openJourney } from './assistant.js';

const $ = (id) => document.getElementById(id);
const money = (value) => new Intl.NumberFormat('pt-BR', {
  style: 'currency', currency: 'BRL', maximumFractionDigits: 0
}).format(value);

function parseCatalogPrice(priceRange) {
  const value = String(priceRange || '').trim();
  const range = value.match(/^R\$\s*([\d.]+)\s*[–-]\s*([\d.]+)(\+)?(?:\s*\/\s*(hora|mês))?$/i);
  if (range) {
    const min = Number(range[1].replace(/\./g, ''));
    const max = Number(range[2].replace(/\./g, ''));
    if (Number.isFinite(min) && Number.isFinite(max) && min > 0 && max >= min) {
      return { min, max, openEnded: Boolean(range[3]), unit: range[4] || 'projeto' };
    }
  }
  const starting = value.match(/^A partir de R\$\s*([\d.]+)$/i);
  if (starting) {
    const min = Number(starting[1].replace(/\./g, ''));
    if (Number.isFinite(min) && min > 0) return { min, max: null, openEnded: true, unit: 'projeto' };
  }
  return null;
}

function findService(categoryId, serviceId) {
  const category = CATEGORIES_DB.find(item => item.id === categoryId);
  return { category, service: category?.subcategories.find(item => item.id === serviceId) };
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function getSelectedFeatures() {
  return Array.from(document.querySelectorAll('[data-quote-feature]:checked')).map(input => input.value);
}

function renderServiceOptions(categoryId) {
  const category = CATEGORIES_DB.find(item => item.id === categoryId);
  const select = $('quoteService');
  if (!select) return;
  select.innerHTML = '<option value="">Selecione um serviço</option>';
  (category?.subcategories || []).forEach(service => {
    const option = document.createElement('option');
    option.value = service.id;
    option.textContent = service.title;
    select.append(option);
  });
  select.disabled = !category;
}

function renderFeatureOptions(service) {
  const container = $('quoteFeatures');
  if (!container) return;
  const features = Array.isArray(service?.features) ? service.features : [];
  container.innerHTML = features.length
    ? features.map(feature => '<label class="quote-feature"><input type="checkbox" data-quote-feature value="' +
        escapeHtml(feature) + '" /><span>' + escapeHtml(feature) + '</span></label>').join('')
    : '<p class="quote-muted">Este serviço será detalhado durante a análise.</p>';
}

function updateEstimate() {
  const categoryId = $('quoteCategory')?.value;
  const serviceId = $('quoteService')?.value;
  const { service } = findService(categoryId, serviceId);
  const result = $('quoteResult');
  const action = $('quoteContinueBtn');
  if (!result || !action) return;
  if (!service) {
    result.innerHTML = '<p class="quote-muted">Escolha uma categoria e um serviço para consultar a referência disponível.</p>';
    action.disabled = true;
    return;
  }

  const price = parseCatalogPrice(service.priceRange);
  const complexity = $('quoteComplexity')?.value || 'Não informado';
  let priceText = 'Sob análise técnica';
  if (price) {
    priceText = price.max
      ? money(price.min) + ' – ' + money(price.max) + (price.openEnded ? '+' : '') + (price.unit !== 'projeto' ? ' / ' + price.unit : '')
      : 'A partir de ' + money(price.min);
  }
  const note = price
    ? 'Referência extraída da faixa já publicada no catálogo. Não é proposta nem preço final.'
    : 'O catálogo não apresenta uma faixa numérica segura para este serviço. A FGP precisará analisar o escopo antes de estimar o investimento.';

  result.innerHTML =
    '<div class="quote-result-heading"><span>Referência de investimento</span><strong>' +
    escapeHtml(priceText) + '</strong><small>' +
    escapeHtml(service.priceNote || service.priceRange || '') + '</small></div>' +
    '<div class="quote-result-meta"><span><b>Serviço</b>' + escapeHtml(service.title) +
    '</span><span><b>Complexidade informada</b>' + escapeHtml(complexity) + '</span></div>' +
    '<p class="quote-result-note"><i class="fas fa-circle-info"></i>' + escapeHtml(note) + '</p>' +
    '<p class="quote-result-note"><i class="fas fa-sliders"></i> Itens selecionados e complexidade ajudam a definir o escopo, mas não recebem acréscimos automáticos sem uma regra comercial aprovada.</p>';
  action.disabled = false;
}

function buildQuoteSummary() {
  const categoryId = $('quoteCategory')?.value;
  const serviceId = $('quoteService')?.value;
  const found = findService(categoryId, serviceId);
  const category = found.category;
  const service = found.service;
  if (!category || !service) return '';

  const price = parseCatalogPrice(service.priceRange);
  let priceText = 'sem faixa numérica publicada; requer análise';
  if (price) {
    priceText = price.max
      ? money(price.min) + ' a ' + money(price.max) + (price.openEnded ? ' ou mais' : '') + (price.unit !== 'projeto' ? ' por ' + price.unit : '')
      : 'a partir de ' + money(price.min);
  }
  const features = getSelectedFeatures();
  const complexity = $('quoteComplexity')?.value || 'Não informado';
  const notes = $('quoteNotes')?.value.trim() || 'Nenhuma observação adicional.';
  return [
    'SIMULADOR DE ORÇAMENTO FGP TECHNOLOGIES',
    'Categoria: ' + category.title,
    'Serviço: ' + service.title,
    'Referência do catálogo: ' + priceText,
    'Complexidade informada: ' + complexity,
    'Itens de escopo selecionados: ' + (features.length ? features.join('; ') : 'Nenhum item marcado'),
    'Observações: ' + notes,
    'Nota: estimativa preliminar baseada na referência existente no catálogo. Itens de escopo não geram adicionais automáticos; valor e prazo definitivos dependem de análise técnica e proposta.'
  ].join('\n');
}

function bindQuoteSimulator() {
  const categorySelect = $('quoteCategory');
  const serviceSelect = $('quoteService');
  const action = $('quoteContinueBtn');
  if (!categorySelect || !serviceSelect || !action) return;

  categorySelect.innerHTML = '<option value="">Selecione uma categoria</option>';
  CATEGORIES_DB.forEach(category => {
    const option = document.createElement('option');
    option.value = category.id;
    option.textContent = category.title;
    categorySelect.append(option);
  });

  categorySelect.addEventListener('change', () => {
    renderServiceOptions(categorySelect.value);
    $('quoteFeatures').innerHTML = '<p class="quote-muted">Selecione um serviço para ver os itens de escopo.</p>';
    updateEstimate();
  });
  serviceSelect.addEventListener('change', () => {
    renderFeatureOptions(findService(categorySelect.value, serviceSelect.value).service);
    updateEstimate();
  });
  $('quoteComplexity')?.addEventListener('change', updateEstimate);
  $('quoteFeatures')?.addEventListener('change', updateEstimate);
  $('quoteNotes')?.addEventListener('input', updateEstimate);

  action.addEventListener('click', () => {
    const category = categorySelect.value;
    const subcategory = serviceSelect.value;
    const quoteSummary = buildQuoteSummary();
    if (category && subcategory && quoteSummary) openJourney({ category, subcategory, quoteSummary });
  });
}

let initialized = false;
export function initQuoteSimulator() {
  if (initialized) return;
  bindQuoteSimulator();
  initialized = true;
}
