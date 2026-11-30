# FGP Technologies — Arquitetura do Projeto

**Versão de referência:** 1.0.0  
**Status:** Primeira versão estável

---

## 1. Visão geral

A FGP Technologies utiliza uma estrutura baseada em HTML, CSS e JavaScript modular.

O projeto separa a apresentação visual, a lógica de funcionamento e os dados utilizados pelas funcionalidades, facilitando a manutenção e a evolução do código.

A arquitetura da versão 1.0.0 foi organizada para dividir responsabilidades entre módulos independentes, mantendo um ponto central de inicialização.

## 2. Estrutura de diretórios

```text
FreeGamePlant/
│
├── pages/
│   ├── tech.html
│   │
│   └── tech/
│       ├── tech.css
│       ├── index.js
│       │
│       └── modules/
│           ├── assistant.js
│           ├── catalog.js
│           ├── forminit.js
│           ├── modals.js
│           ├── navigation.js
│           ├── personalization.js
│           ├── state.js
│           └── utils.js
│
├── assets/
│   ├── api/
│   ├── apk/
│   ├── img/
│   └── mcaddon/
│
└── docs/
    └── tech/
```

## 3. Arquivos principais

| Arquivo | Responsabilidade |
|---|---|
| `tech.html` | Estrutura HTML e conteúdo da página FGP Tech. |
| `tech.css` | Estilos, layout, responsividade e apresentação visual. |
| `index.js` | Ponto de entrada e inicialização dos módulos JavaScript. |

## 4. Organização dos módulos

A lógica JavaScript está dividida em oito módulos.

### 4.1. assistant.js

Responsável pelo FGP Assistant, incluindo a jornada de solicitação de serviços.

Gerencia a abertura e o fechamento da jornada, as etapas, a navegação entre elas e o processamento das informações fornecidas pelo usuário.

### 4.2. catalog.js

Responsável pela apresentação do catálogo de serviços.

Organiza as categorias e subcategorias e permite iniciar uma solicitação a partir dos serviços apresentados.

### 4.3. forminit.js

Responsável pela integração com o Forminit.

Gerencia a preparação e o envio das informações coletadas pelo sistema para o serviço externo.

### 4.4. modals.js

Gerencia os modais auxiliares da página, incluindo os modais de acessos e solicitações.

Também utiliza funções compartilhadas para controlar foco e acessibilidade.

### 4.5. navigation.js

Responsável pelos elementos de navegação e painéis da interface.

Inclui o menu lateral, o painel de cores e os comportamentos de abertura e fechamento desses elementos.

### 4.6. personalization.js

Gerencia a personalização visual da página.

Inclui paletas de cores, seletores individuais, aplicação de variáveis CSS e persistência das preferências no armazenamento local do navegador.

### 4.7. state.js

Centraliza constantes, dados e referências utilizadas pelos módulos.

Contém, entre outros elementos, a base de dados hierárquica do catálogo e referências aos elementos do DOM.

### 4.8. utils.js

Reúne funções auxiliares compartilhadas.

Inclui utilitários de validação, formatação, armazenamento, manipulação de foco e recursos de acessibilidade.

## 5. Inicialização do sistema

O arquivo `index.js` é responsável por iniciar o funcionamento da página.

A inicialização ocorre após o carregamento do documento HTML, utilizando o evento `DOMContentLoaded` quando necessário.

A sequência principal de inicialização é:

1. Personalization
2. Navigation
3. Modals
4. Catalog
5. Assistant
6. Eventos que conectam diferentes módulos
7. Melhorias de interface
8. Registro de informações de inicialização

A ordem é importante porque algumas funcionalidades dependem de configurações e recursos inicializados anteriormente.

## 6. Comunicação entre módulos

Os módulos utilizam o sistema de importação e exportação do JavaScript ES Modules.

Isso permite compartilhar funções e dados sem concentrar toda a lógica em um único arquivo.

Exemplos:

- `index.js` importa e inicializa os módulos principais.
- `catalog.js` utiliza o catálogo centralizado em `state.js`.
- `assistant.js` utiliza dados e funções compartilhados para conduzir a jornada.
- `modals.js` utiliza funções auxiliares de `utils.js`.
- `personalization.js` utiliza configurações centralizadas em `state.js`.

## 7. Integrações e recursos externos

O projeto possui integração com o Forminit para recebimento das solicitações.

Também utiliza recursos do navegador, como:

- DOM API;
- LocalStorage;
- IntersectionObserver;
- CSS Custom Properties;
- JavaScript ES Modules.

## 8. Princípios de organização

A arquitetura segue alguns princípios:

- **Separação de responsabilidades:** cada módulo possui uma finalidade específica.
- **Reutilização:** funções compartilhadas ficam em módulos próprios.
- **Centralização de dados:** configurações e referências comuns ficam organizadas.
- **Manutenibilidade:** alterações podem ser feitas em módulos específicos sem concentrar toda a lógica em um único arquivo.
- **Acessibilidade:** foco, atributos ARIA e navegação são considerados na implementação.

## 9. Referência da versão

Este documento descreve a arquitetura da FGP Tech na versão estável **1.0.0**.

Alterações futuras na estrutura do projeto devem ser refletidas nesta documentação.
