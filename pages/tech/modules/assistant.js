/* ============================================================
   FGP TECHNOLOGIES — assistant.js (REFATORADO)
   Jornada guiada por microetapas dinâmicas (E1–E38),
   contador estável, revisão confiável, Forminit preservado.
   ============================================================ */

import {
  CATEGORIES_DB,
  JourneyState,
  JOURNEY_DRAFT_KEY
} from './state.js';

import {
  hideSafely,
  showSafely,
  formatPhone,
  composePhone,
  getCountryByCode,
  extractDigits,
  safeGetJSON,
  safeSetJSON,
  safeRemove,
  debounce,
  validateFilesArray
} from './utils.js';

/* ============================================================
   1. REQUISITOS POR CATEGORIA / SUBCATEGORIA
   (Preservados integralmente do original)
   ============================================================ */

const REQUIREMENTS_BY_SUBCATEGORY = {
  'app-android': [
    { id: 'app_purpose', label: 'Qual será a finalidade principal do aplicativo?', type: 'textarea', required: true, placeholder: 'Ex.: agendamento, delivery, catálogo, rede social...' },
    { id: 'app_features', label: 'Quais funcionalidades principais devem existir?', type: 'textarea', placeholder: 'Ex.: login, cadastro, notificações, pagamento...' },
    { id: 'app_auth', label: 'Será necessário cadastro e autenticação?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'app_database', label: 'Será necessário banco de dados?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'app_admin', label: 'Será necessário painel administrativo?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'app_maps', label: 'Será necessário GPS ou mapas?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'app_offline', label: 'O app precisa funcionar offline?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'app_store', label: 'Será necessário publicar na Play Store?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] }
  ],
  'app-ios': [
    { id: 'app_purpose', label: 'Qual será a finalidade principal do aplicativo?', type: 'textarea', required: true, placeholder: 'Ex.: agendamento, delivery, catálogo...' },
    { id: 'app_features', label: 'Quais funcionalidades principais devem existir?', type: 'textarea' },
    { id: 'app_auth', label: 'Será necessário cadastro e autenticação?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'app_database', label: 'Será necessário banco de dados?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'app_maps', label: 'Será necessário GPS ou mapas?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'app_store', label: 'O cliente já possui conta Apple Developer?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] }
  ],
  'app-multiplataforma': [
    { id: 'app_purpose', label: 'Qual será a finalidade principal do aplicativo?', type: 'textarea', required: true, placeholder: 'Ex.: agendamento, delivery, catálogo...' },
    { id: 'app_platforms', label: 'Quais plataformas devem ser atendidas?', type: 'checkboxes', options: ['Android', 'iOS', 'Web'] },
    { id: 'app_features', label: 'Quais funcionalidades principais devem existir?', type: 'textarea' },
    { id: 'app_auth', label: 'Será necessário cadastro e autenticação?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'app_offline', label: 'O app precisa funcionar offline?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'app_store', label: 'Será necessário publicar nas lojas?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] }
  ],
  'app-custom': [
    { id: 'app_process', label: 'Qual processo ou produto o aplicativo deve atender?', type: 'textarea', required: true },
    { id: 'app_users', label: 'Quantos e quais tipos de usuários existirão?', type: 'textarea', placeholder: 'Ex.: clientes, administradores, entregadores...' },
    { id: 'app_features', label: 'Funcionalidades essenciais do aplicativo', type: 'textarea', required: true },
    { id: 'app_integrations', label: 'Será necessário integrar com sistemas externos?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'app_store', label: 'Será necessário publicar nas lojas oficiais?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] }
  ],
  'landing-page': [
    { id: 'site_goal', label: 'Qual é o objetivo da landing page?', type: 'textarea', required: true, placeholder: 'Ex.: captar leads, vender produto, divulgar evento...' },
    { id: 'site_sections', label: 'Quais seções devem existir?', type: 'textarea', placeholder: 'Ex.: hero, benefícios, depoimentos, CTA, formulário...' },
    { id: 'site_contact_form', label: 'Será necessário formulário de contato?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'site_integrations', label: 'Precisará integrar com CRM, e-mail marketing ou WhatsApp?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] }
  ],
  'site-institucional': [
    { id: 'site_pages', label: 'Quais páginas ou seções devem existir?', type: 'textarea', required: true, placeholder: 'Ex.: Home, Sobre, Serviços, Portfólio, Contato...' },
    { id: 'site_content_ready', label: 'Os textos institucionais já estão prontos?', type: 'radio', options: ['Sim', 'Parcialmente', 'Não'] },
    { id: 'site_contact_form', label: 'Será necessário formulário de contato?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'site_login', label: 'Será necessário sistema de login ou área restrita?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'site_admin', label: 'Será necessário painel administrativo (CMS)?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'site_seo', label: 'Há preocupação com SEO ou tráfego pago?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] }
  ],
  'portfolio-catalogo': [
    { id: 'site_purpose', label: 'Qual é a finalidade do portfólio / catálogo?', type: 'textarea', required: true },
    { id: 'site_items_count', label: 'Quantos itens, projetos ou produtos serão exibidos?', type: 'text', placeholder: 'Ex.: 10 projetos, 50 produtos...' },
    { id: 'site_filters', label: 'Será necessário filtro ou busca?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'site_admin', label: 'Será necessário painel administrativo?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] }
  ],
  'loja-virtual': [
    { id: 'shop_products', label: 'Quantos produtos serão cadastrados inicialmente?', type: 'text', required: true, placeholder: 'Ex.: 20 produtos, 100 produtos...' },
    { id: 'shop_payment', label: 'Quais formas de pagamento devem ser aceitas?', type: 'textarea', placeholder: 'Ex.: cartão, PIX, boleto...' },
    { id: 'shop_shipping', label: 'Será necessário cálculo de frete?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'shop_integrations', label: 'Será necessário integrar com ERP, estoque ou transportadora?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'shop_platform', label: 'Prefere plataforma pronta ou solução sob medida?', type: 'radio', options: ['Plataforma pronta', 'Sob medida', 'Ainda não sei'] }
  ],
  'webapp-custom': [
    { id: 'webapp_purpose', label: 'Qual é a finalidade da aplicação web?', type: 'textarea', required: true },
    { id: 'webapp_users', label: 'Quais tipos de usuários existirão?', type: 'textarea', placeholder: 'Ex.: clientes, administradores, operadores...' },
    { id: 'webapp_features', label: 'Funcionalidades essenciais', type: 'textarea', required: true },
    { id: 'webapp_auth', label: 'Será necessário login e área restrita?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'webapp_integrations', label: 'Será necessário integrar com outros sistemas?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] }
  ],
  'sistema-gestao': [
    { id: 'sys_process', label: 'Qual processo o sistema deverá organizar?', type: 'textarea', required: true, placeholder: 'Ex.: gestão de clientes, pedidos, estoque...' },
    { id: 'sys_users', label: 'Quantas pessoas utilizarão o sistema?', type: 'text', placeholder: 'Ex.: 5, 20, 100+' },
    { id: 'sys_user_types', label: 'Quais tipos de usuários existirão?', type: 'textarea', placeholder: 'Ex.: administrador, vendedor, cliente...' },
    { id: 'sys_permissions', label: 'Será necessário controle de permissões?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'sys_reports', label: 'Será necessário gerar relatórios?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'sys_export', label: 'Será necessário exportar dados?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'sys_existing', label: 'Existe planilha ou sistema atual que deva ser considerado?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'sys_integrations', label: 'Será necessário integrar com outros sistemas?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] }
  ],
  'painel-admin': [
    { id: 'panel_data', label: 'Quais dados ou métricas o painel deve exibir?', type: 'textarea', required: true },
    { id: 'panel_sources', label: 'Quais são as fontes de dados?', type: 'textarea', placeholder: 'Ex.: banco interno, planilha, API externa...' },
    { id: 'panel_permissions', label: 'Haverá diferentes níveis de permissão?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'panel_reports', label: 'Será necessário exportar relatórios?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] }
  ],
  'automacao': [
    { id: 'auto_process', label: 'Qual processo ou tarefa deve ser automatizado?', type: 'textarea', required: true },
    { id: 'auto_systems', label: 'Quais sistemas estão envolvidos?', type: 'textarea', placeholder: 'Ex.: ERP, CRM, planilhas, APIs externas...' },
    { id: 'auto_frequency', label: 'Com que frequência a automação deve rodar?', type: 'radio', options: ['Tempo real', 'Agendada (diária, semanal...)', 'Sob demanda'] },
    { id: 'auto_docs', label: 'Existe documentação das APIs envolvidas?', type: 'radio', options: ['Sim', 'Parcialmente', 'Não'] }
  ],
  'sistema-custom': [
    { id: 'sys_process', label: 'Qual processo precisa ser atendido?', type: 'textarea', required: true },
    { id: 'sys_users', label: 'Quem utilizará o sistema?', type: 'textarea' },
    { id: 'sys_features', label: 'Funcionalidades indispensáveis', type: 'textarea', required: true },
    { id: 'sys_data', label: 'Que tipo de informação será armazenada?', type: 'textarea' },
    { id: 'sys_integrations', label: 'Será necessário integrar com outros sistemas?', type: 'radio', options: ['Sim', 'Não', 'Ainda não sei'] },
    { id: 'sys_local', label: 'O sistema será usado na internet ou localmente?', type: 'radio', options: ['Internet', 'Local', 'Ambos'] }
  ],
  'identidade-digital': [
    { id: 'brand_goal', label: 'Qual o objetivo da identidade digital?', type: 'textarea', required: true },
    { id: 'brand_deliverables', label: 'O que deve fazer parte da entrega?', type: 'checkboxes', options: ['Logo', 'Paleta de cores', 'Tipografia', 'Materiais gráficos', 'Templates para redes sociais', 'Site institucional'] },
    { id: 'brand_existing', label: 'Já existe algo pronto?', type: 'radio', options: ['Sim, completo', 'Parcial', 'Nada ainda'] }
  ],
  'consultoria-tecnica': [
    { id: 'consult_goal', label: 'Qual é o objetivo da consultoria?', type: 'textarea', required: true, placeholder: 'Ex.: validar viabilidade, definir arquitetura, planejar roadmap...' },
    { id: 'consult_context', label: 'Contexto atual do projeto ou negócio', type: 'textarea' },
    { id: 'consult_format', label: 'Formato preferido', type: 'radio', options: ['Por hora', 'Pacote fechado', 'A definir'] }
  ],
  'manutencao': [
    { id: 'maint_project', label: 'Qual é o projeto que precisa de manutenção?', type: 'textarea', required: true },
    { id: 'maint_problems', label: 'Quais problemas precisam ser resolvidos?', type: 'textarea', required: true },
    { id: 'maint_frequency', label: 'Com que frequência você precisa de suporte?', type: 'radio', options: ['Eventual', 'Semanal', 'Contínuo'] }
  ],
  'integracoes-apis': [
    { id: 'api_systems', label: 'Quais sistemas devem ser integrados?', type: 'textarea', required: true },
    { id: 'api_docs', label: 'Existe documentação das APIs?', type: 'radio', options: ['Sim', 'Parcialmente', 'Não'] },
    { id: 'api_data', label: 'Que tipo de dados será trafegado?', type: 'textarea' },
    { id: 'api_frequency', label: 'Frequência esperada da integração', type: 'radio', options: ['Tempo real', 'Agendada', 'Sob demanda'] }
  ],
  'publicacao-jogos': [
    { id: 'game_name', label: 'Qual é o nome ou título do jogo?', type: 'text', required: true },
    { id: 'game_platform', label: 'Onde o jogo será publicado?', type: 'checkboxes', options: ['Google Play', 'App Store', 'itch.io', 'Steam', 'Outro'] },
    { id: 'game_status', label: 'Em que estágio o jogo está?', type: 'radio', options: ['Conceito', 'Em desenvolvimento', 'Pronto para build', 'Já publicado'] },
    { id: 'game_engine', label: 'Qual engine foi utilizada?', type: 'text', placeholder: 'Ex.: Unity, Godot, Unreal...' }
  ],
  'mods-minecraft': [
    { id: 'mod_scope', label: 'Qual é o escopo do mod ou add-on?', type: 'textarea', required: true },
    { id: 'mod_items', label: 'Quantos itens, entidades ou mecânicas?', type: 'textarea' },
    { id: 'mod_version', label: 'Versão alvo do Minecraft Bedrock', type: 'text', placeholder: 'Ex.: 1.20, 1.21...' },
    { id: 'mod_distribution', label: 'Como pretende distribuir?', type: 'radio', options: ['Uso pessoal', 'Servidor privado', 'Publicação pública'] }
  ],
  'parceria-dev': [
    { id: 'partner_scope', label: 'Qual é o escopo da parceria?', type: 'textarea', required: true },
    { id: 'partner_frequency', label: 'Qual a frequência esperada de entregas?', type: 'radio', options: ['Semanal', 'Quinzenal', 'Mensal', 'A definir'] },
    { id: 'partner_duration', label: 'Duração estimada da parceria', type: 'text', placeholder: 'Ex.: 3 meses, 1 ano, indefinido' }
  ],
  'consultoria-produto': [
    { id: 'prod_stage', label: 'Em que estágio está o produto?', type: 'radio', required: true, options: ['Ideia', 'MVP', 'Produto em operação', 'Reformulação'] },
    { id: 'prod_goal', label: 'Qual é o objetivo da consultoria?', type: 'textarea', required: true },
    { id: 'prod_context', label: 'Contexto adicional', type: 'textarea' }
  ]
};

const REQUIREMENTS_BY_CATEGORY = {
  apps: [
    { id: 'general_app_goal', label: 'Qual é o objetivo do aplicativo?', type: 'textarea', required: true },
    { id: 'general_app_features', label: 'Funcionalidades desejadas', type: 'textarea' }
  ],
  sites: [
    { id: 'general_site_goal', label: 'Qual é o objetivo do site?', type: 'textarea', required: true },
    { id: 'general_site_pages', label: 'Páginas ou seções necessárias', type: 'textarea' }
  ],
  sistemas: [
    { id: 'general_sys_process', label: 'Qual processo o sistema deve atender?', type: 'textarea', required: true },
    { id: 'general_sys_features', label: 'Funcionalidades essenciais', type: 'textarea' }
  ],
  solucoes: [],
  business: []
};

function getRequirementsFor(categoryId, subcategoryId) {
  if (subcategoryId && REQUIREMENTS_BY_SUBCATEGORY[subcategoryId]) {
    return REQUIREMENTS_BY_SUBCATEGORY[subcategoryId];
  }
  if (categoryId && REQUIREMENTS_BY_CATEGORY[categoryId]) {
    return REQUIREMENTS_BY_CATEGORY[categoryId];
  }
  return [];
}

/* ============================================================
   2. HELPERS
   ============================================================ */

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

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());

function formatFileSize(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_MIME = ['image/jpeg', 'image/png', 'image/webp'];

function findCategoryById(id) { return CATEGORIES_DB.find(c => c.id === id) || null; }
function findSubcategoryById(catId, subId) {
  const cat = findCategoryById(catId);
  return cat ? cat.subcategories.find(s => s.id === subId) || null : null;
}
function getCategoryTitle() { return findCategoryById(JourneyState.category)?.title || '—'; }
function getSubcategoryTitle() { return findSubcategoryById(JourneyState.category, JourneyState.subcategory)?.title || '—'; }

/* ============================================================
   3. DRAFT
   ============================================================ */
let submissionSucceeded = false;

const DRAFT_VERSION = 2; // atualizado por causa da nova estrutura

function saveDraft() {
  if (submissionSucceeded) return;

  try {
    const snapshot = { ...JourneyState };
    delete snapshot.files;
    snapshot._hadFiles = (JourneyState.files || []).length > 0;
    snapshot._version = DRAFT_VERSION;
    snapshot._savedAt = Date.now();
    safeSetJSON(JOURNEY_DRAFT_KEY, snapshot);
  } catch (err) {
    console.warn('[FGP][assistant] Falha ao salvar rascunho:', err);
  }
}

function hasMeaningfulDraft(draft) {
  if (!draft) return false;
  // Aceita rascunhos antigos (v1) fazendo migração suave
  if (draft._version !== DRAFT_VERSION && draft._version !== 1) return false;
  return Boolean(
    draft.clientType || draft.clientEmail || draft.clientName ||
    draft.companyName || draft.category || draft.projectName
  );
}

function loadDraft() {
  const draft = safeGetJSON(JOURNEY_DRAFT_KEY, null);
  if (!hasMeaningfulDraft(draft)) return false;

  Object.keys(draft).forEach(key => {
    if (key === '_version' || key === '_savedAt' || key === '_hadFiles') return;
    if (key in JourneyState) JourneyState[key] = draft[key];
  });

  JourneyState.files = [];
  if (!JourneyState.clientPhoneCountry) JourneyState.clientPhoneCountry = '55';
  if (!JourneyState.clientPhoneNational) JourneyState.clientPhoneNational = '';

  if (draft._hadFiles) {
    setTimeout(() => showFileError(
      'Seu rascunho tinha arquivos anexados, mas eles não foram salvos por segurança. Anexe-os novamente antes de enviar.'
    ), 400);
  }
  return true;
}

const clearDraft = () => safeRemove(JOURNEY_DRAFT_KEY);

function showDraftBanner(show) {
  const banner = $id('journeyDraftBanner');
  if (banner) banner.style.display = show ? '' : 'none';
}

const debouncedSaveDraft = debounce(() => saveDraft(), 500);
/* ============================================================
   3.1. PROTEÇÃO CONTRA RECARREGAMENTO E FECHAMENTO
   ============================================================ */

function bindDraftLifecycleEvents() {

  // Salva imediatamente quando a página está sendo descarregada.
  window.addEventListener('pagehide', () => {
    saveDraft();
  });

  // Salva quando o navegador coloca a página em segundo plano.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      saveDraft();
    }
  });

}
/* ============================================================
   4. ALERTAS E FEEDBACK
   ============================================================ */

function clearStepErrors() {
  const alert = $id('journeyAlert');
  if (alert) { alert.textContent = ''; alert.classList.remove('visible'); }
}

function showStepError(msg) {
  const alert = $id('journeyAlert');
  if (alert) { alert.textContent = msg; alert.classList.add('visible'); }
}

function showFileError(msg) {
  const err = $id('journeyFileError');
  if (!err) return;
  err.textContent = msg || '';
  err.classList.toggle('visible', Boolean(msg));
}

/* ============================================================
   5. STEP FACTORY — helpers para reduzir boilerplate
   ============================================================ */

function makeStep({ id, section, title, desc, render, validate, assistantMessage }) {
  return {
    id,
    section,
    title,
    desc,
    assistantMessage: assistantMessage || desc,
    render,
    validate: validate || (() => true)
  };
}

function stepShell(title, desc, bodyHtml, extraClass = '') {
  return `
    <h2 class="journey-step-title">${escapeHtml(title)}</h2>
    <p class="journey-step-desc">${escapeHtml(desc || '')}</p>
    <div class="journey-step-body ${extraClass}">${bodyHtml}</div>
  `;
}

function fieldError(id) {
  return `<span class="journey-field-error" id="${id}"><i class="fas fa-circle-exclamation"></i> Preencha este campo.</span>`;
}

/* ---- Factories específicas ---- */

function radioStep({ id, section, title, desc, stateKey, options, required = false, assistantMessage }) {
  return makeStep({
    id, section, title, desc, assistantMessage,
    render(container) {
      const optsHtml = options.map(o => {
        const value = typeof o === 'string' ? o : o.value;
        const label = typeof o === 'string' ? o : o.label;
        const checked = JourneyState[stateKey] === value ? 'checked' : '';
        return `<label class="journey-radio">
          <input type="radio" name="${id}" value="${escapeHtml(value)}" ${checked} />
          <span>${escapeHtml(label)}</span>
        </label>`;
      }).join('');

      container.innerHTML = stepShell(title, desc, `
        <div class="journey-form-group">
          <div class="journey-radio-group">${optsHtml}</div>
        </div>
      `);

      container.querySelectorAll(`input[name="${id}"]`).forEach(r => {
        r.addEventListener('change', () => {
          JourneyState[stateKey] = r.value;
          saveDraft();
        });
      });
    },
    validate() {
      if (required && !JourneyState[stateKey]) {
        showStepError('Por favor, selecione uma opção para continuar.');
        return false;
      }
      return true;
    }
  });
}

function textStep({ id, section, title, desc, stateKey, required = false, placeholder = '', maxlength = 300, type = 'text', assistantMessage }) {
  return makeStep({
    id, section, title, desc, assistantMessage,
    render(container) {
      container.innerHTML = stepShell(title, desc, `
        <div class="journey-form-group">
          <label for="${id}">${escapeHtml(title)}${required ? ' <span class="required">*</span>' : ''}</label>
          <input type="${type}" id="${id}" class="journey-input" maxlength="${maxlength}"
                 placeholder="${escapeHtml(placeholder)}" value="${escapeHtml(JourneyState[stateKey] || '')}" />
          ${required ? fieldError(id + 'Error') : ''}
        </div>
      `);
      const el = container.querySelector(`#${id}`);
      el?.addEventListener('input', () => {
        JourneyState[stateKey] = el.value.trim();
        debouncedSaveDraft();
      });
    },
    validate() {
      if (required && !String(JourneyState[stateKey] || '').trim()) {
        showStepError('Este campo é obrigatório.');
        return false;
      }
      return true;
    }
  });
}

function textareaStep({ id, section, title, desc, stateKey, required = false, placeholder = '', maxlength = 1500, rows = 3, assistantMessage }) {
  return makeStep({
    id, section, title, desc, assistantMessage,
    render(container) {
      container.innerHTML = stepShell(title, desc, `
        <div class="journey-form-group">
          <label for="${id}">${escapeHtml(title)}${required ? ' <span class="required">*</span>' : ''}</label>
          <textarea id="${id}" class="journey-textarea" rows="${rows}" maxlength="${maxlength}"
                    placeholder="${escapeHtml(placeholder)}">${escapeHtml(JourneyState[stateKey] || '')}</textarea>
          ${required ? fieldError(id + 'Error') : ''}
        </div>
      `);
      const el = container.querySelector(`#${id}`);
      el?.addEventListener('input', () => {
        JourneyState[stateKey] = el.value.trim();
        debouncedSaveDraft();
      });
    },
    validate() {
      if (required && !String(JourneyState[stateKey] || '').trim()) {
        showStepError('Este campo é obrigatório.');
        return false;
      }
      return true;
    }
  });
}

function checkboxGroupStep({ id, section, title, desc, stateKey, options, assistantMessage }) {
  return makeStep({
    id, section, title, desc, assistantMessage,
    render(container) {
      const arr = Array.isArray(JourneyState[stateKey]) ? JourneyState[stateKey] : [];
      const optsHtml = options.map(o => {
        const checked = arr.includes(o) ? 'checked' : '';
        return `<label class="journey-checkbox">
          <input type="checkbox" value="${escapeHtml(o)}" ${checked} />
          <span>${escapeHtml(o)}</span>
        </label>`;
      }).join('');

      container.innerHTML = stepShell(title, desc, `
        <div class="journey-form-group">
          <div class="journey-checkbox-grid" id="${id}Grid">${optsHtml}</div>
        </div>
      `);

      container.querySelectorAll(`#${id}Grid input[type="checkbox"]`).forEach(cb => {
        cb.addEventListener('change', () => {
          const selected = [];
          container.querySelectorAll(`#${id}Grid input[type="checkbox"]:checked`).forEach(c => selected.push(c.value));
          JourneyState[stateKey] = selected;
          saveDraft();
        });
      });
    }
  });
}

/* ============================================================
   6. BUILDERS DE MICROETAPAS (E1–E38)
   ============================================================ */

function buildClientTypeStep() {
  return makeStep({
    id: 'client_type',
    section: 'Identificação',
    title: 'Quem está solicitando?',
    desc: 'Selecione o tipo de solicitante para personalizarmos o atendimento.',
    assistantMessage: 'Vamos começar identificando quem está solicitando o serviço.',
    render(container) {
      container.innerHTML = stepShell(
        'Quem está solicitando?',
        'Selecione o tipo de solicitante para personalizarmos o atendimento.',
        `<div class="journey-cards-grid" id="journeyClientTypeGrid">
          <button class="journey-card ${JourneyState.clientType === 'individual' ? 'selected' : ''}" data-client-type="individual" type="button">
            <div class="journey-card-icon"><i class="fas fa-user"></i></div>
            <div class="journey-card-title">Pessoa física</div>
            <div class="journey-card-desc">Nome completo, e-mail e telefone.</div>
          </button>
          <button class="journey-card ${JourneyState.clientType === 'company' ? 'selected' : ''}" data-client-type="company" type="button">
            <div class="journey-card-icon"><i class="fas fa-building"></i></div>
            <div class="journey-card-title">Empresa ou organização</div>
            <div class="journey-card-desc">Razão social, responsável, e-mail, telefone e segmento.</div>
          </button>
        </div>`
      );
      container.querySelectorAll('[data-client-type]').forEach(card => {
        card.addEventListener('click', () => {
          JourneyState.clientType = card.dataset.clientType;
          container.querySelectorAll('[data-client-type]').forEach(c => c.classList.toggle('selected', c === card));
          saveDraft();
        });
      });
    },
    validate() {
      if (!JourneyState.clientType) {
        showStepError('Selecione se você é pessoa física ou empresa.');
        return false;
      }
      return true;
    }
  });
}

function buildClientIdentityStep() {
  return makeStep({
    id: 'client_identity',
    section: 'Identificação',
    title: 'Identificação',
    desc: 'Preencha seus dados.',
    assistantMessage: 'Agora, identifique-se.',
    render(container) {
      const isCompany = JourneyState.clientType === 'company';
      const html = isCompany ? `
        <div class="journey-form-group">
          <label for="journeyCompanyName">Nome da empresa / organização <span class="required">*</span></label>
          <input type="text" id="journeyCompanyName" class="journey-input" maxlength="150"
                 placeholder="Razão social ou nome fantasia" value="${escapeHtml(JourneyState.companyName || '')}" />
          ${fieldError('journeyCompanyNameError')}
        </div>
        <div class="journey-form-group">
          <label for="journeyContactName">Nome do responsável <span class="required">*</span></label>
          <input type="text" id="journeyContactName" class="journey-input" maxlength="120"
                 placeholder="Pessoa de contato" value="${escapeHtml(JourneyState.contactName || '')}" />
          ${fieldError('journeyContactNameError')}
        </div>
        <div class="journey-form-group">
          <label for="journeyCompanySegment">Segmento de atuação</label>
          <input type="text" id="journeyCompanySegment" class="journey-input" maxlength="120"
                 placeholder="Ex.: tecnologia, saúde, educação..."
                 value="${escapeHtml(JourneyState.companySegment || '')}" />
        </div>
      ` : `
        <div class="journey-form-group">
          <label for="journeyClientName">Nome completo <span class="required">*</span></label>
          <input type="text" id="journeyClientName" class="journey-input" maxlength="120"
                 placeholder="Seu nome completo" value="${escapeHtml(JourneyState.clientName || '')}" />
          ${fieldError('journeyClientNameError')}
        </div>
      `;

      container.innerHTML = stepShell('Identificação', isCompany ? 'Sobre a empresa e o responsável.' : 'Seu nome completo.', html);

      const bind = (id, key) => {
        const el = container.querySelector(`#${id}`);
        el?.addEventListener('input', () => {
          JourneyState[key] = el.value.trim();
          debouncedSaveDraft();
        });
      };
      if (isCompany) {
        bind('journeyCompanyName', 'companyName');
        bind('journeyContactName', 'contactName');
        bind('journeyCompanySegment', 'companySegment');
      } else {
        bind('journeyClientName', 'clientName');
      }
    },
    validate() {
      if (JourneyState.clientType === 'company') {
        if (!String(JourneyState.companyName || '').trim()) {
          showStepError('Informe o nome da empresa.'); return false;
        }
        if (!String(JourneyState.contactName || '').trim()) {
          showStepError('Informe o nome do responsável.'); return false;
        }
      } else {
        if (!String(JourneyState.clientName || '').trim()) {
          showStepError('Informe seu nome completo.'); return false;
        }
      }
      return true;
    }
  });
}

function buildClientEmailStep() {
  return textStep({
    id: 'client_email',
    section: 'Identificação',
    title: 'E-mail de contato',
    desc: 'Usaremos este e-mail para retornar sua solicitação.',
    stateKey: 'clientEmail',
    required: true,
    placeholder: 'seu@email.com',
    type: 'email',
    maxlength: 150,
    assistantMessage: 'Qual é o melhor e-mail para contato?'
  });
}

function buildClientPhoneStep() {
  return makeStep({
    id: 'client_phone',
    section: 'Identificação',
    title: 'Telefone / WhatsApp',
    desc: 'Opcional. Recomendamos informar para agilizar o contato.',
    assistantMessage: 'Deseja informar um telefone para contato? (opcional)',
    render(container) {
      const country = JourneyState.clientPhoneCountry || '55';
      const national = JourneyState.clientPhoneNational || '';
      const countryObj = getCountryByCode(country);

      const countryOptions = [
        ['55', '🇧🇷 +55'], ['1', '🇺🇸 +1'], ['351', '🇵🇹 +351'], ['54', '🇦🇷 +54'],
        ['56', '🇨🇱 +56'], ['57', '🇨🇴 +57'], ['52', '🇲🇽 +52'], ['44', '🇬🇧 +44'],
        ['49', '🇩🇪 +49'], ['33', '🇫🇷 +33'], ['34', '🇪🇸 +34'], ['39', '🇮🇹 +39'],
        ['81', '🇯🇵 +81'], ['86', '🇨🇳 +86'], ['91', '🇮🇳 +91'], ['61', '🇦🇺 +61']
      ].map(([v, l]) => `<option value="${v}" ${v === country ? 'selected' : ''}>${l}</option>`).join('');

      container.innerHTML = stepShell(
        'Telefone / WhatsApp',
        'Informe seu telefone com código do país. A formatação é automática.',
        `<div class="journey-form-group">
          <label for="journeyClientPhoneNational">Telefone / WhatsApp <span class="optional">(opcional)</span></label>
          <div class="journey-phone-group">
            <select id="journeyClientPhoneCountry" class="journey-phone-country" aria-label="Código do país">${countryOptions}</select>
            <input type="tel" id="journeyClientPhoneNational" class="journey-input journey-phone-input"
                   inputmode="numeric" maxlength="20"
                   placeholder="${escapeHtml(countryObj.example)}"
                   value="${escapeHtml(formatPhone(national, country))}" />
          </div>
          <span class="journey-hint"><i class="fas fa-info-circle"></i> Digite apenas os números.</span>
        </div>`
      );

      const countryEl = container.querySelector('#journeyClientPhoneCountry');
      const nationalEl = container.querySelector('#journeyClientPhoneNational');

      const applyMask = () => {
        const cc = countryEl.value;
        const countryData = getCountryByCode(cc);
        const digits = extractDigits(nationalEl.value).slice(0, countryData.nationalDigits);
        const formatted = formatPhone(digits, cc);
        if (nationalEl.value !== formatted) nationalEl.value = formatted;
        nationalEl.placeholder = countryData.example;
        JourneyState.clientPhoneCountry = cc;
        JourneyState.clientPhoneNational = digits;
        JourneyState.clientPhone = composePhone(digits, cc);
      };

      nationalEl.addEventListener('input', () => { applyMask(); debouncedSaveDraft(); });
      countryEl.addEventListener('change', () => { applyMask(); saveDraft(); });
    }
  });
}

function buildCategoryStep() {
  return makeStep({
    id: 'category',
    section: 'Serviço',
    title: 'Escolha uma categoria',
    desc: 'Selecione o tipo de serviço que mais combina com o que você procura.',
    assistantMessage: 'Qual categoria de serviço você procura?',
    render(container) {
      const cards = CATEGORIES_DB.map(cat => `
        <button class="journey-card ${JourneyState.category === cat.id ? 'selected' : ''}"
                data-category="${escapeHtml(cat.id)}" type="button">
          <div class="journey-card-icon"><i class="fas ${escapeHtml(cat.icon || 'fa-layer-group')}"></i></div>
          <div class="journey-card-title">${escapeHtml(cat.title)}</div>
          <div class="journey-card-desc">${escapeHtml(cat.description || '')}</div>
        </button>`).join('');

      container.innerHTML = stepShell(
        'Escolha uma categoria',
        'Selecione o tipo de serviço que mais combina com o que você procura.',
        `<div class="journey-cards-grid" id="journeyCategoriesGrid">${cards}</div>`
      );

      container.querySelectorAll('[data-category]').forEach(card => {
        card.addEventListener('click', () => {
          const newCat = card.dataset.category;
          if (JourneyState.category !== newCat) {
            JourneyState.category = newCat;
            JourneyState.subcategory = null;
            JourneyState.projectType = '';
            JourneyState.requirements = {};
          }
          container.querySelectorAll('[data-category]').forEach(c => c.classList.toggle('selected', c === card));
          saveDraft();
        });
      });
    },
    validate() {
      if (!JourneyState.category) {
        showStepError('Selecione uma categoria.');
        return false;
      }
      return true;
    }
  });
}

function buildServiceStep() {
  return makeStep({
    id: 'service',
    section: 'Serviço',
    title: 'Escolha um serviço',
    desc: 'Estas são as opções disponíveis na categoria selecionada.',
    assistantMessage: 'Agora, escolha o serviço específico dentro da categoria.',
    render(container) {
      const cat = findCategoryById(JourneyState.category);
      if (!cat) {
        container.innerHTML = stepShell('Escolha um serviço', 'Selecione uma categoria primeiro.', '<p class="journey-hint">Volte e escolha uma categoria.</p>');
        return;
      }
      const cards = cat.subcategories.map(sub => `
        <button class="journey-card ${JourneyState.subcategory === sub.id ? 'selected' : ''}"
                data-subcategory="${escapeHtml(sub.id)}" type="button">
          <div class="journey-card-icon"><i class="fas ${escapeHtml(sub.icon || 'fa-diagram-project')}"></i></div>
          <div class="journey-card-title">${escapeHtml(sub.title)}</div>
          <div class="journey-card-desc">${escapeHtml(sub.description || '')}</div>
        </button>`).join('');

      container.innerHTML = stepShell(
        'Escolha um serviço',
        'Estas são as opções disponíveis na categoria selecionada.',
        `<div class="journey-cards-grid" id="journeyServicesGrid">${cards}</div>`
      );

      container.querySelectorAll('[data-subcategory]').forEach(card => {
        card.addEventListener('click', () => {
          const newSub = card.dataset.subcategory;
          if (JourneyState.subcategory !== newSub) {
            JourneyState.subcategory = newSub;
            JourneyState.projectType = '';
            JourneyState.requirements = {};
          }
          container.querySelectorAll('[data-subcategory]').forEach(c => c.classList.toggle('selected', c === card));
          saveDraft();
          // Recalcula total agora que sabemos a subcategoria
          updateProgressUI();
        });
      });
    },
    validate() {
      if (!JourneyState.subcategory) {
        showStepError('Selecione um serviço.');
        return false;
      }
      return true;
    }
  });
}

function buildProjectTypeStep() {
  return makeStep({
    id: 'project_type',
    section: 'Serviço',
    title: 'Qual o tipo de projeto?',
    desc: 'Escolha a modalidade que melhor descreve sua necessidade.',
    assistantMessage: 'Qual tipo de projeto se encaixa melhor?',
    render(container) {
      const sub = findSubcategoryById(JourneyState.category, JourneyState.subcategory);
      const types = sub?.projectTypes || [];
      const cards = types.map(t => `
        <button class="journey-card ${JourneyState.projectType === t ? 'selected' : ''}"
                data-project-type="${escapeHtml(t)}" type="button">
          <div class="journey-card-icon"><i class="fas fa-diagram-project"></i></div>
          <div class="journey-card-title">${escapeHtml(t)}</div>
        </button>`).join('');

      container.innerHTML = stepShell(
        'Qual o tipo de projeto?',
        'Escolha a modalidade que melhor descreve sua necessidade.',
        `<div class="journey-cards-grid" id="journeyTypesGrid">${cards}</div>`
      );

      container.querySelectorAll('[data-project-type]').forEach(card => {
        card.addEventListener('click', () => {
          JourneyState.projectType = card.dataset.projectType;
          container.querySelectorAll('[data-project-type]').forEach(c => c.classList.toggle('selected', c === card));
          saveDraft();
        });
      });
    },
    validate() {
      if (!JourneyState.projectType) {
        showStepError('Selecione o tipo de projeto.');
        return false;
      }
      return true;
    }
  });
}

function buildRequirementStep(req) {
  const stateKey = `requirements.${req.id}`;
  const getVal = () => JourneyState.requirements?.[req.id];

  return makeStep({
    id: `req_${req.id}`,
    section: 'Requisitos',
    title: req.label,
    desc: 'Pergunta específica para o seu tipo de projeto.',
    assistantMessage: 'Detalhe um pouco mais sobre os requisitos.',
    render(container) {
      const star = req.required ? ' <span class="required">*</span>' : '';
      const placeholder = req.placeholder ? escapeHtml(req.placeholder) : '';
      const val = getVal();

      let body = '';
      if (req.type === 'textarea') {
        body = `<div class="journey-form-group">
          <textarea id="req_${req.id}" class="journey-textarea" rows="3" maxlength="1500"
                    placeholder="${placeholder}">${escapeHtml(val || '')}</textarea>
        </div>`;
      } else if (req.type === 'text') {
        body = `<div class="journey-form-group">
          <input type="text" id="req_${req.id}" class="journey-input" maxlength="300"
                 placeholder="${placeholder}" value="${escapeHtml(val || '')}" />
        </div>`;
      } else if (req.type === 'radio') {
        const opts = (req.options || []).map(o => {
          const checked = val === o ? 'checked' : '';
          return `<label class="journey-radio">
            <input type="radio" name="req_${req.id}" value="${escapeHtml(o)}" ${checked} />
            <span>${escapeHtml(o)}</span>
          </label>`;
        }).join('');
        body = `<div class="journey-form-group"><div class="journey-radio-group">${opts}</div></div>`;
      } else if (req.type === 'checkboxes') {
        const arr = Array.isArray(val) ? val : [];
        const opts = (req.options || []).map(o => {
          const checked = arr.includes(o) ? 'checked' : '';
          return `<label class="journey-checkbox">
            <input type="checkbox" value="${escapeHtml(o)}" ${checked} />
            <span>${escapeHtml(o)}</span>
          </label>`;
        }).join('');
        body = `<div class="journey-form-group"><div class="journey-checkbox-grid">${opts}</div></div>`;
      }

      container.innerHTML = stepShell(req.label, '', body);
      // remove título duplicado (já está no stepShell)
      const titleEl = container.querySelector('.journey-step-title');
      if (titleEl) titleEl.innerHTML = escapeHtml(req.label) + star;

      const getReq = (k) => {
        if (!JourneyState.requirements) JourneyState.requirements = {};
        if (!(k in JourneyState.requirements)) JourneyState.requirements[k] = req.type === 'checkboxes' ? [] : '';
        return JourneyState.requirements;
      };

      if (req.type === 'textarea' || req.type === 'text') {
        const el = container.querySelector(`#req_${req.id}`);
        el?.addEventListener('input', () => {
          const r = getReq(req.id);
          r[req.id] = el.value.trim();
          debouncedSaveDraft();
        });
      } else if (req.type === 'radio') {
        container.querySelectorAll(`input[name="req_${req.id}"]`).forEach(r => {
          r.addEventListener('change', () => {
            if (r.checked) {
              const rd = getReq(req.id);
              rd[req.id] = r.value;
              saveDraft();
            }
          });
        });
      } else if (req.type === 'checkboxes') {
        const rd = getReq(req.id);
        if (!Array.isArray(rd[req.id])) rd[req.id] = [];
        container.querySelectorAll(`input[type="checkbox"]`).forEach(cb => {
          cb.addEventListener('change', () => {
            const arr = rd[req.id];
            if (cb.checked) { if (!arr.includes(cb.value)) arr.push(cb.value); }
            else { const i = arr.indexOf(cb.value); if (i >= 0) arr.splice(i, 1); }
            saveDraft();
          });
        });
      }
    },
    validate() {
      if (!req.required) return true;
      const v = getVal();
      const empty = v == null || (typeof v === 'string' && v.trim() === '') || (Array.isArray(v) && v.length === 0);
      if (empty) {
        showStepError('Responda esta pergunta para continuar.');
        return false;
      }
      return true;
    }
  });
}

/* ---- E23–E37: Identidade, Conteúdo, Infraestrutura, Prazo, Comercial ---- */

const buildVisualIdentityStep = () => radioStep({
  id: 'has_visual_identity', section: 'Identidade visual',
  title: 'O projeto já possui identidade visual?',
  desc: 'Logo, cores e tipografia definidos.',
  stateKey: 'hasVisualIdentity',
  options: [
    { value: 'sim', label: 'Sim' },
    { value: 'nao', label: 'Não' },
    { value: 'parcial', label: 'Parcialmente' }
  ],
  assistantMessage: 'Vamos falar sobre a aparência visual do projeto.'
});

const buildBrandColorsStep = () => textStep({
  id: 'brand_colors', section: 'Identidade visual',
  title: 'Existem cores específicas?',
  desc: 'Descreva as cores que devem ser usadas ou evitadas.',
  stateKey: 'brandColors', placeholder: 'Ex.: azul, branco, dourado...',
  maxlength: 200
});

const buildReferencesStep = () => textareaStep({
  id: 'references', section: 'Identidade visual',
  title: 'Referências visuais',
  desc: 'Cole links ou descreva referências de sites, apps, jogos.',
  stateKey: 'references', placeholder: 'Ex.: gosto do estilo do app X, do site Y...',
  maxlength: 1000
});

const buildElementsToAvoidStep = () => textareaStep({
  id: 'elements_to_avoid', section: 'Identidade visual',
  title: 'Elementos que devem ser evitados',
  desc: 'O que não deve aparecer no projeto.',
  stateKey: 'elementsToAvoid', placeholder: 'Ex.: cores escuras, animações excessivas...',
  maxlength: 1000
});

const buildResourcesStep = () => checkboxGroupStep({
  id: 'resources', section: 'Conteúdo',
  title: 'Recursos disponíveis',
  desc: 'O que você já possui?',
  stateKey: 'availableResources',
  options: ['Textos', 'Logotipo', 'Fotografias', 'Ilustrações', 'Documentos', 'Banco de dados', 'Código-fonte', 'Roteiros', 'Referências']
});

const buildNeedsContentCreationStep = () => radioStep({
  id: 'needs_content_creation', section: 'Conteúdo',
  title: 'A FGP precisará produzir os materiais ausentes?',
  desc: 'Considerando o que você já possui.',
  stateKey: 'needsContentCreation',
  options: [
    { value: 'sim', label: 'Sim' },
    { value: 'nao', label: 'Não' },
    { value: 'parcial', label: 'Parcialmente' }
  ]
});

const buildHasDomainStep = () => radioStep({
  id: 'has_domain', section: 'Infraestrutura',
  title: 'O projeto já possui domínio?',
  desc: 'Ex.: meusite.com.br',
  stateKey: 'hasDomain',
  options: [{ value: 'sim', label: 'Sim' }, { value: 'nao', label: 'Não' }]
});

const buildHasHostingStep = () => radioStep({
  id: 'has_hosting', section: 'Infraestrutura',
  title: 'O projeto já possui hospedagem?',
  desc: 'Servidor ou serviço de hospedagem configurado.',
  stateKey: 'hasHosting',
  options: [{ value: 'sim', label: 'Sim' }, { value: 'nao', label: 'Não' }]
});

const buildNeedsIntegrationsStep = () => radioStep({
  id: 'needs_integrations', section: 'Infraestrutura',
  title: 'Será necessário integrar com outros sistemas?',
  desc: 'APIs, ERPs, gateways de pagamento, etc.',
  stateKey: 'needsIntegrations',
  options: [{ value: 'sim', label: 'Sim' }, { value: 'nao', label: 'Não' }]
});

const buildIntegrationDetailsStep = () => textareaStep({
  id: 'integration_details', section: 'Infraestrutura',
  title: 'Detalhes das integrações',
  desc: 'Quais sistemas devem ser integrados e por quê?',
  stateKey: 'integrationDetails',
  placeholder: 'Ex.: integração com sistema de pagamento, ERP, redes sociais...',
  maxlength: 1000
});

function buildDeadlineTypeStep() {
  return makeStep({
    id: 'deadline_type',
    section: 'Prazo',
    title: 'Qual é a sua expectativa de prazo?',
    desc: 'A FGP avaliará a viabilidade após analisar o escopo.',
    assistantMessage: 'Qual sua expectativa de prazo?',
    render(container) {
      const options = [
        { value: 'flexivel', label: 'Flexível' },
        { value: 'asap', label: 'O quanto antes' },
        { value: 'especifica', label: 'Data específica' },
        { value: 'indefinido', label: 'Ainda não defini' }
      ];
      const optsHtml = options.map(o => `
        <label class="journey-radio">
          <input type="radio" name="deadlineType" value="${o.value}" ${JourneyState.deadlineType === o.value ? 'checked' : ''} />
          <span>${o.label}</span>
        </label>`).join('');

      const showDate = JourneyState.deadlineType === 'especifica';
      container.innerHTML = stepShell(
        'Qual é a sua expectativa de prazo?',
        'A FGP avaliará a viabilidade do prazo após analisar o escopo.',
        `<div class="journey-form-group"><div class="journey-radio-group">${optsHtml}</div></div>
         <div class="journey-form-group" id="journeyDeadlineDateGroup" style="display:${showDate ? '' : 'none'};">
           <label for="journeyDeadlineDate">Data desejada</label>
           <input type="date" id="journeyDeadlineDate" class="journey-input" value="${escapeHtml(JourneyState.deadlineDate || '')}" />
         </div>`
      );

      container.querySelectorAll('input[name="deadlineType"]').forEach(r => {
        r.addEventListener('change', () => {
          JourneyState.deadlineType = r.value;
          const dg = container.querySelector('#journeyDeadlineDateGroup');
          if (dg) dg.style.display = r.value === 'especifica' ? '' : 'none';
          saveDraft();
        });
      });
      container.querySelector('#journeyDeadlineDate')?.addEventListener('change', (e) => {
        JourneyState.deadlineDate = e.target.value;
        saveDraft();
      });
    }
  });
}

const buildPriorityStep = () => radioStep({
  id: 'priority', section: 'Prazo',
  title: 'Qual a prioridade do projeto?',
  desc: 'Sua expectativa (não é uma garantia de atendimento).',
  stateKey: 'priority',
  options: [
    { value: 'baixa', label: 'Baixa' },
    { value: 'normal', label: 'Normal' },
    { value: 'alta', label: 'Alta' },
    { value: 'urgente', label: 'Urgente' }
  ]
});

function buildPaymentStep() {
  return makeStep({
    id: 'payment',
    section: 'Comercial',
    title: 'Pagamento da produção',
    desc: 'Como prefere estruturar o investimento de desenvolvimento?',
    assistantMessage: 'Vamos às preferências comerciais.',
    render(container) {
      container.innerHTML = stepShell(
        'Pagamento da produção',
        'Escolha a modalidade de pagamento do investimento de desenvolvimento.',
        `<div class="journey-cards-grid" id="journeyPaymentGrid">
          <button class="journey-card ${JourneyState.payment === 'À vista' ? 'selected' : ''}" data-payment="À vista" type="button">
            <div class="journey-card-icon"><i class="fas fa-money-bill-wave"></i></div>
            <div class="journey-card-title">À vista</div>
            <div class="journey-card-desc">Pagamento integral do investimento de desenvolvimento.</div>
          </button>
          <button class="journey-card ${JourneyState.payment === 'Parcelado' ? 'selected' : ''}" data-payment="Parcelado" type="button">
            <div class="journey-card-icon"><i class="fas fa-calendar-days"></i></div>
            <div class="journey-card-title">Parcelado</div>
            <div class="journey-card-desc">Pagamento dividido em parcelas conforme a proposta.</div>
          </button>
        </div>`
      );
      container.querySelectorAll('[data-payment]').forEach(card => {
        card.addEventListener('click', () => {
          JourneyState.payment = card.dataset.payment;
          container.querySelectorAll('[data-payment]').forEach(c => c.classList.toggle('selected', c === card));
          saveDraft();
        });
      });
    },
    validate() {
      if (!JourneyState.payment) {
        showStepError('Selecione a forma de pagamento da produção.');
        return false;
      }
      return true;
    }
  });
}

function buildMaintenanceStep() {
  return makeStep({
    id: 'maintenance',
    section: 'Comercial',
    title: 'Manutenção',
    desc: 'Deseja incluir um plano de manutenção?',
    render(container) {
      container.innerHTML = stepShell(
        'Manutenção',
        'A manutenção é opcional e independente do investimento de desenvolvimento.',
        `<div class="journey-cards-grid" id="journeyMaintenanceGrid">
          <button class="journey-card ${JourneyState.maintenance === 'Mensal' ? 'selected' : ''}" data-maintenance="Mensal" type="button">
            <div class="journey-card-icon"><i class="fas fa-calendar"></i></div>
            <div class="journey-card-title">Plano mensal</div>
            <div class="journey-card-desc">Recorrente mensal, maior flexibilidade.</div>
          </button>
          <button class="journey-card ${JourneyState.maintenance === 'Anual' ? 'selected' : ''}" data-maintenance="Anual" type="button">
            <div class="journey-card-icon"><i class="fas fa-calendar-check"></i></div>
            <div class="journey-card-title">Plano anual</div>
            <div class="journey-card-desc">12 meses antecipados, desconto de 5% a 10% quando aplicável.</div>
          </button>
          <button class="journey-card ${JourneyState.maintenance === 'Não desejo contratar agora' ? 'selected' : ''}" data-maintenance="Não desejo contratar agora" type="button">
            <div class="journey-card-icon"><i class="fas fa-circle-xmark"></i></div>
            <div class="journey-card-title">Não contratar agora</div>
            <div class="journey-card-desc">Solicite o orçamento sem manutenção inicialmente.</div>
          </button>
        </div>`
      );
      container.querySelectorAll('[data-maintenance]').forEach(card => {
        card.addEventListener('click', () => {
          JourneyState.maintenance = card.dataset.maintenance;
          container.querySelectorAll('[data-maintenance]').forEach(c => c.classList.toggle('selected', c === card));
          saveDraft();
        });
      });
    }
  });
}

const buildCommercialObservationsStep = () => textareaStep({
  id: 'commercial_observations', section: 'Comercial',
  title: 'Observações comerciais',
  desc: 'Alguma condição ou dúvida que gostaria de discutir?',
  stateKey: 'commercialObservations',
  placeholder: 'Escreva aqui se necessário...',
  maxlength: 1000
});

/* ---- E38: Revisão ---- */

function buildReviewStep() {
  return makeStep({
    id: 'review',
    section: 'Revisão',
    title: 'Revisão do pedido',
    desc: 'Confira suas escolhas antes de enviar.',
    assistantMessage: 'Confira suas respostas antes de enviar.',
    render(container) {
      container.innerHTML = stepShell(
        'Revisão do pedido',
        'Confira suas escolhas. Use "Editar" para voltar a qualquer etapa.',
        `<div class="journey-review" id="journeyReviewSummary"></div>
         <div class="journey-form-group">
           <label>Anexos <span class="optional">(opcional · até 5 imagens)</span></label>
           <div class="journey-upload-area" id="journeyUploadArea" role="button" tabindex="0">
             <i class="fas fa-cloud-arrow-up journey-upload-icon"></i>
             <p>Clique para selecionar arquivos</p>
             <p class="journey-formats">JPEG, PNG ou WebP · máx. 5 MB cada · até 5 arquivos</p>
           </div>
           <input type="file" id="journeyFileInput" class="file-input-hidden"
                  accept="image/jpeg,image/png,image/webp" multiple />
           <ul class="journey-files-list" id="journeyFilesList"></ul>
           <span class="journey-field-error" id="journeyFileError"></span>
         </div>
         <div class="journey-external-notice">
           <i class="fas fa-circle-info"></i>
           <p>Alguns projetos podem exigir serviços de fornecedores externos. Custos separados na proposta.</p>
         </div>
         <div class="journey-submit-feedback" id="journeySubmitFeedback"></div>`
      );
      renderReviewSummary(container);
      renderFilesList(container);
      setupFilesUpload(container);
    }
  });
}

/* ============================================================
   7. CONSTRUÇÃO DO PERCURSO ATIVO
   ============================================================ */

function buildActiveSteps() {
  const steps = [];

  // Bloco A — Identificação
  steps.push(buildClientTypeStep());
  steps.push(buildClientIdentityStep());
  steps.push(buildClientEmailStep());
  steps.push(buildClientPhoneStep());

  // Bloco B — Serviço
  steps.push(buildCategoryStep());
  steps.push(buildServiceStep());

  const sub = findSubcategoryById(JourneyState.category, JourneyState.subcategory);
  if (sub && Array.isArray(sub.projectTypes) && sub.projectTypes.length > 0) {
    steps.push(buildProjectTypeStep());
  }

  // Bloco C — Projeto
  steps.push(textStep({
    id: 'project_name', section: 'Projeto',
    title: 'Nome do projeto', desc: 'Como você chama essa ideia?',
    stateKey: 'projectName', required: true,
    placeholder: 'Ex.: App de agendamento para meu salão', maxlength: 150,
    assistantMessage: 'Sobre o seu projeto — não precisa usar termos técnicos.'
  }));
  steps.push(textareaStep({
    id: 'project_context', section: 'Projeto',
    title: 'Contexto da necessidade', desc: 'O que motivou a busca por este projeto?',
    stateKey: 'projectContext', maxlength: 1000,
    placeholder: 'O que aconteceu que fez você procurar esta solução?'
  }));
  steps.push(textareaStep({
    id: 'project_problem', section: 'Projeto',
    title: 'Qual problema precisa ser resolvido?', desc: 'Descreva a situação atual.',
    stateKey: 'projectProblem', required: true, maxlength: 1500,
    placeholder: 'Descreva a situação atual e o problema a ser solucionado.'
  }));
  steps.push(textareaStep({
    id: 'project_objective', section: 'Projeto',
    title: 'Objetivo principal', desc: 'O que você espera alcançar?',
    stateKey: 'projectObjective', maxlength: 1000,
    placeholder: 'O que você espera alcançar com este projeto?'
  }));
  steps.push(textareaStep({
    id: 'expected_result', section: 'Projeto',
    title: 'Resultado esperado', desc: 'Como você imagina o projeto pronto?',
    stateKey: 'expectedResult', maxlength: 1000,
    placeholder: 'Descreva o resultado final desejado.'
  }));
  steps.push(textareaStep({
    id: 'target_audience', section: 'Projeto',
    title: 'Quem utilizará ou acessará o projeto?', desc: 'Descreva o público-alvo.',
    stateKey: 'targetAudience', required: true, maxlength: 1000,
    placeholder: 'Ex.: clientes da minha empresa, funcionários, estudantes...'
  }));
  steps.push(textareaStep({
    id: 'audience_action', section: 'Projeto',
    title: 'O que se espera que essas pessoas façam?', desc: 'Qual a ação desejada?',
    stateKey: 'audienceAction', maxlength: 1000,
    placeholder: 'Ex.: comprar, agendar, consultar informações...'
  }));

  // Bloco D — Requisitos (dinâmicos por subcategoria)
  const reqs = getRequirementsFor(JourneyState.category, JourneyState.subcategory);
  reqs.forEach(req => steps.push(buildRequirementStep(req)));

  // Bloco E — Identidade visual
  steps.push(buildVisualIdentityStep());
  steps.push(buildBrandColorsStep());
  steps.push(buildReferencesStep());
  steps.push(buildElementsToAvoidStep());

  // Bloco F — Conteúdo
  steps.push(buildResourcesStep());
  steps.push(buildNeedsContentCreationStep());

  // Bloco G — Infraestrutura
  steps.push(buildHasDomainStep());
  steps.push(buildHasHostingStep());
  steps.push(buildNeedsIntegrationsStep());
  steps.push(buildIntegrationDetailsStep());

  // Bloco H — Prazo (data fundida no tipo)
  steps.push(buildDeadlineTypeStep());
  steps.push(buildPriorityStep());

  // Bloco I — Comercial
  steps.push(buildPaymentStep());
  steps.push(buildMaintenanceStep());
  steps.push(buildCommercialObservationsStep());

  // Bloco J — Revisão
  steps.push(buildReviewStep());

  return steps;
}

/* ============================================================
   8. NAVEGAÇÃO
   ============================================================ */

let currentSteps = [];

function getCurrentStep() {
  return currentSteps[JourneyState.step] || null;
}

function renderCurrentStep() {
  const container = $id('journeyContent');
  const step = getCurrentStep();
  if (!container || !step) return;

  container.innerHTML = '';
  clearStepErrors();
  try {
    step.render(container);
  } catch (err) {
    console.error('[FGP][assistant] Erro ao renderizar etapa:', step.id, err);
    container.innerHTML = `<p class="journey-hint">Erro ao carregar esta etapa. Volte e tente novamente.</p>`;
  }
}

function updateProgressUI() {
  const fill = $id('journeyProgressFill');
  const text = $id('journeyProgressText');
  if (!fill || !text) return;

  const idx = JourneyState.step;
  const total = currentSteps.length;
  const totalKnown = Boolean(JourneyState.category && JourneyState.subcategory);

  if (totalKnown && total > 0) {
    const pos = idx + 1;
    text.textContent = `Etapa ${pos} de ${total}`;
    fill.style.width = `${(pos / total) * 100}%`;
  } else {
    text.textContent = `Etapa ${idx + 1}`;
    fill.style.width = `${((idx + 1) / Math.max(currentSteps.length, 1)) * 100}%`;
  }
}

function updateAssistantMessage() {
  const bubble = $id('journeyAssistantText');
  const step = getCurrentStep();
  if (bubble && step) bubble.textContent = step.assistantMessage || 'Vamos continuar.';
}

function updateFooterButtons() {
  const backBtn = $id('journeyBackBtn');
  const nextBtn = $id('journeyNextBtn');
  if (!backBtn || !nextBtn) return;

  const idx = JourneyState.step;
  const isFirst = idx === 0;
  const isLast = idx === currentSteps.length - 1;
  const step = getCurrentStep();

  backBtn.style.display = isFirst ? 'none' : '';

  if (step?.id === 'review') {
    nextBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Enviar solicitação';
  } else if (isLast) {
    nextBtn.innerHTML = '<i class="fas fa-check"></i> Finalizar';
  } else {
    nextBtn.innerHTML = 'Continuar <i class="fas fa-arrow-right"></i>';
  }
}

function renderAll() {
  renderCurrentStep();
  updateProgressUI();
  updateAssistantMessage();
  updateFooterButtons();
  scrollJourneyToTop();
}

function navigateTo(index) {
  if (index < 0 || index >= currentSteps.length) return;
  JourneyState.step = index;
  saveDraft();
  renderAll();
}

function goNext() {
  const step = getCurrentStep();
  if (!step) return;
  if (!step.validate()) return;
  if (JourneyState.step >= currentSteps.length - 1) {
    handleSubmit();
    return;
  }
  navigateTo(JourneyState.step + 1);
}

function goPrev() {
  if (JourneyState.step <= 0) return;
  navigateTo(JourneyState.step - 1);
}

function goToStepId(id) {
  const idx = currentSteps.findIndex(s => s.id === id);
  if (idx >= 0) navigateTo(idx);
}

function scrollJourneyToTop() {
  const content = $id('journeyContent');
  if (content) content.scrollTop = 0;
}

/**
 * Reconstrói a lista de etapas ativas.
 * Chamado sempre que uma escolha altera o conjunto de etapas aplicáveis
 * (client_type, category, subcategory). Preserva o ID da etapa atual
 * para evitar saltos indesejados.
 */
function rebuildStepList() {
  const currentId = getCurrentStep()?.id;
  currentSteps = buildActiveSteps();

  if (currentId) {
    const newIdx = currentSteps.findIndex(s => s.id === currentId);
    if (newIdx >= 0) {
      JourneyState.step = newIdx;
    } else {
      JourneyState.step = Math.min(JourneyState.step, currentSteps.length - 1);
    }
  } else {
    JourneyState.step = 0;
  }
}

/* ============================================================
   9. REVISÃO (fonte da verdade: JourneyState)
   ============================================================ */

function renderReviewSummary(container) {
  const root = container.querySelector('#journeyReviewSummary');
  if (!root) return;

  const sections = [
    {
      title: 'Dados do solicitante',
      stepId: 'client_type',
      rows: [
        ['Tipo', JourneyState.clientType === 'company' ? 'Empresa' : JourneyState.clientType === 'individual' ? 'Pessoa física' : null],
        ['Nome', JourneyState.clientType === 'company' ? JourneyState.companyName : JourneyState.clientName],
        ['Responsável', JourneyState.contactName],
        ['E-mail', JourneyState.clientEmail],
        ['Telefone', JourneyState.clientPhone],
        ['Segmento', JourneyState.companySegment]
      ]
    },
    {
      title: 'Categoria e serviço',
      stepId: 'category',
      rows: [
        ['Categoria', getCategoryTitle()],
        ['Serviço', getSubcategoryTitle()],
        ['Tipo de projeto', JourneyState.projectType]
      ]
    },
    {
      title: 'Identificação do projeto',
      stepId: 'project_name',
      rows: [
        ['Nome do projeto', JourneyState.projectName],
        ['Contexto', JourneyState.projectContext],
        ['Problema', JourneyState.projectProblem],
        ['Objetivo', JourneyState.projectObjective],
        ['Resultado esperado', JourneyState.expectedResult]
      ]
    },
    {
      title: 'Público-alvo',
      stepId: 'target_audience',
      rows: [
        ['Público-alvo', JourneyState.targetAudience],
        ['Ação esperada', JourneyState.audienceAction]
      ]
    },
    {
      title: 'Requisitos e funcionalidades',
      stepId: 'req_' + (getRequirementsFor(JourneyState.category, JourneyState.subcategory)[0]?.id || ''),
      rows: buildRequirementsRows()
    },
    {
      title: 'Identidade visual',
      stepId: 'has_visual_identity',
      rows: [
        ['Possui identidade visual', formatYesNo(JourneyState.hasVisualIdentity)],
        ['Cores', JourneyState.brandColors],
        ['Referências', JourneyState.references],
        ['Evitar', JourneyState.elementsToAvoid]
      ]
    },
    {
      title: 'Materiais disponíveis',
      stepId: 'resources',
      rows: [
        ['Recursos', (JourneyState.availableResources || []).join(', ')],
        ['FGP deve produzir', formatYesNo(JourneyState.needsContentCreation)]
      ]
    },
    {
      title: 'Infraestrutura',
      stepId: 'has_domain',
      rows: [
        ['Domínio', formatYesNo(JourneyState.hasDomain)],
        ['Hospedagem', formatYesNo(JourneyState.hasHosting)],
        ['Integrações', formatYesNo(JourneyState.needsIntegrations)],
        ['Detalhes', JourneyState.integrationDetails]
      ]
    },
    {
      title: 'Prazo',
      stepId: 'deadline_type',
      rows: [
        ['Tipo de prazo', formatDeadline(JourneyState.deadlineType)],
        ['Data desejada', JourneyState.deadlineDate],
        ['Prioridade', JourneyState.priority]
      ]
    },
    {
      title: 'Preferências comerciais',
      stepId: 'payment',
      rows: [
        ['Pagamento', JourneyState.payment],
        ['Manutenção', JourneyState.maintenance],
        ['Observações', JourneyState.commercialObservations]
      ]
    },
    {
      title: 'Anexos',
      stepId: 'review',
      rows: [
        ['Arquivos', (JourneyState.files || []).map(f => f.name).join(', ')]
      ]
    }
  ];

  root.innerHTML = sections.map(s => renderReviewSection(s)).join('');

  root.querySelectorAll('[data-edit-step-id]').forEach(btn => {
    btn.addEventListener('click', () => goToStepId(btn.dataset.editStepId));
  });
}

function renderReviewSection({ title, stepId, rows }) {
  const visible = rows.filter(([, v]) => {
    if (v == null) return false;
    if (typeof v === 'string') return v.trim() !== '';
    if (Array.isArray(v)) return v.length > 0;
    return true;
  });

  const editBtn = `<button type="button" class="journey-review-edit" data-edit-step-id="${escapeHtml(stepId)}">
    <i class="fas fa-pen"></i> Editar
  </button>`;

  if (visible.length === 0) {
    return `<div class="journey-review-section">
      <div class="journey-review-header"><h4>${escapeHtml(title)}</h4>${editBtn}</div>
      <p class="journey-review-empty">Não informado.</p>
    </div>`;
  }

  return `<div class="journey-review-section">
    <div class="journey-review-header"><h4>${escapeHtml(title)}</h4>${editBtn}</div>
    <dl class="journey-review-list">
      ${visible.map(([label, value]) => `
        <div class="journey-review-row">
          <dt>${escapeHtml(label)}</dt>
          <dd>${escapeHtml(String(Array.isArray(value) ? value.join(', ') : value))}</dd>
        </div>`).join('')}
    </dl>
  </div>`;
}

function buildRequirementsRows() {
  const reqs = getRequirementsFor(JourneyState.category, JourneyState.subcategory);
  const rows = [];
  reqs.forEach(req => {
    const v = JourneyState.requirements?.[req.id];
    if (v == null) return;
    if (Array.isArray(v) && v.length === 0) return;
    if (typeof v === 'string' && v.trim() === '') return;
    rows.push([req.label, Array.isArray(v) ? v.join(', ') : v]);
  });
  return rows;
}

function formatYesNo(v) {
  if (v === 'sim') return 'Sim';
  if (v === 'nao') return 'Não';
  if (v === 'parcial') return 'Parcialmente';
  if (v == null || v === '') return null;
  return String(v);
}
function formatDeadline(v) {
  const m = { flexivel: 'Flexível', asap: 'O quanto antes', especifica: 'Data específica', indefinido: 'Ainda não definido' };
  return m[v] || null;
}

/* ============================================================
   10. ARQUIVOS
   ============================================================ */

function getFileIcon(mime) {
  if (!mime) return 'fa-file';
  if (mime.startsWith('image/')) return 'fa-file-image';
  return 'fa-file';
}

function renderFilesList(container) {
  const list = container.querySelector('#journeyFilesList');
  if (!list) return;

  const files = JourneyState.files || [];
  list.classList.toggle('has-files', files.length > 0);

  list.innerHTML = files.map((f, idx) => `
    <li class="journey-file-item">
      <div class="journey-file-icon"><i class="fas ${getFileIcon(f.type)}"></i></div>
      <div class="journey-file-info">
        <span class="journey-file-name">${escapeHtml(f.name)}</span>
        <span class="journey-file-size">${formatFileSize(f.size)}</span>
      </div>
      <button type="button" class="journey-file-remove" data-index="${idx}" aria-label="Remover ${escapeHtml(f.name)}">
        <i class="fas fa-xmark"></i>
      </button>
    </li>`).join('');

  list.querySelectorAll('.journey-file-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.index);
      if (!Number.isInteger(i)) return;
      JourneyState.files.splice(i, 1);
      renderFilesList(container);
      saveDraft();
    });
  });
}

function setupFilesUpload(container) {
  const area = container.querySelector('#journeyUploadArea');
  const input = container.querySelector('#journeyFileInput');
  if (!area || !input) return;

  area.addEventListener('click', () => input.click());
  area.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); }
  });
  area.addEventListener('dragover', (e) => { e.preventDefault(); area.classList.add('dragging'); });
  area.addEventListener('dragleave', () => area.classList.remove('dragging'));
  area.addEventListener('drop', (e) => {
    e.preventDefault();
    area.classList.remove('dragging');
    handleSelectedFiles(e.dataTransfer.files, container);
  });
  input.addEventListener('change', () => {
    handleSelectedFiles(input.files, container);
    input.value = '';
  });
}

function handleSelectedFiles(fileList, container) {
  if (!fileList || fileList.length === 0) return;
  const incoming = Array.from(fileList);
  const combined = [...(JourneyState.files || []), ...incoming];
  const { accepted, errors } = validateFilesArray(combined);
  JourneyState.files = accepted;
  renderFilesList(container);
  showFileError(errors.length > 0 ? errors.join(' ') : '');
  saveDraft();
}

/* ============================================================
   11. PAYLOAD E ENVIO (Forminit preservado)
   ============================================================ */

function buildForminitPayload() {
  return {
    client_type: JourneyState.clientType,
    client_name: JourneyState.clientName,
    client_email: JourneyState.clientEmail,
    client_phone: JourneyState.clientPhone,
    company_name: JourneyState.companyName,
    contact_name: JourneyState.contactName,
    company_segment: JourneyState.companySegment,
    category_id: JourneyState.category,
    category_title: getCategoryTitle(),
    subcategory_id: JourneyState.subcategory,
    subcategory_title: getSubcategoryTitle(),
    project_type: JourneyState.projectType,
    project_name: JourneyState.projectName,
    project_context: JourneyState.projectContext,
    project_problem: JourneyState.projectProblem,
    project_objective: JourneyState.projectObjective,
    expected_result: JourneyState.expectedResult,
    target_audience: JourneyState.targetAudience,
    audience_action: JourneyState.audienceAction,
    requirements_json: JSON.stringify(JourneyState.requirements || {}),
    has_visual_identity: JourneyState.hasVisualIdentity,
    brand_colors: JourneyState.brandColors,
    references: JourneyState.references,
    elements_to_avoid: JourneyState.elementsToAvoid,
    available_resources: (JourneyState.availableResources || []).join(', '),
    needs_content_creation: JourneyState.needsContentCreation,
    has_domain: JourneyState.hasDomain,
    has_hosting: JourneyState.hasHosting,
    needs_integrations: JourneyState.needsIntegrations,
    integration_details: JourneyState.integrationDetails,
    deadline_type: JourneyState.deadlineType,
    deadline_date: JourneyState.deadlineDate,
    priority: JourneyState.priority,
    payment: JourneyState.payment,
    maintenance: JourneyState.maintenance,
    commercial_observations: JourneyState.commercialObservations,
    attachments_names: (JourneyState.files || []).map(f => f.name).join(', '),
    submitted_at: new Date().toISOString(),
    source: 'fgp-tech-journey'
  };
}

let isSubmitting = false;

async function handleSubmit() {
  if (isSubmitting) return;
  const step = getCurrentStep();
  if (step && !step.validate()) return;

  const feedback = $id('journeySubmitFeedback');
  const nextBtn = $id('journeyNextBtn');

  isSubmitting = true;
  if (nextBtn) { nextBtn.disabled = true; nextBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...'; }
  if (feedback) {
    feedback.className = 'journey-submit-feedback visible';
    feedback.textContent = 'Preparando solicitação...';
  }

  try {
    const payload = buildForminitPayload();
    const forminit = await import('./forminit.js');
    const submitFn = forminit.submitJourney || forminit.submitRequest || forminit.submit || forminit.default;
    if (typeof submitFn !== 'function') throw new Error('Função de envio indisponível em forminit.js.');

    const result = await submitFn(payload, JourneyState.files || []);
    if (result && result.ok === false) throw new Error(result.error || 'O envio não foi confirmado.');

    if (feedback) {
      feedback.className = 'journey-submit-feedback success visible';
      feedback.innerHTML = '<i class="fas fa-circle-check"></i> Solicitação enviada com sucesso! Entraremos em contato em breve.';
    }
    if (nextBtn) nextBtn.innerHTML = '<i class="fas fa-check"></i> Enviado';

   submissionSucceeded = true;
   
   clearDraft();
   showDraftBanner(false);

    setTimeout(() => { resetJourneyState(); closeJourney(); }, 2200);
  } catch (err) {
    console.error('[FGP][assistant] Erro no envio:', err);
    if (feedback) {
      feedback.className = 'journey-submit-feedback error visible';
      feedback.innerHTML = `<i class="fas fa-circle-exclamation"></i> ${escapeHtml(err.message || 'Erro ao enviar.')}`;
    }
    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Tentar novamente';
    }
  } finally {
    isSubmitting = false;
  }
}

/* ============================================================
   12. RESET E API PÚBLICA
   ============================================================ */

function resetJourneyState() {
  Object.assign(JourneyState, {
    step: 0,
    clientType: null, clientName: '', clientEmail: '', clientPhone: '',
    clientPhoneCountry: '55', clientPhoneNational: '',
    companyName: '', contactName: '', companySegment: '',
    category: null, subcategory: null, projectType: '',
    projectName: '', projectContext: '', projectProblem: '',
    projectObjective: '', expectedResult: '',
    targetAudience: '', audienceAction: '',
    requirements: {},
    hasVisualIdentity: null, brandColors: '', references: '', elementsToAvoid: '',
    availableResources: [], needsContentCreation: null,
    hasDomain: null, hasHosting: null, needsIntegrations: null, integrationDetails: '',
    deadlineType: null, deadlineDate: '', priority: '',
    payment: null, maintenance: null, commercialObservations: '',
    files: []
  });
}

export function openJourney(opts = {}) {
  submissionSucceeded = false;

  const { category, subcategory, reset = false, quoteSummary = '' } = opts;

  let loaded = false;

  if (reset) {
    resetJourneyState();
    clearDraft();
    showDraftBanner(false);
  } else {
    loaded = loadDraft();
    showDraftBanner(loaded);
  }

  if (category) {
    JourneyState.category = category;
    if (subcategory) JourneyState.subcategory = subcategory;
  }

  if (quoteSummary) {
    const existing = String(JourneyState.commercialObservations || '').trim();
    JourneyState.commercialObservations = [existing, String(quoteSummary).trim()].filter(Boolean).join('\n\n');
  }
   
   currentSteps = buildActiveSteps();
   
   if (loaded) {
     JourneyState.step = Math.max(
       0,
       Math.min(
         Number(JourneyState.step) || 0,
         currentSteps.length - 1
       )
     );
   } else {
     JourneyState.step = 0;
   }

  const modal = $id('journeyModal');
  if (!modal) return;
  showSafely(modal, { focusFirst: false });
  modal.classList.add('open');
  document.body.classList.add('modal-open');

  renderAll();
}

export function closeJourney() {
  const modal = $id('journeyModal');
  if (!modal) return;
  saveDraft();
  const trigger = $id('heroStartBtn') || $id('sideMenuStartBtn');
  hideSafely(modal, { focusFallback: trigger });
  modal.classList.remove('open');
  document.body.classList.remove('modal-open');
}

/* ============================================================
   13. EVENTOS
   ============================================================ */

function bindStaticEvents() {

  // Botão X: confirmar antes de fechar
  $id('closeJourneyBtn')?.addEventListener('click', () => {
    const confirmarSair = confirm(
      'Deseja realmente sair da solicitação? Seu rascunho será preservado.'
    );

    if (confirmarSair) {
      closeJourney();
    }
  });

  // Navegação
  $id('journeyBackBtn')?.addEventListener('click', goPrev);
  $id('journeyNextBtn')?.addEventListener('click', goNext);

  // Descartar rascunho explicitamente
  $id('journeyDiscardDraftBtn')?.addEventListener('click', () => {
    clearDraft();
    resetJourneyState();
    showDraftBanner(false);
    currentSteps = buildActiveSteps();
    renderAll();
  });
}


/* ============================================================
   14. INIT
   ============================================================ */

let initialized = false;

export function initAssistant() {
  if (initialized) return;

  bindStaticEvents();
  bindDraftLifecycleEvents();

  initialized = true;
}

// Expõe o rebuild para outros módulos chamarem quando necessário
export function refreshStepList() {
  rebuildStepList();
  if ($id('journeyModal')?.classList.contains('open')) renderAll();
}
