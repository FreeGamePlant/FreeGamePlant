# FGP Website — Arquitetura Técnica

## 1. Visão geral

O FGP Website utiliza uma arquitetura baseada em tecnologias web nativas, com HTML, CSS e JavaScript.

Atualmente, sua página inicial concentra a estrutura, a estilização e a lógica de interação em um único arquivo: `index.html`.

A arquitetura foi organizada para oferecer uma apresentação institucional, navegação entre setores e funcionalidades interativas.

## 2. Estrutura de arquivos

A organização principal relacionada à página inicial é:

```text
/
├── index.html
└── assets/
    └── img/
        └── lOGOFGP.png
```

O arquivo `index.html` contém a implementação principal da página inicial.

Os demais diretórios do repositório abrigam os setores independentes da FGP, como Store e Tech.

## 3. Organização interna do index.html

O arquivo está dividido em três partes principais:

### 3.1. HTML

Responsável pela estrutura e organização dos elementos da interface.

Inclui:

- Cabeçalho.
- Navegação principal.
- Menu lateral.
- Painel de cores.
- Seção Hero.
- Seção About.
- Seção News.
- Modal FGP Acessos.
- Rodapé.

### 3.2. CSS

O CSS está incorporado ao próprio documento HTML, dentro da tag `style`.

Sua organização interna utiliza seções comentadas:

1. Reset e variáveis.
2. Estilos base.
3. Header.
4. Side Menu.
5. Color Panel.
6. Hero.
7. Seções genéricas.
8. About.
9. News.
10. Modal Acessos.
11. Footer.

A estilização utiliza variáveis CSS para controlar cores, superfícies, bordas, sombras, espaçamentos e transições.

Também utiliza media queries para adaptar a interface a diferentes dimensões de tela.

### 3.3. JavaScript

O JavaScript também está incorporado ao `index.html`, dentro da tag `script`.

Sua implementação é organizada em funções responsáveis pelas funcionalidades da página.

## 4. Sistema de personalização visual

A página inicial possui um sistema de personalização de cores.

### Paleta padrão

| Propriedade | Valor |
|---|---|
| Primary | `#22c55e` |
| Accent | `#3b82f6` |
| Background | `#0a0e17` |
| Text | `#f1f5f9` |

### Presets

O sistema disponibiliza quatro paletas predefinidas:

- Verde FGP.
- Escuro Azul.
- Roxo Neon.
- Claro.

Também permite personalizar individualmente as cores principais.

### Persistência

As preferências são armazenadas no LocalStorage do navegador.

Chave utilizada:

```javascript
fgp_index_palette
```

As cores são aplicadas por meio de propriedades CSS personalizadas, permitindo atualizar a aparência da interface sem recarregar a página.

## 5. Sistema de navegação

A navegação utiliza links HTML e interações JavaScript.

O sistema possui:

- Header fixo.
- Menu lateral expansível.
- Links para os principais setores.
- Navegação por âncoras internas.
- Fechamento do menu por interação com o overlay ou tecla Escape.

O menu lateral também permite acessar o modal FGP Acessos.

## 6. Sistema de notícias

A seção FGP News utiliza uma estrutura de dados JavaScript chamada `NEWS_DB`.

Cada notícia pode possuir as seguintes propriedades:

| Propriedade | Responsabilidade |
|---|---|
| `title` | Título da notícia. |
| `date` | Data de publicação. |
| `category` | Categoria. |
| `excerpt` | Resumo. |
| `link` | Destino do link de leitura. |

A função `renderNews()` é responsável por gerar os elementos visuais da seção.

Quando não existem notícias cadastradas, a interface apresenta uma mensagem informando que nenhuma notícia foi publicada.

## 7. Sistema de animações

A página utiliza a Intersection Observer API para controlar a exibição de elementos durante a rolagem.

A função `setupReveal()` observa elementos que possuem a classe `reveal`.

Quando um elemento entra na área de observação, a classe `visible` é adicionada, permitindo executar a animação correspondente.

Também existe um efeito de sombra no cabeçalho controlado pela posição da rolagem.

## 8. Modal FGP Acessos

O modal FGP Acessos reúne canais oficiais de contato e redes sociais.

Sua implementação utiliza funções JavaScript para:

- Abrir o modal.
- Fechar pelo botão.
- Fechar ao clicar fora do conteúdo.
- Fechar por meio da tecla Escape.
- Controlar a rolagem da página enquanto o modal está aberto.

## 9. Inicialização

A inicialização das funcionalidades ocorre por meio do evento `DOMContentLoaded`.

As funções executadas são:

```javascript
setupColorPanel();
setupSideMenu();
setupAccessosModal();
renderNews();
setupReveal();
setupHeaderScroll();
```

Essa organização permite configurar os componentes após a estrutura HTML estar disponível.

## 10. Dependências externas

A página utiliza recursos externos para complementar sua apresentação:

- **Font Awesome 6.4.0:** ícones.
- **Google Fonts — Inter:** tipografia.

Esses recursos são carregados por meio de links externos no documento HTML.

## 11. Considerações arquiteturais

A implementação atual concentra HTML, CSS e JavaScript em um único arquivo.

Essa abordagem mantém a página inicial simples de localizar e executar, mas pode tornar a manutenção mais trabalhosa conforme novas funcionalidades forem adicionadas.

Uma futura reorganização poderá separar estilos, scripts e dados em arquivos próprios, desde que isso seja realizado de maneira compatível com a estrutura existente.

## 12. Objetivo da arquitetura

Manter uma base técnica compreensível, funcional e expansível para a página inicial da Free Game Plant, permitindo sua evolução sem comprometer a integração com os demais setores do site.

---

**Free Game Plant — FGP**

*Densidade e não Volume.*
