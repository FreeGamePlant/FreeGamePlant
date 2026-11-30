# FGP Store — Documentação

**Versão de referência:** Em desenvolvimento  
**Divisão:** FGP Store  
**Organização:** Free Game Plant

---

## 1. Sobre

A FGP Store é a plataforma de distribuição e apresentação de produtos do ecossistema Free Game Plant.

Seu objetivo é reunir jogos, aplicativos, conteúdos de entretenimento, modificações e produtos em um único ambiente.

A Store funciona como um ponto central de acesso aos diferentes setores da FGP.

## 2. Organização

A estrutura da FGP Store é dividida em três setores principais:

| Setor | Descrição |
|---|---|
| Games / Apps | Jogos e aplicativos desenvolvidos pela FGP. |
| FGP MineLabs | Mods e add-ons de Minecraft Bedrock. |
| Products | Produtos digitais e físicos do ecossistema FGP. |

O setor Products encontra-se em preparação.

## 3. Relação com o FGP Entertainment

O entretenimento faz parte da proposta central da FGP Store.

Em vez de manter uma estrutura independente para o entretenimento, a Store funciona como o ambiente que reúne e apresenta seus conteúdos.

Isso permite centralizar a distribuição de jogos, aplicativos e outros projetos relacionados ao entretenimento da FGP.

## 4. Estrutura técnica

Os principais arquivos da Store estão organizados em:

```text
pages/
├── store.html
└── store/
    ├── store.css
    └── store.js
```

### Arquivos principais

| Arquivo | Responsabilidade |
|---|---|
| `store.html` | Estrutura da página e conteúdo dos setores. |
| `store.css` | Estilos, identidade visual e responsividade. |
| `store.js` | Navegação, dados, filtros, modais e funcionalidades. |

Os recursos visuais e arquivos distribuídos pela Store utilizam diretórios da pasta `assets/`.

## 5. Funcionalidades

A Store possui funcionalidades como:

- Navegação entre setores.
- Catálogo de jogos e aplicativos.
- Pesquisa e filtros.
- Apresentação de informações dos produtos.
- Acesso a plataformas externas de distribuição.
- Downloads de arquivos disponibilizados pela FGP.
- Personalização de cores.
- Navegação por menu lateral.

## 6. Filosofia

A FGP Store busca centralizar e organizar os produtos e conteúdos da Free Game Plant.

Seu propósito é facilitar o acesso às criações da FGP, mantendo uma identidade visual e uma experiência de navegação unificadas.

---

## 7. Documentação complementar

| Documento | Descrição |
|---|---|
| [Arquitetura](architecture.md) | Estrutura técnica e organização da Store. |
| [Entertainment](entertainment.md) | Organização do entretenimento dentro da Store. |
| [Products](products.md) | Estrutura e planejamento do setor Products. |

---

*FGP Store — Free Game Plant*  
*Densidade e não Volume.*
