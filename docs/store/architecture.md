# FGP Store — Arquitetura Técnica

**Versão de referência:** Em desenvolvimento  
**Divisão:** FGP Store  
**Organização:** Free Game Plant

---

## 1. Visão geral

A FGP Store utiliza uma arquitetura baseada em HTML, CSS e JavaScript para apresentar e organizar os produtos e conteúdos da Free Game Plant.

Sua estrutura é dividida em três arquivos principais:

- `store.html`: estrutura e conteúdo da página.
- `store.css`: identidade visual, layout e responsividade.
- `store.js`: lógica de navegação, dados, interações e funcionalidades.

A arquitetura mantém os setores dentro de uma única página, utilizando diferentes visualizações para organizar o conteúdo.

## 2. Estrutura de diretórios

```text
pages/
├── store.html
└── store/
    ├── store.css
    └── store.js

assets/
├── apk/
├── img/
└── mcaddon/
```

### Responsabilidade dos diretórios

| Diretório | Responsabilidade |
|---|---|
| `pages/` | Páginas principais do site. |
| `pages/store/` | Arquivos de estilo e lógica da Store. |
| `assets/apk/` | Arquivos APK disponibilizados pela FGP. |
| `assets/img/` | Imagens, capas, ícones e recursos visuais. |
| `assets/mcaddon/` | Mods e add-ons distribuídos pela FGP. |

## 3. Arquivos principais

### 3.1. store.html

Responsável pela estrutura visual e organização dos conteúdos da FGP Store.

Contém:

- Cabeçalho e navegação principal.
- Menu lateral.
- Painel de personalização de cores.
- Visualização inicial da Store.
- Catálogo Games / Apps.
- Setor FGP MineLabs.
- Setor Products.
- Modais e painéis de conteúdo.
- Rodapé e informações complementares.

A página utiliza identificadores e atributos `data-view` para permitir que o JavaScript controle a navegação entre os setores.

### 3.2. store.css

Responsável pela apresentação visual da Store.

Gerencia:

- Identidade visual.
- Cores e variáveis CSS.
- Layout dos setores.
- Cartões de produtos e jogos.
- Cabeçalho e menus.
- Modais e painéis.
- Animações e transições.
- Adaptação para diferentes tamanhos de tela.

### 3.3. store.js

Responsável pelo comportamento e funcionamento da Store.

Suas principais responsabilidades são:

- Gerenciamento dos dados dos jogos.
- Navegação entre visualizações.
- Renderização dinâmica do catálogo.
- Pesquisa e filtros.
- Exibição de informações em modais.
- Gerenciamento de paletas de cores.
- Persistência das preferências no navegador.
- Controle do menu lateral.
- Gerenciamento do painel de conteúdo do FGP MineLabs.

## 4. Organização das visualizações

A Store utiliza diferentes visualizações dentro da mesma página.

### 4.1. Home

É a página inicial da FGP Store.

Apresenta os três setores principais:

- Games / Apps.
- FGP MineLabs.
- Products.

Cada setor possui um cartão de apresentação que permite acessar sua respectiva visualização.

### 4.2. Games / Apps

Apresenta o catálogo de jogos e aplicativos desenvolvidos pela FGP.

Possui:

- Campo de pesquisa.
- Filtros por disponibilidade.
- Filtros por plataforma.
- Cartões dinâmicos.
- Informações individuais dos projetos.
- Modal com detalhes e opções de acesso ou download.

### 4.3. FGP MineLabs

Setor dedicado aos mods e add-ons de Minecraft Bedrock desenvolvidos pela Free Game Plant.

Apresenta os projetos, suas informações, arquivos disponíveis e conteúdos complementares.

O FGP Vanilla+ possui um painel próprio com visualizações de conteúdo e receitas.

### 4.4. Products

Setor destinado à apresentação de produtos digitais e físicos da FGP.

Sua implementação encontra-se em desenvolvimento.

## 5. Gerenciamento de dados

O catálogo Games / Apps utiliza uma estrutura de dados JavaScript denominada `GAMES_DB`.

Cada projeto pode possuir informações como:

| Campo | Descrição |
|---|---|
| `id` | Identificador interno. |
| `title` | Nome do projeto. |
| `description` | Descrição do projeto. |
| `icon` | Caminho da imagem principal. |
| `cover` | Caminho da imagem de capa. |
| `status` | Situação de disponibilidade. |
| `platforms` | Plataformas compatíveis. |
| `releaseDate` | Data de lançamento. |
| `genre` | Gênero ou categoria. |
| `dev` | Responsável pelo desenvolvimento. |
| `downloadsList` | Lista de opções de acesso e download. |

Os dados são utilizados pelo sistema de renderização para construir os cartões e os modais de cada projeto.

## 6. Navegação e interação

A navegação entre os setores é controlada pela função `showView()`.

O sistema utiliza o atributo `data-view` para identificar a visualização solicitada.

Quando uma visualização é selecionada:

1. As demais visualizações são ocultadas.
2. A visualização solicitada é apresentada.
3. A navegação principal é atualizada.
4. A página retorna ao início da rolagem.
5. O menu lateral é fechado.

O sistema também utiliza delegação de eventos para reconhecer elementos com o atributo `data-view`.

## 7. Pesquisa, filtros e renderização

O catálogo utiliza a função `renderGames()` para apresentar dinamicamente os projetos registrados em `GAMES_DB`.

A pesquisa considera o título e a descrição dos jogos.

Os filtros permitem organizar os resultados por:

- Todos.
- Disponíveis.
- Android.
- Windows.
- Em breve.

Quando nenhum projeto corresponde aos critérios selecionados, o sistema apresenta uma mensagem de catálogo vazio.

## 8. Personalização visual

A Store possui um sistema de personalização de cores.

O usuário pode selecionar paletas predefinidas ou modificar individualmente:

- Cor primária.
- Cor de destaque.
- Cor de fundo.
- Cor do texto.

As alterações são aplicadas por meio de propriedades personalizadas do CSS (*CSS Custom Properties*).

As preferências são armazenadas no `localStorage` do navegador, utilizando a chave `fgp_store_palette`.

O sistema também permite restaurar a paleta padrão.

## 9. Modais e painéis

A Store utiliza diferentes interfaces de interação:

- Modal de informações e acesso dos jogos.
- Modal FGP Acessos.
- Painel lateral de navegação.
- Painel de personalização visual.
- Painel de conteúdo do FGP MineLabs.

Esses componentes são controlados pelo JavaScript e interagem com os elementos definidos no HTML.

## 10. Tecnologias e recursos utilizados

| Tecnologia / Recurso | Aplicação |
|---|---|
| HTML5 | Estrutura da página. |
| CSS3 | Estilização e responsividade. |
| JavaScript | Lógica e interatividade. |
| DOM API | Manipulação dos elementos da página. |
| LocalStorage | Persistência das preferências visuais. |
| CSS Custom Properties | Personalização dinâmica das cores. |
| Font Awesome | Ícones da interface. |
| Google Fonts | Tipografia. |

## 11. Princípios de organização

A arquitetura da FGP Store busca manter:

- Centralização dos setores em uma única plataforma.
- Separação entre estrutura, estilo e lógica.
- Organização dos dados dos projetos.
- Navegação unificada.
- Reutilização de funcionalidades.
- Facilidade de manutenção e expansão.

## 12. Referência

Este documento descreve a arquitetura da FGP Store conforme sua implementação de referência.

Alterações futuras na estrutura, nos arquivos ou nas funcionalidades deverão ser refletidas nesta documentação.

---

*FGP Store — Free Game Plant*  
*Densidade e não Volume.*
