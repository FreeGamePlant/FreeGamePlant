# FGP Technologies — Catálogo de Serviços

**Versão de referência:** 1.0.0  
**Módulo principal:** `catalog.js`  
**Base de dados:** `state.js`

---

## 1. Visão geral

O catálogo da FGP Technologies apresenta os serviços oferecidos pela divisão tecnológica da Free Game Plant.

Sua estrutura permite organizar os serviços em categorias e subcategorias, apresentando informações específicas sobre cada modalidade.

O catálogo também funciona como ponto de entrada para o FGP Assistant, permitindo que o visitante inicie uma solicitação a partir de um serviço de seu interesse.

## 2. Organização

O catálogo utiliza uma estrutura hierárquica:

```text
Catálogo
└── Categoria
    └── Subcategoria
        └── Detalhes do serviço
```

Essa organização facilita a navegação e permite agrupar serviços relacionados.

Na versão 1.0.0, o catálogo possui:

- 5 categorias principais.
- 21 serviços distribuídos entre as categorias.
- Informações individuais para cada serviço.

## 3. Base de dados

A base de dados do catálogo está centralizada em:

`pages/tech/modules/state.js`

Ela é disponibilizada por meio da constante:

`CATEGORIES_DB`

Essa estrutura contém os dados utilizados pelo catálogo, pelo Assistant e por outros módulos que necessitam consultar informações dos serviços.

Cada categoria possui informações como:

- Identificador.
- Ícone.
- Título.
- Descrição.
- Características.
- Lista de subcategorias.

## 4. Informações dos serviços

As subcategorias possuem informações próprias, que podem incluir:

| Campo | Finalidade |
|---|---|
| `id` | Identificação interna do serviço. |
| `icon` | Ícone utilizado na interface. |
| `title` | Nome do serviço. |
| `description` | Apresentação resumida. |
| `priceRange` | Faixa de preço ou referência de orçamento. |
| `priceNote` | Observação sobre os valores apresentados. |
| `deadline` | Referência de prazo. |
| `status` | Situação de disponibilidade do serviço. |
| `longDescription` | Descrição detalhada. |
| `features` | Características e recursos. |
| `projectTypes` | Tipos de projetos relacionados. |
| `paymentTerms` | Condições de pagamento. |
| `additionalCosts` | Possíveis custos adicionais. |
| `observations` | Informações complementares. |

Nem todos os serviços precisam apresentar exatamente as mesmas informações.

## 5. Funcionamento do módulo

O arquivo `catalog.js` é responsável por apresentar e controlar a navegação do catálogo.

Suas responsabilidades incluem:

- Consultar as categorias disponíveis.
- Localizar categorias e subcategorias.
- Apresentar os serviços na interface.
- Exibir informações detalhadas.
- Controlar a navegação entre os níveis do catálogo.
- Permitir iniciar uma solicitação relacionada a um serviço.

## 6. Integração com o FGP Assistant

O catálogo possui integração direta com o módulo `assistant.js`.

Quando o visitante seleciona a opção de solicitar um serviço, o catálogo pode iniciar a jornada do Assistant informando a categoria e a subcategoria selecionadas.

Essa comunicação permite que o Assistant utilize o serviço escolhido como referência para construir a jornada de solicitação.

Assim, o visitante não precisa selecionar novamente um serviço que já escolheu no catálogo.

## 7. Situação dos serviços

Os serviços podem possuir diferentes estados de disponibilidade, definidos em seus respectivos registros.

Entre os estados utilizados estão:

- `available`: serviço disponível.
- `evaluation`: serviço sujeito a avaliação.

Esses estados permitem apresentar condições diferentes para cada modalidade de serviço.

## 8. Manutenção do catálogo

Para adicionar, modificar ou remover serviços, a estrutura de dados em `state.js` deve ser atualizada.

É importante preservar:

- A identificação única das categorias e subcategorias.
- A consistência dos campos utilizados pelos módulos.
- A compatibilidade com o FGP Assistant.
- A integridade das informações exibidas ao visitante.

Alterações na estrutura dos dados também devem ser verificadas nos módulos que dependem de `CATEGORIES_DB`.

## 9. Objetivos do catálogo

O catálogo foi desenvolvido para:

- Apresentar os serviços de maneira organizada.
- Facilitar a descoberta de soluções.
- Tornar as informações acessíveis ao visitante.
- Conectar a apresentação dos serviços ao processo de solicitação.
- Facilitar futuras expansões da FGP Technologies.

---

## 10. Referência técnica

Este documento descreve o catálogo da FGP Technologies na versão estável **1.0.0**.

A estrutura documentada corresponde à organização presente em `state.js` e ao funcionamento de `catalog.js`.
