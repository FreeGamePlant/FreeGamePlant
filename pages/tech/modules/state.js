/* ============================================================
   FGP TECHNOLOGIES — state.js
   Estado global, definição de microetapas e dados do catálogo.
   Este arquivo NÃO manipula DOM — apenas dados, definições e
   helpers puros sobre eles.
   ============================================================ */

/* Re-export da chave de rascunho (definida em utils.js). */
export { JOURNEY_DRAFT_KEY } from './utils.js';

/* ============================================================
   1. BASE DE DADOS HIERÁRQUICA (Catálogo)
   ============================================================ */
export const CATEGORIES_DB = [
  {
    id: 'apps',
    icon: 'fa-mobile-screen-button',
    title: 'Aplicativos',
    description: 'Apps para Android, iOS e web — do MVP institucional ao produto empresarial completo.',
    features: ['Desenvolvimento nativo ou multiplataforma', 'Publicação nas lojas oficiais', 'Suporte e manutenção opcional'],
    subcategories: [
      {
        id: 'app-android',
        icon: 'fa-android',
        title: 'App Android',
        description: 'Desenvolvimento nativo para a plataforma Android, com publicação na Play Store.',
        priceRange: 'R$ 5.000 – 60.000+',
        priceNote: 'Varia conforme a complexidade do aplicativo',
        deadline: 'Prazo variável conforme escopo',
        status: 'available',
        longDescription: 'Aplicativo nativo para dispositivos Android. Cobre desde catálogos digitais até sistemas com autenticação, banco de dados e integrações.',
        features: ['Desenvolvimento nativo (Kotlin/Java)', 'Publicação na Play Store', 'Testes e ajustes de compatibilidade'],
        projectTypes: [
          'Institucional / estático — catálogo, portfólio, apresentação (R$ 5.000–15.000, 2–8 semanas)',
          'Informativo interativo — busca, filtros, formulários, navegação avançada (orçamento conforme complexidade)',
          'Com backend e login — cadastro, perfis, banco de dados, integrações (R$ 15.000–60.000, 2–5 meses para MVP)',
          'Empresarial avançado — regras de negócio, integrações, painel administrativo (avaliação técnica)'
        ],
        paymentTerms: ['À vista com desconto negociável', 'Parcelamento mensal durante o desenvolvimento', 'Primeira parcela antes do início'],
        additionalCosts: ['Taxa anual de desenvolvedor Google Play', 'Serviços de backend, hospedagem e APIs pagas', 'Certificados e ferramentas de terceiros'],
        observations: [
          'A faixa de referência de mercado para MVPs empresariais fica em R$ 30.000–60.000.',
          'A publicação exige adequação às políticas da Play Store.',
          'O prazo definitivo depende da clareza do escopo funcional.'
        ]
      },
      {
        id: 'app-ios',
        icon: 'fa-apple',
        title: 'App iOS',
        description: 'Desenvolvimento nativo para iPhone e iPad, com publicação na App Store.',
        priceRange: 'Orçamento após análise',
        priceNote: 'Publicação e testes exigem avaliação específica',
        deadline: 'Prazo definido após análise do projeto',
        status: 'evaluation',
        longDescription: 'Aplicativo nativo para iOS. As exigências da Apple (revisão, ferramentas, testes em dispositivos) influenciam diretamente no investimento e no prazo.',
        features: ['Desenvolvimento nativo (Swift)', 'Publicação na App Store', 'Conformidade com diretrizes Apple'],
        projectTypes: ['Institucional / estático', 'Informativo interativo', 'Com backend e login', 'Empresarial avançado'],
        paymentTerms: ['À vista ou parcelamento mensal', 'Primeira parcela antes do início'],
        additionalCosts: ['Apple Developer Program (taxa anual)', 'Mac de desenvolvimento (quando aplicável)', 'Serviços externos e APIs'],
        observations: [
          'Não assumimos valores idênticos aos projetos Android.',
          'A revisão da Apple é criteriosa e pode gerar ajustes.',
          'Serviço sob avaliação técnica nesta fase da FGP.'
        ]
      },
      {
        id: 'app-multiplataforma',
        icon: 'fa-layer-group',
        title: 'App multiplataforma',
        description: 'Base compartilhada de código para Android, iOS e, quando aplicável, web.',
        priceRange: 'A partir de R$ 14.900',
        priceNote: 'Referência para MVP multiplataforma',
        deadline: 'Prazo de referência: 45 a 90 dias',
        status: 'available',
        longDescription: 'Uma única base de código para múltiplas plataformas. Reduz duplicação de desenvolvimento, mas não elimina testes, adaptações e requisitos específicos de cada loja.',
        features: ['Código compartilhado (Flutter/React Native)', 'Android, iOS e web', 'Atualizações centralizadas'],
        projectTypes: ['Multiplataforma estático', 'Multiplataforma interativo', 'Multiplataforma com backend', 'Aplicação empresarial multiplataforma (avaliação técnica)'],
        paymentTerms: ['À vista ou parcelamento mensal', 'Primeira parcela antes do início'],
        additionalCosts: ['Taxas de publicação em cada loja', 'Serviços de backend, APIs e hospedagem', 'Ferramentas e licenças específicas'],
        observations: [
          'A referência de R$ 14.900 é para MVPs divulgados por fornecedores.',
          'O prazo de 45–90 dias aplica-se ao MVP padrão.',
          'Recursos nativos específicos de cada plataforma podem exigir código separado.'
        ]
      },
      {
        id: 'app-custom',
        icon: 'fa-sliders',
        title: 'App sob medida',
        description: 'Aplicativo projetado do zero para um processo ou produto específico.',
        priceRange: 'R$ 30.000 – 120.000+',
        priceNote: 'Projetos avançados podem superar R$ 150.000',
        deadline: 'Prazo de referência: 2 a 5 meses para MVP',
        status: 'evaluation',
        longDescription: 'Aplicativo construído exclusivamente para o seu negócio, com funcionalidades e integrações específicas.',
        features: ['Escopo dedicado', 'Integrações específicas', 'Design e UX personalizados'],
        projectTypes: ['Aplicativo de serviços', 'Aplicativo comercial', 'Aplicativo de gerenciamento', 'Aplicativo transacional', 'Aplicativo com integrações avançadas'],
        paymentTerms: ['À vista ou parcelamento mensal conforme cronograma', 'Primeira parcela antes do início'],
        additionalCosts: ['Backend dedicado e hospedagem', 'Integrações com sistemas legados', 'Serviços de terceiros'],
        observations: [
          'Avaliação técnica obrigatória antes de qualquer proposta.',
          'Complexidade pode alterar significativamente prazo e valor.',
          'Serviço sob avaliação técnica nesta fase da FGP.'
        ]
      }
    ]
  },
  {
    id: 'sites',
    icon: 'fa-globe',
    title: 'Sites',
    description: 'Do cartão de visitas digital à loja virtual completa.',
    features: ['Design responsivo', 'SEO básico incluído', 'Painel administrativo quando contratado'],
    subcategories: [
      {
        id: 'landing-page',
        icon: 'fa-bullseye',
        title: 'Landing page',
        description: 'Página única focada em conversão para produto, serviço ou campanha.',
        priceRange: 'R$ 900 – 2.500',
        priceNote: 'Referência para landing pages simples',
        deadline: 'Prazo estimado: 1 a 2 semanas',
        status: 'available',
        longDescription: 'Página única, com design focado em conversão e estrutura enxuta para campanhas ou lançamentos.',
        features: ['Design focado em conversão', 'Layout responsivo', 'Formulário de contato'],
        projectTypes: ['Landing page simples', 'Landing page personalizada', 'Landing page com formulários e integrações'],
        paymentTerms: ['À vista ou em até 3 parcelas', 'Primeira parcela antes do início'],
        additionalCosts: ['Domínio e hospedagem', 'Ferramentas de automação ou CRM', 'Integrações pagas'],
        observations: ['Valor total do projeto — não é mensalidade.', 'Prazo pode variar conforme quantidade de seções e integrações.']
      },
      {
        id: 'site-institucional',
        icon: 'fa-building',
        title: 'Site institucional',
        description: 'Site de apresentação da empresa, com múltiplas seções e páginas.',
        priceRange: 'R$ 1.500 – 6.000',
        priceNote: 'Referência para 5 a 10 páginas',
        deadline: 'Prazo estimado: 2 a 4 semanas',
        status: 'available',
        longDescription: 'Site institucional com múltiplas páginas, apresentando a empresa, serviços, equipe e canais de contato.',
        features: ['Múltiplas páginas', 'Design responsivo', 'Otimização básica de SEO'],
        projectTypes: ['Institucional básico', 'Institucional personalizado', 'Institucional com CMS', 'Institucional com blog'],
        paymentTerms: ['À vista ou parcelado durante o desenvolvimento', 'Primeira parcela antes do início'],
        additionalCosts: ['Domínio e hospedagem', 'Plugins ou licenças premium', 'Serviços de e-mail profissional'],
        observations: ['Projetos com mais páginas ou recursos avançados recebem orçamento próprio.', 'CMS e blog influenciam no prazo e no valor.']
      },
      {
        id: 'portfolio-catalogo',
        icon: 'fa-images',
        title: 'Portfólio / catálogo digital',
        description: 'Apresentação visual de projetos, produtos ou serviços.',
        priceRange: 'Orçamento conforme conteúdo',
        priceNote: 'Depende da quantidade de itens e recursos',
        deadline: 'Prazo definido após análise',
        status: 'available',
        longDescription: 'Site voltado à exposição de trabalhos, produtos ou serviços, com foco em apresentação visual.',
        features: ['Galeria de imagens', 'Layout responsivo', 'Filtros e categorias'],
        projectTypes: ['Portfólio profissional', 'Catálogo de produtos', 'Catálogo de serviços', 'Galeria e apresentação de projetos'],
        paymentTerms: ['À vista ou parcelado', 'Primeira parcela antes do início'],
        additionalCosts: ['Domínio e hospedagem', 'Sessão de fotos (não inclusa)', 'Integrações com redes sociais'],
        observations: ['Valor e prazo dependem da quantidade de conteúdo e recursos desejados.']
      },
      {
        id: 'loja-virtual',
        icon: 'fa-cart-shopping',
        title: 'Loja virtual',
        description: 'E-commerce completo com catálogo, carrinho e checkout.',
        priceRange: 'R$ 2.000 – 9.000',
        priceNote: 'Referência para plataformas prontas',
        deadline: 'Prazo estimado: 3 a 6 semanas',
        status: 'available',
        longDescription: 'Loja virtual com catálogo, carrinho e checkout. A referência considera plataformas prontas e configuração.',
        features: ['Catálogo de produtos', 'Carrinho e checkout', 'Painel administrativo'],
        projectTypes: ['Loja em plataforma pronta (R$ 2.000–9.000)', 'Loja personalizada', 'E-commerce com integrações', 'E-commerce sob medida (orçamento separado)'],
        paymentTerms: ['À vista ou parcelado', 'Primeira parcela antes do início'],
        additionalCosts: ['Plataforma (mensalidade)', 'Gateway de pagamento (taxas por transação)', 'Domínio, hospedagem e certificado SSL', 'Integrações com logística e ERP'],
        observations: [
          'Projetos sob medida possuem orçamento separado.',
          'Checkout personalizado e integrações financeiras exigem avaliação técnica.',
          'Não inclui custos de gateways e taxas de terceiros.'
        ]
      },
      {
        id: 'webapp-custom',
        icon: 'fa-code',
        title: 'Site personalizado / Web App',
        description: 'Site com funcionalidades sob medida, integrações e área restrita.',
        priceRange: 'R$ 10.000 – 25.000+',
        priceNote: 'Referência para aplicações web leves',
        deadline: 'Prazo definido conforme escopo',
        status: 'evaluation',
        longDescription: 'Aplicação web com lógica própria, área de usuário e/ou banco de dados. Não é apenas um site — é um sistema na web.',
        features: ['Lógica personalizada', 'Integrações com APIs', 'Área de usuário'],
        projectTypes: ['Portal informativo', 'Web app interativo', 'Área de usuário', 'Aplicação com banco de dados', 'Sistema web personalizado (avaliação técnica)'],
        paymentTerms: ['À vista ou parcelamento mensal', 'Primeira parcela antes do início'],
        additionalCosts: ['Backend, hospedagem e banco de dados', 'APIs e serviços de terceiros', 'Infraestrutura de e-mail e notificações'],
        observations: [
          'Valor de referência é para projetos leves, não para sistemas complexos.',
          'Escopo detalhado necessário antes da proposta.',
          'Serviço sob avaliação técnica para casos complexos.'
        ]
      }
    ]
  },
  {
    id: 'sistemas',
    icon: 'fa-server',
    title: 'Sistemas',
    description: 'Sistemas internos, painéis e automação de processos.',
    features: ['Análise de processo antes do desenvolvimento', 'Controle de usuários e permissões', 'Evolução contínua possível'],
    subcategories: [
      {
        id: 'sistema-gestao',
        icon: 'fa-clipboard-list',
        title: 'Sistema de gestão',
        description: 'Sistema para organizar clientes, produtos, pedidos ou operações internas.',
        priceRange: 'R$ 18.000 – 45.000',
        priceNote: 'Referência para sistemas simples (CRUD)',
        deadline: 'Prazo estimado: 6 a 10 semanas',
        status: 'evaluation',
        longDescription: 'Sistema para cadastros, consultas e relatórios. As referências consideram escopos limitados, não sistemas empresariais completos.',
        features: ['Cadastros e relatórios', 'Controle de usuários', 'Painel personalizado'],
        projectTypes: ['Gestão de clientes', 'Gestão de produtos', 'Gestão de pedidos', 'Gestão operacional'],
        paymentTerms: ['À vista ou parcelamento mensal', 'Primeira parcela antes do início'],
        additionalCosts: ['Servidor, banco de dados e hospedagem', 'Backups e monitoramento', 'Integrações com sistemas legados'],
        observations: [
          'Valores de referência são para escopos limitados.',
          'Sistemas empresariais completos exigem orçamento próprio.',
          'Serviço sob avaliação técnica antes da contratação.'
        ]
      },
      {
        id: 'painel-admin',
        icon: 'fa-gauge-high',
        title: 'Painel administrativo',
        description: 'Dashboard para visualizar métricas e administrar dados.',
        priceRange: 'Orçamento após análise',
        priceNote: 'Fontes de dados e permissões influenciam',
        deadline: 'Prazo definido após escopo',
        status: 'evaluation',
        longDescription: 'Painel administrativo para visualização e gestão de dados. O valor depende de quantos indicadores, fontes de dados, permissões e funcionalidades forem necessários.',
        features: ['Visualização de dados', 'Gestão de conteúdo', 'Controle de permissões'],
        projectTypes: ['Dashboard básico', 'Painel de controle', 'Gestão de conteúdo', 'Administração de usuários', 'Painel com relatórios'],
        paymentTerms: ['À vista ou parcelamento', 'Primeira parcela antes do início'],
        additionalCosts: ['Backend e banco de dados', 'Integrações com fontes de dados', 'Hospedagem e monitoramento'],
        observations: ['Avaliação de escopo obrigatória antes do orçamento.', 'Fontes de dados e permissões influenciam diretamente o valor.']
      },
      {
        id: 'automacao',
        icon: 'fa-robot',
        title: 'Automação e integrações',
        description: 'Automação de tarefas e integração entre sistemas via API.',
        priceRange: 'R$ 5.000 – 50.000+',
        priceNote: 'APIs simples R$ 5–15k · Complexas R$ 30–50k+',
        deadline: 'Prazo de referência: 8 a 24 semanas',
        status: 'available',
        longDescription: 'Automação de processos e integração de sistemas. O valor depende do número de sistemas, complexidade das APIs e regras de negócio.',
        features: ['Automação de tarefas', 'Integração com APIs', 'Agendamento e webhooks'],
        projectTypes: ['Automação simples', 'Integração entre sistemas', 'Integrações via API', 'Webhooks', 'Automação empresarial (avaliação)'],
        paymentTerms: ['À vista ou parcelado', 'Primeira parcela antes do início'],
        additionalCosts: ['APIs de terceiros (custos por chamada)', 'Infraestrutura de execução', 'Credenciais e serviços pagos'],
        observations: [
          'Não aplicar o valor de uma API simples a uma integração empresarial complexa.',
          'Prazo depende dos sistemas envolvidos e da documentação disponível.'
        ]
      },
      {
        id: 'sistema-custom',
        icon: 'fa-cogs',
        title: 'Sistema sob medida',
        description: 'Sistema construído do zero para um processo específico do seu negócio.',
        priceRange: 'R$ 25.000 – 150.000+',
        priceNote: 'Interno simples R$ 25–60k · Complexos R$ 45–150k+',
        deadline: 'Prazo de referência: 10 a 20 semanas',
        status: 'evaluation',
        longDescription: 'Sistema dedicado ao seu processo. Escopo construído em conjunto com a FGP durante a análise técnica.',
        features: ['Escopo dedicado', 'Banco de dados próprio', 'Possibilidade de evolução contínua'],
        projectTypes: ['Sistema interno', 'Sistema multiusuário', 'Plataforma empresarial', 'Sistema com integrações', 'Sistema de operações personalizado'],
        paymentTerms: ['À vista ou parcelamento conforme cronograma', 'Primeira parcela antes do início'],
        additionalCosts: ['Infraestrutura (servidor, banco, backups)', 'Integrações críticas', 'Licenças e ferramentas específicas'],
        observations: [
          'Sistemas mais complexos podem superar significativamente a faixa.',
          'Avaliação técnica obrigatória.',
          'Serviço sob avaliação técnica.'
        ]
      }
    ]
  },
  {
    id: 'solucoes',
    icon: 'fa-wand-magic-sparkles',
    title: 'Soluções Digitais',
    description: 'Consultoria, identidade digital, manutenção e integrações.',
    features: ['Consultoria por hora ou pacote', 'Manutenção recorrente opcional', 'Integrações sob demanda'],
    subcategories: [
      {
        id: 'identidade-digital',
        icon: 'fa-fingerprint',
        title: 'Identidade digital',
        description: 'Presença digital completa: site, redes sociais e comunicação visual.',
        priceRange: 'Orçamento personalizado',
        priceNote: 'Depende dos entregáveis definidos',
        deadline: 'Prazo definido conforme escopo',
        status: 'evaluation',
        longDescription: 'Conjunto de ações para consolidar a presença digital de uma marca. Não há preço fixo sem definir os entregáveis.',
        features: ['Diretrizes visuais', 'Presença nas redes', 'Materiais de apoio'],
        projectTypes: ['Identidade visual digital', 'Presença digital', 'Materiais de comunicação', 'Organização da presença online'],
        paymentTerms: ['À vista ou parcelado', 'Primeira parcela antes do início'],
        additionalCosts: ['Ferramentas de design', 'Banco de imagens e fontes', 'Serviços de social media'],
        observations: ['Não é possível fixar preço sem definir os entregáveis.', 'Cada projeto recebe orçamento próprio.']
      },
      {
        id: 'consultoria-tecnica',
        icon: 'fa-lightbulb',
        title: 'Consultoria técnica',
        description: 'Análise, diagnóstico e recomendação para projetos digitais.',
        priceRange: 'R$ 60 – 150 / hora',
        priceNote: 'Referência de mercado para profissionais iniciantes',
        deadline: 'Modalidade: por hora ou pacote',
        status: 'available',
        longDescription: 'Consultoria pontual ou contínua. A cobrança pode ser por hora ou por pacote fechado, conforme a necessidade.',
        features: ['Diagnóstico', 'Recomendações práticas', 'Plano de ação'],
        projectTypes: ['Análise de projetos', 'Diagnóstico técnico', 'Planejamento', 'Orientação tecnológica'],
        paymentTerms: ['Por hora ou pacote', 'Pagamento na entrega do relatório'],
        additionalCosts: ['Acesso a sistemas para análise', 'Ferramentas de diagnóstico (quando aplicável)'],
        observations: [
          'Não é uma tarifa oficial da FGP.',
          'O valor final depende da experiência, escopo e duração.',
          'O valor-hora de R$ 60–150 é referência de mercado, não fixo.'
        ]
      },
      {
        id: 'manutencao',
        icon: 'fa-screwdriver-wrench',
        title: 'Manutenção e suporte',
        description: 'Manutenção contínua de sites, apps ou sistemas já existentes.',
        priceRange: 'R$ 70 – 1.290 / mês',
        priceNote: 'Conforme nível de suporte contratado',
        deadline: 'Modalidade: contratação mensal',
        status: 'available',
        longDescription: 'Plano recorrente para manter o projeto funcionando e atualizado. Escopo e quantidade de suporte definidos em contrato.',
        features: ['Atualizações periódicas', 'Correções conforme escopo', 'Relatórios'],
        projectTypes: [
          'Básico — R$ 70–200/mês · atualizações, backups, monitoramento básico',
          'Intermediário — R$ 197–397/mês · suporte, correções limitadas, atualizações frequentes',
          'Avançado — R$ 797–1.290/mês · monitoramento avançado, backups frequentes, horas limitadas de desenvolvimento'
        ],
        paymentTerms: ['Mensal recorrente', 'Plano anual antecipado com desconto (5–10%, quando aplicável)'],
        additionalCosts: ['Hospedagem e domínio', 'Renovação de licenças e plugins', 'Desenvolvimento além do escopo contratado'],
        observations: [
          'Não oferece suporte ilimitado.',
          'Os valores são referências de planos publicados no Brasil em 2026.',
          'A FGP define em contrato o que cada nível inclui.'
        ]
      },
      {
        id: 'integracoes-apis',
        icon: 'fa-plug',
        title: 'Integrações e APIs',
        description: 'Conexão entre sistemas via APIs e integrações específicas.',
        priceRange: 'R$ 5.000 – 50.000+',
        priceNote: 'APIs simples R$ 5–15k · Complexas R$ 30–50k+',
        deadline: 'Prazo de referência: 8 a 24 semanas',
        status: 'available',
        longDescription: 'Construção de integrações entre sistemas. O escopo depende dos sistemas envolvidos e do nível de complexidade.',
        features: ['APIs REST', 'Webhooks', 'Documentação'],
        projectTypes: ['API simples', 'Integração entre plataformas', 'Webhooks', 'Integração empresarial', 'Integração personalizada'],
        paymentTerms: ['À vista ou parcelado', 'Primeira parcela antes do início'],
        additionalCosts: ['APIs de terceiros', 'Ambientes de teste e produção', 'Credenciais e serviços pagos'],
        observations: ['Não garantir valores sem conhecer os sistemas envolvidos.', 'Prazo depende da documentação e do ambiente de testes.']
      }
    ]
  },
  {
    id: 'business',
    icon: 'fa-briefcase',
    title: 'Serviços e Negócios da FGP',
    description: 'Publicação de jogos, mods de Minecraft, parcerias e consultoria de produto.',
    features: ['Serviços autorais da FGP', 'Orçamento após análise', 'Propostas personalizadas'],
    subcategories: [
      {
        id: 'publicacao-jogos',
        icon: 'fa-gamepad',
        title: 'Publicação de jogos',
        description: 'Apoio na publicação de jogos independentes em lojas digitais.',
        priceRange: 'Orçamento por projeto',
        priceNote: 'Taxas de loja e custos de terceiros separados',
        deadline: 'Prazo definido conforme projeto',
        status: 'evaluation',
        longDescription: 'Suporte completo ou parcial na publicação de um jogo independente em lojas digitais.',
        features: ['Preparação de build', 'Publicação nas lojas', 'Acompanhamento de lançamento'],
        projectTypes: ['Preparação de build', 'Publicação na Play Store', 'Publicação na itch.io', 'Adequação técnica', 'Acompanhamento de lançamento'],
        paymentTerms: ['Por projeto ou etapas', 'Primeira parcela antes do início'],
        additionalCosts: ['Taxa anual de desenvolvedor Google Play', 'Taxas da itch.io (quando aplicável)', 'Materiais de marketing e assets'],
        observations: ['Não há preço único de mercado — cada jogo exige escopo próprio.', 'Serviço sob avaliação técnica nesta fase da FGP.']
      },
      {
        id: 'mods-minecraft',
        icon: 'fa-cubes',
        title: 'Mods e add-ons Minecraft',
        description: 'Desenvolvimento de mods ou add-ons para Minecraft Bedrock.',
        priceRange: 'Orçamento personalizado',
        priceNote: 'Depende de itens, comportamentos e complexidade',
        deadline: 'Prazo definido após escopo detalhado',
        status: 'available',
        longDescription: 'Desenvolvimento de add-ons para Minecraft Bedrock. O valor considera quantidade de itens, comportamentos, entidades, texturas e testes.',
        features: ['Comportamentos e itens', 'Compatibilidade Bedrock', 'Pacote .mcaddon'],
        projectTypes: ['Add-ons de itens', 'Add-ons de entidades', 'Mecânicas e comportamentos', 'Pacotes personalizados', 'Projetos Minecraft Bedrock'],
        paymentTerms: ['Por projeto ou etapas', 'Primeira parcela antes do início'],
        additionalCosts: ['Recursos gráficos e texturas', 'Testes em servidores dedicados', 'Publicação em lojas específicas'],
        observations: ['Não há preço de mercado único comparável.', 'Quantidade de itens e complexidade das mecânicas definem o valor.']
      },
      {
        id: 'parceria-dev',
        icon: 'fa-handshake-angle',
        title: 'Parceria de desenvolvimento',
        description: 'Colaboração contínua em projetos de longo prazo.',
        priceRange: 'Proposta personalizada',
        priceNote: 'Horas, responsabilidades e frequência definem',
        deadline: 'Modalidade: contratação recorrente',
        status: 'evaluation',
        longDescription: 'Parceria de longo prazo com a FGP para desenvolvimento contínuo. Envolve definição de responsabilidades, horas, entregas e propriedade intelectual.',
        features: ['Escopo recorrente', 'Comunicação direta', 'Acompanhamento'],
        projectTypes: ['Parceria por projeto', 'Desenvolvimento recorrente', 'Colaboração tecnológica', 'Desenvolvimento conjunto'],
        paymentTerms: ['Recorrente mensal com escopo definido', 'Possibilidade de anual antecipado com desconto'],
        additionalCosts: ['Infraestrutura compartilhada', 'Ferramentas de colaboração', 'Serviços de terceiros'],
        observations: ['Definir em contrato: propriedade intelectual, responsabilidades e entregas.', 'Serviço sob avaliação técnica.']
      },
      {
        id: 'consultoria-produto',
        icon: 'fa-compass',
        title: 'Consultoria de produto',
        description: 'Orientação sobre escopo, viabilidade e roadmap de um projeto.',
        priceRange: 'R$ 60 – 150 / hora',
        priceNote: 'Referência de mercado para profissionais iniciantes',
        deadline: 'Modalidade: por hora ou pacote',
        status: 'available',
        longDescription: 'Orientação estratégica para produtos digitais. O valor final depende da experiência, escopo e duração.',
        features: ['Análise de escopo', 'Viabilidade técnica', 'Roadmap sugerido'],
        projectTypes: ['Planejamento de produto', 'Análise de viabilidade', 'Definição de escopo', 'Roadmap', 'Orientação de desenvolvimento'],
        paymentTerms: ['Por hora ou pacote', 'Pagamento na entrega do relatório'],
        additionalCosts: ['Ferramentas de prototipação', 'Acesso a dados e métricas do produto'],
        observations: [
          'Não é tarifa oficial da FGP.',
          'O valor-hora é referência de mercado, não fixo.'
        ]
      }
    ]
  }
];

/* ============================================================
   2. REQUISITOS POR SUBCATEGORIA / CATEGORIA
   ------------------------------------------------------------
   Cada requirement vira uma microetapa dinâmica (`req-<id>`).
   Tipos suportados: textarea | text | radio | checkboxes.
   ============================================================ */
export const REQUIREMENTS_BY_SUBCATEGORY = {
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

export const REQUIREMENTS_BY_CATEGORY = {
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

/**
 * Requirements aplicáveis a uma combinação (categoria, subcategoria).
 * Prioriza a subcategoria; se não houver entrada, cai na categoria.
 */
export function getRequirementsFor(categoryId, subcategoryId) {
  if (subcategoryId && REQUIREMENTS_BY_SUBCATEGORY[subcategoryId]) {
    return REQUIREMENTS_BY_SUBCATEGORY[subcategoryId];
  }
  if (categoryId && REQUIREMENTS_BY_CATEGORY[categoryId]) {
    return REQUIREMENTS_BY_CATEGORY[categoryId];
  }
  return [];
}

/* ============================================================
   3. NAVEGAÇÃO DO CATÁLOGO (público)
   ============================================================ */
export const NavState = {
  currentCategory: null,
  currentSubcategory: null
};

/* ============================================================
   4. ESTADO DA JORNADA
   ------------------------------------------------------------
   Convenções de telefone:
   - clientPhoneCountry  → código numérico do país (sem '+')
   - clientPhoneNational → dígitos nacionais, sem máscara
   - clientPhone         → valor composto final (+xx …)

   Campos de controle:
   - currentStepId → ID estável da etapa visível
   - stepIndex     → índice atual em activePlan (0-based)
   - activePlan    → array de IDs aplicáveis (calculado
                     por buildActivePlan; recalculado APENAS
                     quando category/subcategory/projectType/
                     needsIntegrations mudar)

   Campo legado:
   - step → mantido apenas para leitura de rascunhos antigos.
            NÃO é a fonte de verdade. Não use.
   ============================================================ */
export const JourneyState = {
  // ----- Controle de navegação (microetapas) -----
  currentStepId: 'client-type',
  stepIndex: 0,
  activePlan: [],

  // ----- Legado (migração de rascunho) -----
  step: 1,

  // Etapa 1: Identificação
  clientType: null,           // 'individual' | 'company'
  clientName: '',
  clientEmail: '',
  clientPhone: '',
  clientPhoneCountry: '55',
  clientPhoneNational: '',
  companyName: '',
  contactName: '',
  companySegment: '',

  // Etapa 2-4: Catálogo
  category: null,
  subcategory: null,
  projectType: '',

  // Etapa 5: Identificação do Projeto
  projectName: '',
  projectContext: '',
  projectProblem: '',
  projectObjective: '',
  expectedResult: '',

  // Etapa 6: Público-alvo
  targetAudience: '',
  audienceAction: '',

  // Etapa 7: Requisitos dinâmicos
  requirements: {},

  // Etapa 8: Identidade Visual
  hasVisualIdentity: null,    // 'sim' | 'nao' | 'parcial'
  brandColors: '',
  references: '',
  elementsToAvoid: '',

  // Etapa 9: Conteúdo e Recursos
  availableResources: [],
  needsContentCreation: null, // 'sim' | 'nao' | 'parcial'

  // Etapa 10: Infraestrutura
  hasDomain: null,
  hasHosting: null,
  needsIntegrations: null,
  integrationDetails: '',

  // Etapa 11: Prazo
  deadlineType: null,         // 'flexivel' | 'asap' | 'especifica' | 'indefinido'
  deadlineDate: '',
  priority: '',

  // Etapa 12: Comercial
  payment: null,
  maintenance: null,
  commercialObservations: '',

  // Etapa 13: Anexos (NÃO persistem no rascunho)
  files: []
};

/* ============================================================
   5. DEFINIÇÃO DAS MICROETAPAS ESTÁTICAS (A–J)
   ------------------------------------------------------------
   Cada definição contém:
   - id              → deve casar com data-step-id no HTML
   - block           → A–J (agrupamento visual)
   - title           → usado no cabeçalho/aria
   - message         → texto exibido no balão do assistente
   - isApplicable    → função (state) → boolean
   - dataFields      → (opcional) chaves do JourneyState que esta
                       etapa lê/escreve (para debug)
   ============================================================ */

const CLIENT_TYPE_DEF = {
  id: 'client-type',
  block: 'A',
  title: 'Tipo de solicitante',
  message: 'Olá! Vamos começar identificando quem está solicitando o serviço.',
  isApplicable: () => true,
  dataFields: ['clientType']
};

const CLIENT_IDENTITY_DEF = {
  id: 'client-identity',
  block: 'A',
  title: 'Identificação',
  message: 'Como podemos chamar você?',
  isApplicable: () => true,
  dataFields: ['clientName', 'companyName', 'contactName', 'companySegment']
};

const CLIENT_EMAIL_DEF = {
  id: 'client-email',
  block: 'A',
  title: 'E-mail',
  message: 'Qual é o seu e-mail? Usaremos este endereço para retornar.',
  isApplicable: () => true,
  dataFields: ['clientEmail']
};

const CLIENT_PHONE_DEF = {
  id: 'client-phone',
  block: 'A',
  title: 'Telefone / WhatsApp',
  message: 'Telefone ou WhatsApp — opcional, mas recomendado.',
  isApplicable: () => true,
  dataFields: ['clientPhone', 'clientPhoneCountry', 'clientPhoneNational']
};

const CATEGORY_DEF = {
  id: 'category',
  block: 'B',
  title: 'Categoria',
  message: 'Escolha a categoria principal que melhor representa sua necessidade.',
  isApplicable: () => true,
  dataFields: ['category']
};

const SERVICE_DEF = {
  id: 'service',
  block: 'B',
  title: 'Serviço',
  message: 'Dentro desta categoria, qual serviço específico você procura?',
  isApplicable: (state) => Boolean(state.category),
  dataFields: ['subcategory']
};

const PROJECT_TYPE_DEF = {
  id: 'project-type',
  block: 'B',
  title: 'Tipo de projeto',
  message: 'Qual modalidade ou tipo de projeto melhor descreve sua ideia?',
  isApplicable: (state) => {
    if (!state.category || !state.subcategory) return false;
    const cat = CATEGORIES_DB.find(c => c.id === state.category);
    const sub = cat?.subcategories.find(s => s.id === state.subcategory);
    return Boolean(sub && Array.isArray(sub.projectTypes) && sub.projectTypes.length > 0);
  },
  dataFields: ['projectType']
};

const PROJECT_NAME_DEF = {
  id: 'project-name',
  block: 'C',
  title: 'Nome do projeto',
  message: 'Dê um nome curto para identificar sua ideia.',
  isApplicable: () => true,
  dataFields: ['projectName']
};

const PROJECT_CONTEXT_DEF = {
  id: 'project-context',
  block: 'C',
  title: 'Contexto',
  message: 'O que motivou a busca por este projeto?',
  isApplicable: () => true,
  dataFields: ['projectContext']
};

const PROJECT_PROBLEM_DEF = {
  id: 'project-problem',
  block: 'C',
  title: 'Problema a resolver',
  message: 'Qual problema precisa ser resolvido?',
  isApplicable: () => true,
  dataFields: ['projectProblem']
};

const PROJECT_OBJECTIVE_DEF = {
  id: 'project-objective',
  block: 'C',
  title: 'Objetivo',
  message: 'O que você espera alcançar com este projeto?',
  isApplicable: () => true,
  dataFields: ['projectObjective']
};

const PROJECT_RESULT_DEF = {
  id: 'project-result',
  block: 'C',
  title: 'Resultado esperado',
  message: 'Como você imagina o projeto pronto?',
  isApplicable: () => true,
  dataFields: ['expectedResult']
};

const TARGET_AUDIENCE_DEF = {
  id: 'target-audience',
  block: 'C',
  title: 'Público-alvo',
  message: 'Para quem estamos criando essa solução?',
  isApplicable: () => true,
  dataFields: ['targetAudience']
};

const AUDIENCE_ACTION_DEF = {
  id: 'audience-action',
  block: 'C',
  title: 'Ação esperada',
  message: 'O que se espera que essas pessoas façam?',
  isApplicable: () => true,
  dataFields: ['audienceAction']
};

const VISUAL_IDENTITY_DEF = {
  id: 'visual-identity',
  block: 'E',
  title: 'Identidade visual',
  message: 'Sobre a aparência: já existe uma identidade visual definida?',
  isApplicable: () => true,
  dataFields: ['hasVisualIdentity']
};

const BRAND_COLORS_DEF = {
  id: 'brand-colors',
  block: 'E',
  title: 'Cores',
  message: 'Existem cores específicas que devem ser usadas?',
  isApplicable: () => true,
  dataFields: ['brandColors']
};

const REFERENCES_DEF = {
  id: 'references',
  block: 'E',
  title: 'Referências',
  message: 'Existe algum site, app ou projeto que sirva de referência?',
  isApplicable: () => true,
  dataFields: ['references']
};

const AVOID_ELEMENTS_DEF = {
  id: 'avoid-elements',
  block: 'E',
  title: 'Elementos a evitar',
  message: 'O que definitivamente não deve aparecer no projeto?',
  isApplicable: () => true,
  dataFields: ['elementsToAvoid']
};

const RESOURCES_DEF = {
  id: 'resources',
  block: 'F',
  title: 'Recursos disponíveis',
  message: 'Quais materiais você já possui para o projeto?',
  isApplicable: () => true,
  dataFields: ['availableResources']
};

const CONTENT_CREATION_DEF = {
  id: 'content-creation',
  block: 'F',
  title: 'Produção de materiais',
  message: 'A FGP precisará produzir os materiais ausentes?',
  isApplicable: () => true,
  dataFields: ['needsContentCreation']
};

const DOMAIN_DEF = {
  id: 'domain',
  block: 'G',
  title: 'Domínio',
  message: 'O projeto já possui um domínio registrado?',
  isApplicable: () => true,
  dataFields: ['hasDomain']
};

const HOSTING_DEF = {
  id: 'hosting',
  block: 'G',
  title: 'Hospedagem',
  message: 'O projeto já possui hospedagem configurada?',
  isApplicable: () => true,
  dataFields: ['hasHosting']
};

const INTEGRATIONS_DEF = {
  id: 'integrations',
  block: 'G',
  title: 'Integrações',
  message: 'Será necessário integrar com outros sistemas?',
  isApplicable: () => true,
  dataFields: ['needsIntegrations']
};

const INTEGRATION_DETAILS_DEF = {
  id: 'integration-details',
  block: 'G',
  title: 'Detalhes das integrações',
  message: 'Quais sistemas ou serviços precisam ser integrados?',
  isApplicable: (state) => state.needsIntegrations === 'sim',
  dataFields: ['integrationDetails']
};

const DEADLINE_TYPE_DEF = {
  id: 'deadline-type',
  block: 'H',
  title: 'Prazo desejado',
  message: 'Qual é a sua expectativa de prazo?',
  isApplicable: () => true,
  dataFields: ['deadlineType', 'deadlineDate']
};

const PRIORITY_DEF = {
  id: 'priority',
  block: 'H',
  title: 'Prioridade',
  message: 'Qual é a prioridade que você atribui a esta solicitação?',
  isApplicable: () => true,
  dataFields: ['priority']
};

const PAYMENT_DEF = {
  id: 'payment',
  block: 'I',
  title: 'Pagamento da produção',
  message: 'Como você prefere realizar o pagamento pelo desenvolvimento?',
  isApplicable: () => true,
  dataFields: ['payment']
};

const MAINTENANCE_DEF = {
  id: 'maintenance',
  block: 'I',
  title: 'Manutenção',
  message: 'Serviços posteriores de manutenção são opcionais.',
  isApplicable: () => true,
  dataFields: ['maintenance']
};

const COMMERCIAL_NOTES_DEF = {
  id: 'commercial-notes',
  block: 'I',
  title: 'Observações comerciais',
  message: 'Alguma condição ou dúvida comercial que gostaria de discutir?',
  isApplicable: () => true,
  dataFields: ['commercialObservations']
};

const REVIEW_DEF = {
  id: 'review',
  block: 'J',
  title: 'Revisão do pedido',
  message: 'Tudo pronto! Confira o resumo antes de enviar. Você pode voltar e editar qualquer etapa.',
  isApplicable: () => true,
  dataFields: []
};

const STATIC_STEP_DEFINITIONS = [
  CLIENT_TYPE_DEF, CLIENT_IDENTITY_DEF, CLIENT_EMAIL_DEF, CLIENT_PHONE_DEF,
  CATEGORY_DEF, SERVICE_DEF, PROJECT_TYPE_DEF,
  PROJECT_NAME_DEF, PROJECT_CONTEXT_DEF, PROJECT_PROBLEM_DEF, PROJECT_OBJECTIVE_DEF, PROJECT_RESULT_DEF,
  TARGET_AUDIENCE_DEF, AUDIENCE_ACTION_DEF,
  // (bloco D dinâmico entra aqui via getAllStepDefinitions)
  VISUAL_IDENTITY_DEF, BRAND_COLORS_DEF, REFERENCES_DEF, AVOID_ELEMENTS_DEF,
  RESOURCES_DEF, CONTENT_CREATION_DEF,
  DOMAIN_DEF, HOSTING_DEF, INTEGRATIONS_DEF, INTEGRATION_DETAILS_DEF,
  DEADLINE_TYPE_DEF, PRIORITY_DEF,
  PAYMENT_DEF, MAINTENANCE_DEF, COMMERCIAL_NOTES_DEF,
  REVIEW_DEF
];

/* ============================================================
   6. MICROETAPAS DINÂMICAS (req-*) — geradas por estado
   ============================================================ */

/**
 * Gera as step definitions de requisitos para a subcategoria atual.
 * Cada requirement vira uma microetapa `req-<id>` no bloco D.
 */
export function buildRequirementStepDefs(categoryId, subcategoryId) {
  const reqs = getRequirementsFor(categoryId, subcategoryId);
  return reqs.map(req => ({
    id: `req-${req.id}`,
    block: 'D',
    title: req.label,
    message: req.label,
    isApplicable: () => true, // geradas apenas quando aplicáveis
    requirementId: req.id,
    requirementType: req.type,
    requirementRequired: Boolean(req.required),
    requirementOptions: req.options || []
  }));
}

/**
 * Retorna TODAS as step definitions na ordem A→J, com as
 * dinâmicas do bloco D inseridas no lugar correto.
 */
export function getAllStepDefinitions(state) {
  const dynamic = buildRequirementStepDefs(state.category, state.subcategory);

  // Encontra o índice de AUDIENCE_ACTION_DEF para inserir as dinâmicas após ele
  const beforeD = STATIC_STEP_DEFINITIONS.slice(
    0,
    STATIC_STEP_DEFINITIONS.indexOf(AUDIENCE_ACTION_DEF) + 1
  );
  const afterD = STATIC_STEP_DEFINITIONS.slice(
    STATIC_STEP_DEFINITIONS.indexOf(AUDIENCE_ACTION_DEF) + 1
  );

  return [...beforeD, ...dynamic, ...afterD];
}

/* ============================================================
   7. CÁLCULO DO PLANO ATIVO
   ============================================================ */

/**
 * Constrói a lista de IDs aplicáveis no estado atual.
 * Chamado uma vez ao abrir e novamente APENAS quando
 * category/subcategory/projectType/needsIntegrations mudar.
 */
export function buildActivePlan(state) {
  const all = getAllStepDefinitions(state);
  return all
    .filter(def => !def.isApplicable || def.isApplicable(state))
    .map(def => def.id);
}

/**
 * Recalcula o plano e ajusta stepIndex/currentStepId se o
 * passo atual deixou de existir.
 */
export function recomputeActivePlan(state) {
  const previousId = state.currentStepId;

  state.activePlan = buildActivePlan(state);

  if (state.activePlan.length === 0) {
    state.stepIndex = 0;
    state.currentStepId = null;
    return;
  }

  const stillExists = state.activePlan.indexOf(previousId);

  if (stillExists >= 0) {
    // Preserva a posição relativa (se o plano cresceu antes do passo atual,
    // o índice é recalculado automaticamente)
    state.stepIndex = stillExists;
    state.currentStepId = previousId;
    return;
  }

  // O passo atual sumiu (ex.: integration-details após mudar para "não").
  // Vai para o passo mais próximo — o primeiro que vem depois dele no plano anterior.
  if (state.stepIndex >= state.activePlan.length) {
    state.stepIndex = state.activePlan.length - 1;
  }
  // stepIndex mantém a posição antiga; o novo ID é o que estiver lá agora.
  state.currentStepId = state.activePlan[state.stepIndex];
}

/* ============================================================
   8. DOM REFERENCES
   ============================================================ */
export const dom = {
  categoriesIntro: () => document.getElementById('categoriesIntro'),
  breadcrumb: () => document.getElementById('breadcrumb'),
  categoriesContainer: () => document.getElementById('categoriesContainer'),
  subcategoriesContainer: () => document.getElementById('subcategoriesContainer'),
  detailsContainer: () => document.getElementById('detailsContainer'),
  siteHeader: () => document.getElementById('siteHeader'),
  colorPanel: () => document.getElementById('colorPanel'),
  sideMenu: () => document.getElementById('sideMenu'),
  sideOverlay: () => document.getElementById('sideOverlay'),
  requestModal: () => document.getElementById('requestModal'),
  accessosModal: () => document.getElementById('accessosModal'),
  journeyModal: () => document.getElementById('journeyModal')
};

/* ============================================================
   9. PERSONALIZAÇÃO (paletas)
   ============================================================ */
export const COLOR_STORAGE_KEY = 'fgp_tech_palette';
export const DEFAULT_PALETTE = { primary: '#3b82f6', accent: '#06b6d4', bg: '#0a0e17', text: '#f1f5f9' };
export const COLOR_PRESETS = [
  { name: 'FGP Tech', palette: { primary: '#3b82f6', accent: '#06b6d4', bg: '#0a0e17', text: '#f1f5f9' } },
  { name: 'Corporativo', palette: { primary: '#2563eb', accent: '#f59e0b', bg: '#0c1424', text: '#f8fafc' } },
  { name: 'Minimal', palette: { primary: '#64748b', accent: '#0ea5e9', bg: '#0f172a', text: '#f1f5f9' } },
  { name: 'Claro', palette: { primary: '#2563eb', accent: '#0891b2', bg: '#f8fafc', text: '#0f172a' } }
];

/* ============================================================
   10. COMPATIBILIDADE
   ------------------------------------------------------------
   ASSISTANT_MESSAGES foi substituído por `message` em cada
   STEP_DEFINITION. Mantido como objeto vazio para evitar
   erro em imports antigos que ainda o referenciem.
   ============================================================ */
export const ASSISTANT_MESSAGES = {};
export const JOURNEY_TOTAL_BASE_STEPS = 0; // não usado; mantido por compat
