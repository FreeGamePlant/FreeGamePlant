# FGP Technologies — FGP Assistant

**Versão de referência:** 1.0.0  
**Módulo principal:** `assistant.js`  
**Integração de envio:** `forminit.js`

---

## 1. Visão geral

O FGP Assistant é o sistema guiado de solicitações da FGP Technologies.

Sua finalidade é coletar informações sobre clientes e seus projetos por meio de uma jornada interativa, organizada em etapas.

O sistema adapta as perguntas conforme o tipo de serviço selecionado, permitindo coletar informações relevantes para cada solicitação.

## 2. Organização técnica

O funcionamento do FGP Assistant envolve principalmente:

| Arquivo | Responsabilidade |
|---|---|
| `assistant.js` | Controla a jornada, as etapas, os dados e a navegação. |
| `state.js` | Fornece dados e estados compartilhados. |
| `utils.js` | Disponibiliza funções auxiliares, validações e armazenamento. |
| `forminit.js` | Recebe os dados preparados e realiza o envio da solicitação. |

O módulo principal está localizado em:

`pages/tech/modules/assistant.js`

## 3. Funcionamento da jornada

A jornada é composta por microetapas dinâmicas, identificadas internamente por códigos como E1–E38.

As etapas são construídas conforme as informações e escolhas do solicitante.

O fluxo pode incluir:

1. Identificação do tipo de solicitante.
2. Informações pessoais ou empresariais.
3. Seleção e identificação do serviço.
4. Descrição do projeto e seus objetivos.
5. Requisitos específicos da solução.
6. Preferências e condições de produção.
7. Informações complementares.
8. Revisão dos dados.
9. Envio da solicitação.

A sequência e as perguntas podem variar de acordo com a categoria e a subcategoria selecionadas.

## 4. Seleção de serviços

O Assistant pode ser iniciado diretamente ou a partir de um serviço específico do catálogo.

Quando a jornada é iniciada a partir de uma categoria ou subcategoria, essas informações são utilizadas para direcionar as perguntas.

Isso conecta o catálogo público ao processo de solicitação.

## 5. Gerenciamento de estado

As informações preenchidas durante a jornada são mantidas no estado do Assistant.

O módulo controla, entre outros dados:

- Etapa atual.
- Categoria e subcategoria selecionadas.
- Informações do solicitante.
- Respostas fornecidas.
- Preferências do projeto.
- Arquivos anexados.

Esse gerenciamento permite que o usuário avance e retorne entre as etapas sem perder imediatamente as informações já preenchidas.

## 6. Salvamento e recuperação de rascunhos

O FGP Assistant possui um mecanismo de salvamento e recuperação de rascunhos utilizando o armazenamento local do navegador.

Quando a jornada é fechada, o sistema preserva o progresso para permitir sua recuperação em uma abertura posterior.

Também existe a possibilidade de iniciar uma nova solicitação, reiniciando o estado anterior.

O objetivo é reduzir a perda de informações durante o preenchimento.

**Observação:** os rascunhos ficam associados ao armazenamento local do navegador utilizado.

## 7. Validação e navegação

O sistema realiza verificações antes de permitir determinadas transições e o envio da solicitação.

Entre os recursos utilizados estão:

- Validação de campos obrigatórios.
- Verificação de informações preenchidas.
- Validação de arquivos anexados.
- Navegação entre etapas.
- Atualização da barra de progresso.
- Exibição de mensagens de feedback.

As validações podem variar conforme os requisitos de cada serviço.

## 8. Anexos

O Assistant permite adicionar imagens à solicitação.

Os arquivos passam por verificações antes do envio, respeitando os seguintes limites:

| Critério | Limite |
|---|---|
| Formatos aceitos | JPEG, PNG e WebP |
| Tamanho máximo por arquivo | 5 MB |
| Quantidade máxima | 5 imagens |
| Tamanho total máximo | 20 MB |

Os arquivos são mantidos durante o preenchimento e passam por validações de formato, tamanho individual e tamanho total.

O processamento e o encaminhamento dos anexos são realizados em conjunto com o módulo `forminit.js`.

## 9. Fechamento da jornada

O fechamento da jornada é controlado pelo próprio Assistant.

Antes de sair pelo botão de fechamento, o usuário recebe uma confirmação informando que o rascunho será preservado.

Ao fechar, o sistema salva o progresso e mantém as informações disponíveis para recuperação.

## 10. Envio da solicitação

Ao concluir o preenchimento, o Assistant prepara os dados coletados e solicita o envio ao módulo `forminit.js`.

O módulo de integração realiza a comunicação com o Forminit.

Após um envio confirmado, o Assistant:

1. Exibe uma mensagem de sucesso.
2. Limpa o rascunho anterior.
3. Aguarda um breve intervalo.
4. Reinicia o estado da jornada.
5. Fecha o painel.

Se ocorrer um erro, o sistema apresenta uma mensagem de feedback ao usuário.

## 11. Objetivos do módulo

O FGP Assistant foi desenvolvido com os seguintes objetivos:

- Facilitar a solicitação de serviços.
- Organizar as informações recebidas.
- Adaptar perguntas ao serviço selecionado.
- Reduzir o preenchimento desnecessário.
- Preservar o progresso do usuário.
- Melhorar a comunicação entre cliente e FGP Technologies.

---

## 12. Referência técnica

O funcionamento descrito corresponde à implementação do FGP Assistant na versão estável **1.0.0**.

Alterações futuras em sua estrutura, etapas, validações ou integração devem ser refletidas nesta documentação.
