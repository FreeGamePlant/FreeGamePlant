/* ============================================================
   FGP TECHNOLOGIES — forminit.js
   Integração com o Forminit: envio de solicitações legadas
   (requestModal) e da nova jornada guiada (journeyModal, 13 etapas).

   CORREÇÕES v5:
   - Múltiplos arquivos: usa blocos numerados fi-file-attachment_1.._5
     (o Forminit só aceita 1 arquivo por bloco).
   - Corrigido `return postToForminit(fields, file););` em submitRequest.
   - Corrigido `file` → `files` em submitJourney.
   - Adicionado campo `anexos_nomes` para auditoria no relatório.

   EXPORTA:
   - submitRequest(payload, file)   → envio legado (requestModal)
   - submitJourney(payload, files)  → novo assistente (13 etapas)
   - submit                         → alias de submitJourney
   - default                        → alias de submitJourney
   ============================================================ */

import {
  validateFile,
  formatFileSize,
  isValidEmail,
  MAX_FILE_SIZE,
  ACCEPTED_FILE_MIME,
  MAX_FILES_PER_SUBMISSION
} from './utils.js';

/* ============================================================
   0. DEBUG
   ============================================================ */

const DEBUG_FORMS = true; // ← mude para false após validar

function debugLog(label, data) {
  if (!DEBUG_FORMS) return;
  console.log(
    `%c[FGP][forminit] ${label}`,
    'background:#06b6d4;color:#0a0e17;padding:2px 6px;border-radius:4px;font-weight:700;',
    data
  );
}

/* ============================================================
   1. CONFIGURAÇÃO
   ============================================================ */

const FORMINIT_FORM_ID = 'l6ts8syb4td';
const FORMINIT_ENDPOINT = `https://forminit.com/f/${FORMINIT_FORM_ID}`;
const REQUEST_TIMEOUT_MS = 30_000;

/**
 * Quantidade de slots de arquivo configurados no painel do Forminit.
 * Cada slot é um bloco independente:
 *   fi-file-attachment_1, fi-file-attachment_2, ..., _5
 *
 * Se você criar menos blocos no painel, ajuste este número.
 * Se criar com outro sufixo, ajuste o template em getAttachmentFieldName().
 */
const MAX_ATTACHMENT_SLOTS = MAX_FILES_PER_SUBMISSION;

/**
 * Retorna o nome do bloco de arquivo para o índice (1-based).
 * Padrão: fi-file-attachment_1 ... fi-file-attachment_5
 */
function getAttachmentFieldName(index) {
  return `fi-file-attachment_${index}`;
}

/* ============================================================
   2. HELPERS LOCAIS
   ============================================================ */

function toFieldValue(v) {
  if (v == null) return '';
  if (Array.isArray(v)) return v.join(', ');
  if (typeof v === 'object') return JSON.stringify(v);
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  return String(v);
}

const HTTP_ERROR_HINTS = {
  400: 'Os dados enviados não foram aceitos pelo formulário. Verifique se todos os campos obrigatórios estão configurados no painel.',
  401: 'Formulário não autorizado. Verifique se ele está público no painel do Forminit.',
  403: 'Envio bloqueado. O formulário pode estar restrito ou o domínio não autorizado.',
  404: 'Formulário não encontrado. Verifique o form ID.',
  413: 'Arquivo grande demais para o servidor. Reduza o tamanho do anexo.',
  422: 'Alguns campos foram rejeitados pelo formulário. Verifique a configuração dos blocos no painel.',
  429: 'Muitos envios em pouco tempo. Aguarde alguns minutos e tente novamente.',
  500: 'Erro interno no Forminit. Tente novamente em instantes.',
  502: 'Serviço do Forminit indisponível no momento.',
  503: 'Serviço do Forminit em manutenção. Tente novamente mais tarde.'
};

/* ============================================================
   2.1. MAPA DE CAMPOS → NOMES FORMINIT
   ============================================================ */

const FIELD_MAP = {
  /* ---------- Sender block (remetente) ---------- */
  email:                    'fi-sender-email',
  nome_solicitante:         'fi-sender-fullName',
  nome_empresa:             'fi-sender-company',

  /* ---------- Blocos de texto próprios ---------- */
  responsavel:              'fi-text-responsavel',
  tipo_solicitante:         'fi-text-tipo_solicitante',
  segmento:                 'fi-text-segmento',
  telefone:                 'fi-text-telefone',
  telefone_pais:            'fi-text-telefone_pais',
  telefone_nacional:        'fi-text-telefone_nacional',

  /* Catálogo */
  categoria_id:             'fi-text-categoria_id',
  categoria:                'fi-text-categoria',
  servico_id:               'fi-text-servico_id',
  servico:                  'fi-text-servico',
  tipo_projeto:             'fi-text-tipo_projeto',

  /* Projeto */
  nome_projeto:             'fi-text-nome_projeto',
  contexto:                 'fi-text-contexto',
  problema:                 'fi-text-problema',
  objetivo:                 'fi-text-objetivo',
  resultado_esperado:       'fi-text-resultado_esperado',
  publico_alvo:             'fi-text-publico_alvo',
  acao_esperada:            'fi-text-acao_esperada',

  /* Requisitos */
  requisitos_json:          'fi-text-requisitos_json',

  /* Identidade visual */
  possui_identidade_visual: 'fi-text-possui_identidade_visual',
  cores:                    'fi-text-cores',
  referencias:              'fi-text-referencias',
  evitar:                   'fi-text-evitar',

  /* Materiais */
  recursos_disponiveis:     'fi-text-recursos_disponiveis',
  fgp_deve_produzir:        'fi-text-fgp_deve_produzir',

  /* Infraestrutura */
  possui_dominio:           'fi-text-possui_dominio',
  possui_hospedagem:        'fi-text-possui_hospedagem',
  precisa_integracoes:      'fi-text-precisa_integracoes',
  detalhes_integracoes:     'fi-text-detalhes_integracoes',

  /* Prazo */
  tipo_prazo:               'fi-text-tipo_prazo',
  data_desejada:            'fi-text-data_desejada',
  prioridade:               'fi-text-prioridade',

  /* Comercial */
  pagamento_producao:       'fi-text-pagamento_producao',
  manutencao:               'fi-text-manutencao',
  observacoes_comerciais:   'fi-text-observacoes_comerciais',

  /* Anexos — lista de nomes (auditoria) */
  anexos_nomes:             'fi-text-anexos_nomes',

  /* Legado */
  titulo:                   'fi-text-titulo',
  descricao_inicial:        'fi-text-descricao_inicial',
  tipo_pedido:              'fi-text-tipo_pedido',
  descricao_projeto:        'fi-text-descricao_projeto',
  parcelas:                 'fi-text-parcelas',
  dia_vencimento:           'fi-text-dia_vencimento',

  /* Meta */
  origem:                   'fi-text-origem',
  submetido_em:             'fi-text-submetido_em'
};

function mapFieldsToForminit(fields) {
  const mapped = {};
  Object.entries(fields).forEach(([key, value]) => {
    const name = FIELD_MAP[key] || `fi-text-${key}`;
    mapped[name] = toFieldValue(value);
  });
  return mapped;
}

/* ============================================================
   3. ENVIO BASE — múltiplos arquivos em slots numerados
   ============================================================ */

let activeSubmissions = 0;

async function postToForminit(fields, files) {
  if (activeSubmissions > 0) {
    return { ok: false, error: 'Já existe um envio em andamento. Aguarde a conclusão.' };
  }
  activeSubmissions++;

  // Normaliza: aceita File[], File, null
  const fileArray = Array.isArray(files)
    ? files
    : (files ? [files] : []);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    // Valida todos os arquivos de uma vez
    if (fileArray.length > 0) {
      for (const f of fileArray) {
        const check = validateFile(f);
        if (!check.ok) return { ok: false, error: check.error };
      }
    }

    const mappedFields = mapFieldsToForminit(fields);

    const formData = new FormData();
    Object.entries(mappedFields).forEach(([name, value]) => {
      if (value === '' || value == null) return;
      formData.append(name, value);
    });

    formData.append('_form_id', FORMINIT_FORM_ID);
    formData.append('_submitted_at', new Date().toISOString());
    formData.append('_source', 'fgp-tech');

    /* ------------------------------------------------------------
       MÚLTIPLOS ARQUIVOS — cada arquivo vai em seu próprio bloco.

       O Forminit aceita 1 arquivo por bloco. Para receber até 5,
       o painel precisa ter 5 blocos de upload configurados:
         fi-file-attachment_1
         fi-file-attachment_2
         fi-file-attachment_3
         fi-file-attachment_4
         fi-file-attachment_5

       Se o painel tiver menos blocos, os arquivos excedentes são
       ignorados silenciosamente (o `anexos_nomes` ainda lista todos
       os nomes no relatório, então você sabe o que foi enviado).
       ------------------------------------------------------------ */
    const slotsToUse = Math.min(fileArray.length, MAX_ATTACHMENT_SLOTS);

    if (fileArray.length > MAX_ATTACHMENT_SLOTS) {
      console.warn(
        `[FGP][forminit] ${fileArray.length} arquivos selecionados, ` +
        `mas apenas ${MAX_ATTACHMENT_SLOTS} slots configurados. ` +
        `Os excedentes não serão enviados.`
      );
    }

    for (let i = 0; i < slotsToUse; i++) {
      const file = fileArray[i];
      const fieldName = getAttachmentFieldName(i + 1);
      formData.append(fieldName, file, file.name);
    }

    // ---- DEBUG ----
    debugLog('Payload final (FormData → JSON):', (() => {
      const out = {};
      for (const [key, value] of formData.entries()) {
        if (value instanceof File) {
          out[key] = `<File: ${value.name}>`;
        } else {
          out[key] = value;
        }
      }
      return out;
    })());

    const response = await fetch(FORMINIT_ENDPOINT, {
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' },
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      let serverMessage = '';
      let serverData = null;
      try { serverData = await response.json(); serverMessage = serverData?.error || serverData?.message || ''; } catch (_) {}
      console.error('[FGP][forminit] Erro HTTP', response.status, serverData);
      const hint = HTTP_ERROR_HINTS[response.status] || `Falha no envio (HTTP ${response.status}).`;
      return { ok: false, error: serverMessage || hint, data: serverData };
    }

    let data = null;
    try { data = await response.json(); } catch (_) { data = null; }

    if (data && data.success === false) {
      return { ok: false, error: data.error || data.message || 'O Forminit recusou o envio.', data };
    }

    return { ok: true, data };

  } catch (err) {
    clearTimeout(timeoutId);
    if (err && err.name === 'AbortError') {
      return { ok: false, error: 'O envio demorou mais de 30 segundos. Tente novamente.' };
    }
    console.error('[FGP][forminit] Erro de rede:', err);
    return { ok: false, error: 'Não foi possível conectar ao serviço de envio.' };
  } finally {
    activeSubmissions = Math.max(0, activeSubmissions - 1);
  }
}

/* ============================================================
   4. ENVIO LEGADO — requestModal
   ============================================================ */

export async function submitRequest(payload, file = null) {
  const data = payload || {};

  if (!data.title || !String(data.title).trim()) {
    return { ok: false, error: 'Informe o título do pedido.' };
  }
  if (!data.projectDescription || !String(data.projectDescription).trim()) {
    return { ok: false, error: 'Informe a descrição do projeto.' };
  }
  if (data.productionPayment === 'Parcelado') {
    if (!data.installmentCount) return { ok: false, error: 'Selecione a quantidade de parcelas.' };
    if (!data.dueDay) return { ok: false, error: 'Selecione o dia de vencimento.' };
  }

  const fields = {
    titulo: data.title,
    descricao_inicial: data.initialDescription || '',
    tipo_pedido: data.requestType || '',
    descricao_projeto: data.projectDescription,
    pagamento_producao: data.productionPayment || '',
    parcelas: data.productionPayment === 'Parcelado' ? data.installmentCount : '',
    dia_vencimento: data.productionPayment === 'Parcelado' ? data.dueDay : '',
    manutencao: data.maintenancePreference || '',
    origem: 'requestModal'
  };

  // CORREÇÃO: `file` (singular), não `files`. Sem o `);` sobrando.
  const selectedFile = file || data.attachment || null;
  return postToForminit(fields, selectedFile);
}

/* ============================================================
   5. ENVIO DA JORNADA — journeyModal (13 etapas)
   ============================================================ */

export async function submitJourney(payload, files = null) {
  const data = payload || {};

  if (!data.client_type) return { ok: false, error: 'Tipo de solicitante não informado.' };
  if (!data.client_email || !isValidEmail(data.client_email)) {
    return { ok: false, error: 'E-mail do solicitante inválido.' };
  }
  if (!data.project_name || !String(data.project_name).trim()) {
    return { ok: false, error: 'Nome do projeto não informado.' };
  }
  if (!data.category_id || !data.subcategory_id) {
    return { ok: false, error: 'Categoria ou serviço não informado.' };
  }

  // ---- Lógica de nome por tipo de solicitante ----
  const isCompany = data.client_type === 'company';
  const nomeSolicitante = isCompany
    ? (data.contact_name || data.client_name || '')
    : (data.client_name || '');
  const responsavel = isCompany ? (data.contact_name || '') : '';
  const nomeEmpresa = isCompany ? (data.company_name || '') : '';

  const fields = {
    /* --- Solicitante --- */
    tipo_solicitante: data.client_type,
    nome_solicitante: nomeSolicitante,
    nome_empresa: nomeEmpresa,
    responsavel: responsavel,
    email: data.client_email,
    telefone: data.client_phone || '',
    telefone_pais: data.client_phone_country || '',
    telefone_nacional: data.client_phone_national || '',
    segmento: data.company_segment || '',

    /* --- Catálogo --- */
    categoria_id: data.category_id,
    categoria: data.category_title,
    servico_id: data.subcategory_id,
    servico: data.subcategory_title,
    tipo_projeto: data.project_type || '',

    /* --- Projeto --- */
    nome_projeto: data.project_name,
    contexto: data.project_context || '',
    problema: data.project_problem || '',
    objetivo: data.project_objective || '',
    resultado_esperado: data.expected_result || '',
    publico_alvo: data.target_audience || '',
    acao_esperada: data.audience_action || '',

    /* --- Requisitos --- */
    requisitos_json: data.requirements_json || '{}',

    /* --- Identidade visual --- */
    possui_identidade_visual: data.has_visual_identity || '',
    cores: data.brand_colors || '',
    referencias: data.references || '',
    evitar: data.elements_to_avoid || '',

    /* --- Materiais --- */
    recursos_disponiveis: data.available_resources || '',
    fgp_deve_produzir: data.needs_content_creation || '',

    /* --- Infraestrutura --- */
    possui_dominio: data.has_domain || '',
    possui_hospedagem: data.has_hosting || '',
    precisa_integracoes: data.needs_integrations || '',
    detalhes_integracoes: data.integration_details || '',

    /* --- Prazo --- */
    tipo_prazo: data.deadline_type || '',
    data_desejada: data.deadline_date || '',
    prioridade: data.priority || '',

    /* --- Comercial --- */
    pagamento_producao: data.payment || '',
    manutencao: data.maintenance || '',
    observacoes_comerciais: data.commercial_observations || '',

    /* --- Anexos (nomes para o relatório) --- */
    anexos_nomes: data.attachments_names || '',

    /* --- Meta --- */
    origem: 'journeyModal',
    submetido_em: data.submitted_at || new Date().toISOString()
  };

  // CORREÇÃO: `files`, não `file`.
  return postToForminit(fields, files || []);
}

/* ============================================================
   6. ALIASES E DEFAULT
   ============================================================ */

export const submit = submitJourney;
export default submitJourney;
