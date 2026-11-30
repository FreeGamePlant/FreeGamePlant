# FGP Technologies — Integrações

**Versão de referência:** 1.0.0  
**Módulo principal:** `forminit.js`

---

## 1. Visão geral

A FGP Technologies utiliza integrações externas para permitir que determinadas funcionalidades do site operem além do próprio navegador.

Na versão 1.0.0, a principal integração externa é o Forminit, utilizado para receber as solicitações de serviços preenchidas pelo FGP Assistant.

Além disso, o projeto utiliza recursos nativos do navegador para gerenciamento de dados, interface e funcionamento dos módulos.

## 2. Forminit

O Forminit é o serviço externo responsável pelo recebimento dos formulários enviados pela FGP Technologies.

Sua integração está centralizada no arquivo:

`pages/tech/modules/forminit.js`

O módulo recebe os dados preparados durante a jornada do FGP Assistant e realiza o envio da solicitação.

### Responsabilidades

- Preparar os dados da solicitação.
- Organizar as informações coletadas.
- Processar os campos do formulário.
- Encaminhar os anexos selecionados.
- Realizar o envio ao Forminit.
- Tratar o resultado da operação.

## 3. Fluxo de envio

O processo de envio segue esta sequência:

```text
Visitante
    ↓
FGP Assistant
    ↓
Coleta de informações
    ↓
Validação dos dados
    ↓
Preparação da solicitação
    ↓
Forminit
    ↓
Recebimento da solicitação
```

O FGP Assistant é responsável por coletar e validar as informações antes de encaminhá-las ao módulo de integração.

O `forminit.js` executa a etapa de comunicação externa.

## 4. Envio de anexos

A integração também contempla o envio de arquivos selecionados pelo visitante durante a solicitação.

O módulo organiza os anexos em campos próprios, utilizando identificadores numerados para os arquivos.

Também são preparadas informações com os nomes dos arquivos anexados.

**Observação:** a disponibilidade e a visualização de todos os anexos devem ser verificadas no serviço de recebimento. O envio de um arquivo pelo navegador não garante, por si só, que ele será apresentado corretamente em todas as interfaces do Forminit.

### Limites dos anexos

O envio de imagens respeita os seguintes limites definidos pela aplicação:

| Critério | Limite |
|---|---|
| Formatos aceitos | JPEG, PNG e WebP |
| Tamanho máximo por arquivo | 5 MB |
| Quantidade máxima | 5 imagens |
| Tamanho total máximo | 20 MB |

As validações são realizadas no navegador antes do encaminhamento dos arquivos à integração Forminit.

**Observação:** a transmissão dos anexos pela aplicação não garante que todos sejam exibidos da mesma maneira em todas as interfaces ou notificações disponibilizadas pelo Forminit.

## 5. Recursos nativos do navegador

Além do Forminit, o projeto utiliza funcionalidades nativas da plataforma web.

| Recurso | Finalidade |
|---|---|
| DOM API | Manipulação dos elementos da interface. |
| LocalStorage | Armazenamento local de dados e rascunhos. |
| ES Modules | Organização e comunicação entre módulos JavaScript. |
| IntersectionObserver | Detecção de elementos durante a rolagem. |
| CSS Custom Properties | Personalização dinâmica da aparência. |
| File API | Acesso aos arquivos selecionados pelo visitante. |

Esses recursos não representam necessariamente serviços externos: são funcionalidades disponibilizadas pelo próprio navegador.

## 6. Segurança e configuração

As configurações relacionadas a serviços externos devem ser mantidas de maneira organizada.

Informações privadas, credenciais e tokens não devem ser publicados em arquivos acessíveis pelo navegador ou diretamente no repositório público.

Como o projeto utiliza tecnologias executadas no lado do cliente, qualquer informação incorporada ao JavaScript ou aos arquivos públicos do site deve ser considerada acessível aos visitantes.

A integração deve utilizar somente os dados necessários para realizar a operação.

## 7. Tratamento de respostas

O processo de integração deve considerar diferentes resultados:

- Envio concluído.
- Falha na comunicação.
- Dados inválidos ou incompletos.
- Problemas relacionados aos anexos.
- Indisponibilidade do serviço externo.

O visitante deve receber um retorno adequado sobre o resultado da solicitação.

Em caso de falha, as informações preenchidas devem ser preservadas sempre que possível, evitando a perda desnecessária do trabalho realizado.

## 8. Dependências externas

A FGP Technologies depende da disponibilidade do Forminit para receber solicitações por meio dessa integração.

Portanto, alterações nas configurações, limitações do serviço ou indisponibilidades externas podem afetar o processo de envio, mesmo que a interface do site continue funcionando normalmente.

## 9. Manutenção

Alterações na integração devem ser verificadas considerando:

- Compatibilidade com o FGP Assistant.
- Correspondência entre os campos enviados e recebidos.
- Funcionamento do envio de anexos.
- Tratamento de erros.
- Preservação dos dados durante falhas.
- Segurança das configurações.

Qualquer alteração deve ser testada antes de integrar uma nova versão ao site publicado.

---

## 10. Referência técnica

Este documento descreve as integrações da FGP Technologies na versão estável **1.0.0**.

O principal módulo responsável pela comunicação externa é `forminit.js`, localizado em `pages/tech/modules/`.
