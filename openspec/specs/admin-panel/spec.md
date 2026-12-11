# admin-panel Specification

## Purpose

Oferece à equipe da Chaves (usuários staff) uma área administrativa dentro do site para moderar anúncios de imóveis, sem depender de chamadas diretas à API.

## Requirements

### Requirement: Painel administrativo é restrito a usuários staff
O sistema SHALL permitir o acesso às páginas do painel administrativo (`/admin` e subrotas) apenas a usuários autenticados com permissão de staff. Um usuário autenticado sem permissão de staff SHALL ver a mesma tela de "Página não encontrada" exibida para rotas inexistentes, sem qualquer indicação de que o painel existe. Um usuário não autenticado SHALL ser levado a iniciar o fluxo de login.

#### Scenario: Usuário staff acessa o painel
- **WHEN** um usuário autenticado com permissão de staff acessa `/admin`
- **THEN** o sistema exibe a página inicial do painel administrativo

#### Scenario: Usuário autenticado sem permissão de staff acessa o painel
- **WHEN** um usuário autenticado sem permissão de staff acessa `/admin` (ou qualquer subrota)
- **THEN** o sistema exibe "Página não encontrada", sem exibir nenhum conteúdo do painel

#### Scenario: Usuário não autenticado acessa o painel
- **WHEN** um usuário não autenticado acessa `/admin`
- **THEN** o sistema inicia o fluxo de login, sem exibir conteúdo do painel

#### Scenario: Estado da sessão ainda em verificação
- **WHEN** a sessão do usuário ainda está sendo validada ao acessar `/admin`
- **THEN** o sistema exibe um indicador de carregamento, sem exibir o painel nem "Página não encontrada" antes de saber se o usuário é staff

### Requirement: Painel lista os imóveis de todos os status com filtros
A página inicial do painel SHALL exibir a lista paginada (20 por página) de imóveis em qualquer status — rascunho, em análise, publicado, pausado, alugado, vendido ou removido —, mostrando para cada um: foto de capa (quando houver), título, endereço (bairro e cidade), status em português, data de cadastro, o corretor atribuído (ou a ausência dele) e o selo "Verificado" quando o imóvel foi verificado pela equipe, e SHALL oferecer para cada imóvel a ação de abrir seus detalhes. O painel SHALL permitir filtrar por status (abrindo em "Todos"), por corretor (incluindo "Sem corretor"), por verificação (todos, verificados ou não verificados) e por busca de texto, SHALL permitir ordenar por mais novos (padrão) ou mais antigos, e SHALL exibir a contagem total.

#### Scenario: Lista de publicados carregada
- **WHEN** um usuário staff acessa a página inicial do painel
- **THEN** o painel exibe os imóveis de todos os status (inclusive os publicados), cada um com título, localização, status e corretor atribuído, e a contagem total

#### Scenario: Imóveis pausados aparecem na lista
- **WHEN** existem imóveis pausados
- **THEN** a lista os exibe, com o status "Pausado", sem ser preciso saber o ID

#### Scenario: Filtrar por status
- **WHEN** um usuário staff escolhe um status no filtro (ex.: "Pausado")
- **THEN** a lista exibe apenas imóveis com aquele status, voltando para a primeira página

#### Scenario: Filtrar por corretor
- **WHEN** um usuário staff escolhe um corretor no filtro
- **THEN** a lista exibe apenas os imóveis atribuídos àquele corretor

#### Scenario: Filtrar imóveis sem corretor
- **WHEN** um usuário staff escolhe "Sem corretor" no filtro de corretor
- **THEN** a lista exibe apenas os imóveis que não têm corretor atribuído

#### Scenario: Buscar por texto
- **WHEN** um usuário staff digita um texto na busca e confirma
- **THEN** a lista exibe apenas os imóveis que correspondem à busca, voltando para a primeira página

#### Scenario: Ordenar por mais antigos
- **WHEN** um usuário staff escolhe a ordenação "Mais antigos"
- **THEN** a lista passa a exibir os imóveis do cadastro mais antigo para o mais novo

#### Scenario: Navegar entre páginas
- **WHEN** há mais imóveis do que cabem em uma página e o usuário aciona outra página
- **THEN** a lista exibe os imóveis daquela página, mantendo os filtros

#### Scenario: Nenhum imóvel publicado
- **WHEN** nenhum imóvel atende aos filtros (ou não há imóveis)
- **THEN** o painel exibe uma mensagem informando que não há imóveis, em vez de uma área em branco

#### Scenario: Erro ao carregar a lista
- **WHEN** a busca dos imóveis falha
- **THEN** o painel exibe uma mensagem de erro, sem quebrar o restante da página

#### Scenario: Selo de verificado na lista
- **WHEN** a lista contém um imóvel verificado pela equipe
- **THEN** a linha desse imóvel exibe o selo "Verificado", e os imóveis não verificados não exibem o selo

#### Scenario: Filtrar por verificação
- **WHEN** um usuário staff escolhe "Verificados" (ou "Não verificados") no filtro de verificação
- **THEN** a lista exibe apenas os imóveis verificados (ou apenas os não verificados), voltando para a primeira página

### Requirement: Painel permite abrir um imóvel pelo ID
O painel SHALL oferecer um campo para informar o ID de um imóvel e abrir sua tela de moderação, independente do status do imóvel (inclusive não publicados).

#### Scenario: Abrir imóvel existente por ID
- **WHEN** um usuário staff informa o ID de um imóvel existente e confirma
- **THEN** o sistema exibe a tela de moderação daquele imóvel com seus dados e status atual

#### Scenario: Abrir imóvel inexistente por ID
- **WHEN** um usuário staff informa o ID de um imóvel que não existe
- **THEN** o sistema informa que o imóvel não foi encontrado

#### Scenario: ID inválido
- **WHEN** um usuário staff tenta abrir um imóvel com um valor que não é um número inteiro positivo
- **THEN** o sistema não navega e indica que o ID é inválido

### Requirement: Staff gerencia a publicação de um imóvel pela lista
Cada imóvel da lista SHALL oferecer exatamente as ações de publicação que a API informa como permitidas naquele momento (aprovar, pausar, rejeitar, republicar, verificar e remover a verificação), sem oferecer nenhuma outra e sem o painel decidir por conta própria quais valem para cada status. Pausar e rejeitar SHALL pedir confirmação antes de enviar; aprovar, republicar, verificar e remover a verificação SHALL ser enviados direto. Verificar e remover a verificação SHALL alterar apenas a curadoria do imóvel, sem mudar seu status de publicação. Ao pausar um imóvel cuja unidade tem visitas agendadas futuras, a confirmação SHALL avisar que as visitas continuam marcadas, mas que ninguém mais consegue reservar horários. Ao executar uma ação com sucesso, a lista SHALL refletir o novo status ou a nova situação de verificação. Um imóvel pausado sem nenhuma ação de publicação permitida (mesmo que ainda aceite remover a verificação) SHALL exibir a explicação de que a unidade já tem outro anúncio ativo. Se a API recusar a ação, o sistema SHALL exibir uma mensagem em português conforme o motivo, mantendo o status exibido até a lista ser atualizada. Enquanto uma ação está em andamento, as ações daquele imóvel SHALL ficar indisponíveis.

#### Scenario: Aprovar um imóvel
- **WHEN** um usuário staff aciona "Aprovar" em um imóvel em análise
- **THEN** o imóvel é publicado e a lista passa a exibir o novo status

#### Scenario: Pausar um imóvel
- **WHEN** um usuário staff aciona "Pausar" em um imóvel publicado e confirma
- **THEN** o imóvel é pausado e a lista passa a exibir o novo status

#### Scenario: Rejeitar um imóvel
- **WHEN** um usuário staff aciona "Rejeitar" em um imóvel em análise e confirma
- **THEN** o imóvel é removido e a lista passa a exibir o novo status

#### Scenario: Republicar um imóvel pausado
- **WHEN** um usuário staff aciona "Republicar" em um imóvel pausado
- **THEN** o imóvel volta a ser publicado e a lista passa a exibir o novo status

#### Scenario: Apenas as ações permitidas são oferecidas
- **WHEN** a API informa que um imóvel aceita apenas determinadas ações
- **THEN** a lista exibe um botão para cada ação informada e nenhum botão a mais

#### Scenario: Imóvel sem ações permitidas
- **WHEN** um imóvel não aceita nenhuma ação (ex.: removido)
- **THEN** a lista não exibe nenhuma ação de publicação para ele

#### Scenario: Imóvel pausado cuja unidade já tem outro anúncio ativo
- **WHEN** um imóvel pausado não aceita nenhuma ação de publicação (nem republicar)
- **THEN** a lista exibe a explicação de que a unidade já tem outro anúncio ativo

#### Scenario: Desistir de pausar ou rejeitar
- **WHEN** um usuário staff aciona "Pausar" ou "Rejeitar" e recusa a confirmação
- **THEN** nada é enviado e o imóvel continua como estava

#### Scenario: Aviso de visitas agendadas ao pausar
- **WHEN** um usuário staff aciona "Pausar" em um imóvel cuja unidade tem visitas agendadas futuras
- **THEN** a confirmação informa quantas visitas há e que elas continuam marcadas, mas ninguém mais consegue reservar horários

#### Scenario: Pausar sem visitas agendadas
- **WHEN** um usuário staff aciona "Pausar" em um imóvel cuja unidade não tem visitas agendadas futuras
- **THEN** a confirmação não exibe o aviso de visitas

#### Scenario: Imóvel mudou de status
- **WHEN** a API recusa a ação porque o imóvel já mudou de status (outra pessoa da equipe agiu antes)
- **THEN** o sistema informa que o imóvel mudou de status e atualiza a lista

#### Scenario: Unidade já tem outro anúncio ativo ao republicar
- **WHEN** a API recusa "Republicar" porque a unidade já tem outro anúncio em análise ou publicado
- **THEN** o sistema informa que a unidade já tem outro anúncio ativo e mantém o imóvel pausado

#### Scenario: Ação recusada pela API
- **WHEN** a API recusa a ação por qualquer outro motivo (diferente dos dois casos acima)
- **THEN** o sistema exibe uma mensagem de erro em português e mantém o status exibido

#### Scenario: Ação em andamento
- **WHEN** uma ação de publicação está sendo enviada
- **THEN** as ações daquele imóvel ficam indisponíveis até a resposta chegar, evitando envios duplicados

#### Scenario: Verificar um imóvel
- **WHEN** um usuário staff aciona "Verificar" em um imóvel que a API informa como verificável
- **THEN** o imóvel passa a ser verificado, a linha exibe o selo "Verificado" e o status de publicação não muda

#### Scenario: Remover a verificação
- **WHEN** um usuário staff aciona "Remover verificação" em um imóvel verificado
- **THEN** o imóvel deixa de ser verificado e a linha deixa de exibir o selo

#### Scenario: Verificação sem confirmação
- **WHEN** um usuário staff aciona "Verificar" ou "Remover verificação"
- **THEN** a ação é enviada direto, sem diálogo de confirmação

#### Scenario: Verificação não permitida
- **WHEN** a API recusa verificar ou remover a verificação porque a situação do imóvel já mudou
- **THEN** o sistema informa que o imóvel mudou e atualiza a lista, sem exibir mensagem em inglês

### Requirement: Painel oferece navegação entre suas seções
Toda página do painel administrativo SHALL exibir uma navegação que permita ir para a seção de imóveis, para a seção de leads, para a seção de visitas, para a seção de corretores, para a seção de pessoas e para a seção de atualizações cadastrais, indicando qual seção está ativa. A aba de atualizações SHALL exibir a quantidade de propostas pendentes quando houver alguma.

#### Scenario: Navegar do painel de imóveis para os leads
- **WHEN** um usuário staff, em qualquer página do painel, aciona o link "Leads"
- **THEN** o sistema exibe a página de leads do painel

#### Scenario: Voltar para imóveis
- **WHEN** um usuário staff, na página de leads, aciona o link "Imóveis"
- **THEN** o sistema exibe a página inicial do painel (imóveis)

#### Scenario: Navegar para as visitas
- **WHEN** um usuário staff, em qualquer página do painel, aciona o link "Visitas"
- **THEN** o sistema exibe a página de visitas do painel, com a seção de visitas indicada como ativa

#### Scenario: Navegar para os corretores
- **WHEN** um usuário staff, em qualquer página do painel, aciona o link "Corretores"
- **THEN** o sistema exibe a página de corretores do painel, com a seção de corretores indicada como ativa

#### Scenario: Navegar para as pessoas
- **WHEN** um usuário staff, em qualquer página do painel, aciona o link "Pessoas"
- **THEN** o sistema exibe a lista de pessoas do painel, com a seção de pessoas indicada como ativa, e ela continua ativa no cadastro e no detalhe de uma pessoa

#### Scenario: Navegar para as atualizações cadastrais
- **WHEN** um usuário staff, em qualquer página do painel, aciona o link "Atualizações"
- **THEN** o sistema exibe a lista de propostas de atualização cadastral, com a seção indicada como ativa, e ela continua ativa no detalhe de uma proposta

#### Scenario: Contador de propostas pendentes
- **WHEN** existem propostas de atualização cadastral pendentes
- **THEN** a aba "Atualizações" exibe a quantidade de pendentes, e o número diminui depois que a equipe aprova ou recusa uma delas

#### Scenario: Nenhuma proposta pendente
- **WHEN** não há proposta pendente
- **THEN** a aba "Atualizações" aparece sem contador

### Requirement: Painel lista os leads com filtros
O painel SHALL exibir a lista paginada de leads, mostrando para cada um: nome, telefone, tipo, status, contexto (quando houver) e o número da unidade relacionada (quando houver). O painel SHALL permitir filtrar a lista por status e por tipo, e SHALL exibir a contagem total de leads que atendem aos filtros.

#### Scenario: Lista de leads carregada
- **WHEN** um usuário staff acessa a página de leads
- **THEN** o painel exibe os leads com nome, telefone, tipo e status, e a contagem total

#### Scenario: Filtrar por status
- **WHEN** um usuário staff seleciona um status no filtro (ex.: "Novo")
- **THEN** a lista é atualizada para exibir apenas leads com aquele status, voltando para a primeira página

#### Scenario: Filtrar por tipo
- **WHEN** um usuário staff seleciona um tipo no filtro (ex.: "Contato sobre imóvel")
- **THEN** a lista é atualizada para exibir apenas leads daquele tipo, voltando para a primeira página

#### Scenario: Remover um filtro
- **WHEN** um usuário staff volta um filtro para "Todos"
- **THEN** a lista é atualizada sem aquele critério

#### Scenario: Navegar entre páginas de leads
- **WHEN** há mais leads do que cabem em uma página e o usuário staff aciona outra página
- **THEN** a lista exibe os leads daquela página, mantendo os filtros ativos

#### Scenario: Nenhum lead encontrado
- **WHEN** nenhum lead atende aos filtros (ou não há leads)
- **THEN** o painel exibe uma mensagem informando que não há leads, em vez de uma área em branco

#### Scenario: Erro ao carregar os leads
- **WHEN** a busca dos leads falha
- **THEN** o painel exibe uma mensagem de erro, sem quebrar o restante da página

### Requirement: Staff pode alterar o status de um lead
Cada lead na lista SHALL permitir ao usuário staff escolher um novo status entre novo, em atendimento, concluído e perdido. Ao concluir com sucesso, a lista SHALL refletir o novo status do lead. Se a API recusar a mudança (ex.: transição não permitida), o sistema SHALL exibir uma mensagem de erro em português indicando que o status não pôde ser alterado, mantendo o status exibido inalterado.

#### Scenario: Alterar o status com sucesso
- **WHEN** um usuário staff escolhe um novo status para um lead e a API aceita a mudança
- **THEN** a lista passa a exibir o novo status desse lead

#### Scenario: Mudança recusada pela API
- **WHEN** a API recusa a mudança de status (ex.: transição não permitida)
- **THEN** o sistema exibe uma mensagem de erro em português e mantém o status exibido como estava

#### Scenario: Mudança em andamento
- **WHEN** a mudança de status de um lead está sendo enviada
- **THEN** o controle de status desse lead fica indisponível até a resposta chegar, evitando envios duplicados

### Requirement: Staff pode abrir uma conversa de WhatsApp com o lead
Cada lead cujo telefone contém dígitos suficientes para formar um número válido SHALL oferecer uma ação que abre, em nova aba, uma conversa de WhatsApp com o telefone informado pelo lead. Quando o telefone não permitir formar um número válido, o painel SHALL NOT exibir essa ação, sem esconder o telefone em si.

#### Scenario: Abrir WhatsApp de um lead com telefone válido
- **WHEN** um usuário staff aciona o atalho de WhatsApp de um lead com telefone válido
- **THEN** o sistema abre uma conversa de WhatsApp com o telefone daquele lead em uma nova aba

#### Scenario: Lead com telefone inutilizável
- **WHEN** o telefone de um lead não tem dígitos suficientes para formar um número válido
- **THEN** o painel exibe o telefone como foi informado, sem o atalho de WhatsApp

### Requirement: Staff pode criar horários de visita para um imóvel
A página de visitas SHALL permitir ao usuário staff criar um horário de visita para um imóvel: informar o ID do imóvel, conferir o imóvel encontrado (título e endereço), informar data e hora e, opcionalmente, observações. A data e a hora informadas SHALL ser interpretadas como horário de Salvador, independentemente do fuso do navegador, e a tela SHALL indicar isso. Ao criar com sucesso, o sistema SHALL confirmar o horário criado exibindo o ID da visita, a data e hora (no horário de Salvador) e o status retornados pela API, e SHALL atualizar a lista de visitas.

#### Scenario: Imóvel encontrado pelo ID
- **WHEN** um usuário staff informa o ID de um imóvel existente na seção de criar horário
- **THEN** o sistema exibe o título e o endereço do imóvel para conferência

#### Scenario: Imóvel não encontrado
- **WHEN** um usuário staff informa o ID de um imóvel que não existe
- **THEN** o sistema informa que o imóvel não foi encontrado e não permite criar o horário

#### Scenario: ID de imóvel inválido
- **WHEN** um usuário staff informa um valor que não é um número inteiro positivo
- **THEN** o sistema indica que o ID é inválido, sem buscar o imóvel

#### Scenario: Criar o horário com sucesso
- **WHEN** um usuário staff, com um imóvel encontrado, informa data e hora e confirma a criação
- **THEN** o sistema exibe a confirmação com o ID da visita, a data e hora e o status do horário criado

#### Scenario: Data e hora não informadas
- **WHEN** um usuário staff tenta criar o horário sem informar data e hora
- **THEN** o sistema impede o envio e indica que a data e hora são obrigatórias

#### Scenario: Criação recusada pela API
- **WHEN** a API recusa a criação do horário
- **THEN** o sistema exibe uma mensagem de erro em português e mantém os dados preenchidos

#### Scenario: Criação em andamento
- **WHEN** a criação do horário está sendo enviada
- **THEN** a ação de criar fica indisponível até a resposta chegar, evitando envios duplicados

#### Scenario: Data e hora interpretadas como horário de Salvador
- **WHEN** um usuário staff informa 05/10/2026 às 14:30 e confirma, com o navegador em qualquer fuso
- **THEN** o horário criado corresponde a 14:30 em Salvador (17:30 UTC) e a confirmação o exibe como 14:30

#### Scenario: Aviso do horário de Salvador
- **WHEN** um usuário staff vê o formulário de criação de horário
- **THEN** a tela indica que a data e a hora são em horário de Salvador

#### Scenario: Novo horário aparece na lista
- **WHEN** um horário é criado com sucesso
- **THEN** a lista de visitas é atualizada e o novo horário passa a aparecer quando o filtro de status o inclui

### Requirement: Painel lista as visitas com filtros
A página de visitas SHALL exibir a lista paginada de visitas (20 por página), mostrando para cada uma: data e hora (no horário de Salvador), status em português (disponível, agendada, concluída ou cancelada), o imóvel (título, com link para a tela de moderação do imóvel quando o anúncio existe; apenas o endereço quando não existe), o endereço, os dados de quem reservou (nome ou e-mail, e-mail, telefone e observações do visitante) quando houver reserva, e a nota interna da equipe quando houver, rotulada separadamente das observações do visitante. A lista SHALL ser exibida na ordem recebida da API. O painel SHALL permitir filtrar por status (abrindo em "Agendadas"; também Todas, Disponíveis, Concluídas e Canceladas), por ID do imóvel e por período (de e até, em horário de Salvador), e SHALL exibir a contagem total.

#### Scenario: Lista aberta em Agendadas
- **WHEN** um usuário staff abre a página de visitas
- **THEN** o filtro de status está em "Agendadas" e a lista mostra apenas visitas agendadas

#### Scenario: Visita agendada com dados do visitante
- **WHEN** a lista contém uma visita agendada
- **THEN** a visita mostra data e hora, status, imóvel, endereço, o nome ou e-mail do visitante, seu e-mail, telefone e observações, e a nota da equipe quando houver

#### Scenario: Horário livre sem visitante
- **WHEN** a lista contém um horário disponível, ainda sem reserva
- **THEN** a visita mostra data e hora, status e imóvel, sem dados de visitante

#### Scenario: Visita sem anúncio publicado
- **WHEN** a lista contém uma visita cujo imóvel não tem mais anúncio publicado
- **THEN** a visita mostra o endereço, sem link para a moderação de imóvel

#### Scenario: Filtrar por status
- **WHEN** um usuário staff escolhe um status (ex.: "Concluídas") ou "Todas"
- **THEN** a lista é atualizada e volta para a primeira página

#### Scenario: Filtrar por imóvel
- **WHEN** um usuário staff informa o ID de um imóvel no filtro
- **THEN** a lista mostra apenas visitas daquele imóvel, e um ID de imóvel inexistente resulta em lista vazia, sem erro

#### Scenario: ID de imóvel inválido no filtro
- **WHEN** um usuário staff informa no filtro um valor que não é um número inteiro positivo
- **THEN** o sistema indica que o ID é inválido e não atualiza a lista

#### Scenario: Filtrar por período
- **WHEN** um usuário staff informa uma data inicial e/ou final
- **THEN** a lista mostra apenas visitas cujo horário está dentro do período, do início do dia inicial ao fim do dia final, em horário de Salvador

#### Scenario: Navegar entre páginas
- **WHEN** há mais visitas do que cabem em uma página e o usuário aciona outra página
- **THEN** a lista exibe as visitas daquela página, mantendo os filtros

#### Scenario: Nenhuma visita encontrada
- **WHEN** nenhuma visita atende aos filtros
- **THEN** a página informa que não há visitas, em vez de uma área em branco

#### Scenario: Carregando e erro
- **WHEN** as visitas estão sendo buscadas, ou a busca falha
- **THEN** a página exibe um indicador de carregamento ou uma mensagem de erro, respectivamente, sem quebrar o restante da página

### Requirement: Staff pode cancelar ou concluir uma visita pela lista
Cada visita agendada na lista SHALL oferecer as ações "Concluir" e "Cancelar", cada uma com uma confirmação antes de enviar. Visitas em outros status SHALL NOT oferecer essas ações. Ao executar com sucesso, a lista SHALL refletir o novo status. Se a API recusar a ação, o sistema SHALL exibir uma mensagem em português conforme o motivo (visita que não pode ser alterada no estado atual, sem permissão, visita não encontrada, sessão expirada), mantendo o status como estava. Enquanto a ação está em andamento, os botões da confirmação SHALL ficar indisponíveis.

#### Scenario: Concluir uma visita agendada
- **WHEN** um usuário staff aciona "Concluir" em uma visita agendada e confirma
- **THEN** a visita é concluída e a lista passa a refletir o novo status

#### Scenario: Cancelar uma visita agendada
- **WHEN** um usuário staff aciona "Cancelar" em uma visita agendada e confirma
- **THEN** a visita é cancelada e a lista passa a refletir o novo status

#### Scenario: Desistir da ação
- **WHEN** um usuário staff aciona uma ação e recusa a confirmação
- **THEN** nada é enviado e a visita continua como estava

#### Scenario: Ação recusada pela API
- **WHEN** a API recusa a ação porque a visita não pode ser alterada no estado atual
- **THEN** o sistema exibe uma mensagem de erro em português e mantém o status exibido

#### Scenario: Visita não encontrada
- **WHEN** a API informa que a visita não existe
- **THEN** o sistema informa que a visita não foi encontrada

#### Scenario: Ações só para visitas agendadas
- **WHEN** uma visita está disponível, concluída ou cancelada
- **THEN** ela não oferece as ações de concluir e cancelar

#### Scenario: Ação em andamento
- **WHEN** a conclusão ou o cancelamento está sendo enviado
- **THEN** os botões da confirmação ficam indisponíveis até a resposta chegar, evitando envios duplicados

### Requirement: Painel lista os corretores com busca
A página de corretores SHALL exibir a lista de corretores cadastrados, mostrando para cada um: nome, telefone, e-mail (quando houver), CRECI (número e UF, quando houver) e se está ativo. A página SHALL oferecer um alternador "mostrar inativos" (desligado por padrão, exibindo só os corretores ativos) e um campo de busca por nome que filtra a lista já carregada, sem nova chamada à API. Cada corretor SHALL oferecer um link "Ver card público" que abre sua página pública (`/corretores/{slug}`) em uma nova aba.

#### Scenario: Lista de corretores ativos por padrão
- **WHEN** um usuário staff acessa a página de corretores
- **THEN** o painel exibe os corretores ativos, cada um com nome, telefone, e-mail, CRECI e status

#### Scenario: Mostrar também os inativos
- **WHEN** um usuário staff liga o alternador "mostrar inativos"
- **THEN** a lista passa a incluir também os corretores desativados, distinguíveis dos ativos

#### Scenario: Buscar por nome
- **WHEN** um usuário staff digita um trecho de nome no campo de busca
- **THEN** a lista exibe apenas os corretores cujo nome contém aquele trecho, sem nova chamada à API

#### Scenario: Nenhum corretor encontrado
- **WHEN** não há corretores cadastrados, ou nenhum corresponde à busca ou ao filtro de ativos/inativos
- **THEN** o painel exibe uma mensagem informando que não há corretores, em vez de uma área em branco

#### Scenario: Erro ao carregar a lista
- **WHEN** a busca dos corretores falha
- **THEN** o painel exibe uma mensagem de erro, sem quebrar o restante da página

#### Scenario: Abrir o card público de um corretor
- **WHEN** um usuário staff aciona "Ver card público" em um corretor
- **THEN** a página pública daquele corretor abre em uma nova aba

### Requirement: Staff pode cadastrar ou editar um corretor
A página de corretores SHALL oferecer um formulário para cadastrar um corretor, com nome e telefone obrigatórios e e-mail, foto (URL), número do CRECI, UF do CRECI, bio, cidade e redes sociais (Instagram e LinkedIn) opcionais, e SHALL permitir editar esses mesmos campos de um corretor existente. O slug SHALL NOT ser digitado no cadastro (é gerado automaticamente a partir do nome); ao editar um corretor existente, o formulário SHALL exibir o slug atual e SHALL permitir alterá-lo. Ao salvar com sucesso, a lista SHALL refletir o corretor criado ou atualizado. Se a API recusar por já existir outro corretor com o mesmo número de CRECI na mesma UF, ou com o mesmo slug, o sistema SHALL exibir uma mensagem de erro associada ao campo correspondente (CRECI ou slug), sem descartar os demais dados preenchidos.

#### Scenario: Cadastrar um corretor com sucesso
- **WHEN** um usuário staff preenche nome e telefone (e, opcionalmente, e-mail, foto, CRECI, bio, cidade, redes sociais) e confirma o cadastro
- **THEN** o sistema cria o corretor e a lista passa a exibi-lo

#### Scenario: Nome ou telefone não informados
- **WHEN** um usuário staff tenta cadastrar ou salvar um corretor sem informar nome ou telefone
- **THEN** o sistema impede o envio e indica que esses campos são obrigatórios

#### Scenario: Editar um corretor com sucesso
- **WHEN** um usuário staff altera um ou mais campos de um corretor existente e confirma
- **THEN** o sistema salva apenas os campos alterados e a lista passa a exibir os novos dados

#### Scenario: CRECI duplicado
- **WHEN** o número de CRECI e a UF informados já pertencem a outro corretor
- **THEN** o sistema exibe uma mensagem indicando que já existe um corretor com esse CRECI nessa UF, associada aos campos de CRECI

#### Scenario: Envio em andamento
- **WHEN** o cadastro ou a edição de um corretor está sendo enviado
- **THEN** a ação de salvar fica indisponível até a resposta chegar, evitando envios duplicados

#### Scenario: Slug não aparece no cadastro
- **WHEN** um usuário staff preenche o formulário de criar um corretor
- **THEN** o formulário não oferece um campo para digitar o slug

#### Scenario: Editar o slug de um corretor existente
- **WHEN** um usuário staff altera o slug de um corretor existente e confirma
- **THEN** o sistema salva o novo slug e a página pública do corretor passa a responder nesse endereço

#### Scenario: Slug duplicado
- **WHEN** o slug informado na edição já pertence a outro corretor
- **THEN** o sistema exibe uma mensagem indicando que o slug já está em uso, associada ao campo de slug

### Requirement: Staff pode desativar ou reativar um corretor
Cada corretor na lista SHALL oferecer uma ação para desativar (se ativo) ou reativar (se inativo), sem pedir confirmação destrutiva, já que a ação não apaga o cadastro. Ao executar com sucesso, a lista SHALL refletir o novo estado do corretor.

#### Scenario: Desativar um corretor ativo
- **WHEN** um usuário staff aciona "Desativar" em um corretor ativo
- **THEN** o corretor passa a aparecer como inativo na lista

#### Scenario: Reativar um corretor inativo
- **WHEN** um usuário staff aciona "Reativar" em um corretor inativo
- **THEN** o corretor passa a aparecer como ativo na lista

#### Scenario: Ação recusada pela API
- **WHEN** a API recusa a desativação ou a reativação
- **THEN** o sistema exibe uma mensagem de erro em português e mantém o estado exibido como estava

#### Scenario: Ação em andamento
- **WHEN** a desativação ou a reativação está sendo enviada
- **THEN** a ação daquele corretor fica indisponível até a resposta chegar, evitando envios duplicados

### Requirement: Staff pode atribuir um corretor a um imóvel
A lista de imóveis e a tela de detalhe de um imóvel SHALL exibir o corretor atualmente atribuído a ele (quando houver) e SHALL oferecer um seletor, alimentado pelos corretores ativos, para atribuir um corretor ao imóvel ou trocar o corretor atribuído, além de uma ação para remover a atribuição atual. Ao atribuir ou remover com sucesso, a lista e o detalhe SHALL refletir o corretor atribuído (ou a ausência de um).

#### Scenario: Atribuir um corretor a um imóvel sem corretor
- **WHEN** um usuário staff, na lista ou no detalhe de um imóvel sem corretor atribuído, escolhe um corretor no seletor
- **THEN** o sistema atribui o corretor e a tela passa a exibi-lo como responsável pelo imóvel

#### Scenario: Trocar o corretor de um imóvel
- **WHEN** um usuário staff escolhe outro corretor no seletor de um imóvel que já tem corretor atribuído
- **THEN** o sistema substitui a atribuição, sem exigir que a anterior seja removida antes

#### Scenario: Remover a atribuição de um imóvel
- **WHEN** um usuário staff aciona remover atribuição em um imóvel com corretor
- **THEN** o sistema remove a atribuição e a tela deixa de exibir um corretor responsável

#### Scenario: Corretor inativo recusado
- **WHEN** a API recusa a atribuição porque o corretor escolhido está inativo
- **THEN** o sistema exibe uma mensagem informando que o corretor está inativo e precisa ser reativado antes de ser atribuído

#### Scenario: Atribuição em andamento
- **WHEN** uma atribuição ou remoção está sendo enviada
- **THEN** o seletor e a ação de remover ficam indisponíveis até a resposta chegar, evitando envios duplicados

#### Scenario: Atribuir pela lista reflete no detalhe
- **WHEN** um usuário staff atribui um corretor a um imóvel pela lista e depois abre o detalhe desse imóvel
- **THEN** o detalhe exibe o corretor atribuído

### Requirement: Staff pode atribuir um corretor a um lead
Cada lead na lista de leads SHALL exibir o corretor atualmente atribuído a ele (quando houver) e SHALL oferecer um seletor, alimentado pelos corretores ativos, para atribuir um corretor ao lead ou trocar o corretor atribuído, além de uma ação para remover a atribuição atual. Ao atribuir ou remover com sucesso, a lista SHALL refletir o corretor atribuído (ou a ausência de um) para aquele lead.

#### Scenario: Atribuir um corretor a um lead sem corretor
- **WHEN** um usuário staff, em um lead sem corretor atribuído, escolhe um corretor no seletor
- **THEN** o sistema atribui o corretor e a lista passa a exibi-lo naquele lead

#### Scenario: Trocar o corretor de um lead
- **WHEN** um usuário staff escolhe outro corretor no seletor de um lead que já tem corretor atribuído
- **THEN** o sistema substitui a atribuição, sem exigir que a anterior seja removida antes

#### Scenario: Remover a atribuição de um lead
- **WHEN** um usuário staff aciona remover atribuição em um lead com corretor
- **THEN** o sistema remove a atribuição e a lista deixa de exibir um corretor para aquele lead

#### Scenario: Corretor inativo recusado
- **WHEN** a API recusa a atribuição porque o corretor escolhido está inativo
- **THEN** o sistema exibe uma mensagem informando que o corretor está inativo e precisa ser reativado antes de ser atribuído

#### Scenario: Atribuição em andamento
- **WHEN** uma atribuição ou remoção está sendo enviada
- **THEN** o seletor e a ação de remover daquele lead ficam indisponíveis até a resposta chegar, evitando envios duplicados

### Requirement: Detalhe do imóvel no painel exibe dados e status sem ações de publicação
A tela de detalhe de um imóvel no painel SHALL exibir seus dados principais, o endereço completo (rua, número, complemento e CEP, quando informados) e o código interno (quando houver), o status atual em português, o seletor de corretor e um link para a página pública do imóvel, e SHALL oferecer um link para voltar à lista de imóveis do painel, onde as ações de publicação são executadas. Partes do endereço não informadas SHALL ser omitidas, sem exibir texto vazio. A tela de detalhe SHALL NOT oferecer as ações de aprovar, pausar, rejeitar ou republicar.

#### Scenario: Detalhe exibe dados e status
- **WHEN** um usuário staff abre o detalhe de um imóvel pelo ID
- **THEN** a tela exibe título, endereço e o status em português, independentemente do status do imóvel

#### Scenario: Detalhe sem ações de publicação
- **WHEN** um usuário staff abre o detalhe de um imóvel
- **THEN** a tela não oferece botões de aprovar, pausar, rejeitar ou republicar

#### Scenario: Voltar para a lista
- **WHEN** um usuário staff aciona o link para a lista de imóveis na tela de detalhe
- **THEN** o painel exibe a lista de imóveis

#### Scenario: Endereço completo e código interno para a equipe
- **WHEN** um usuário staff abre o detalhe de um imóvel que tem endereço e código interno informados
- **THEN** a tela exibe o endereço completo e o código interno

#### Scenario: Imóvel sem endereço informado
- **WHEN** um usuário staff abre o detalhe de um imóvel cadastrado sem rua e número
- **THEN** a tela exibe a localização (bairro e cidade), sem texto vazio no lugar do endereço

### Requirement: Painel lista as pessoas com busca e filtros
A página de pessoas SHALL exibir a lista paginada das pessoas cadastradas, em ordem de nome, mostrando para cada uma: nome, perfis (Locatário, Proprietário, Fiador, Comprador), CPF e celular formatados (quando houver), e-mail (quando houver), corretor responsável (quando houver) e se está ativa, além do total de pessoas que atendem à busca e aos filtros. A página SHALL oferecer uma busca livre, feita pela API, que encontra a pessoa por parte do nome (sem diferenciar maiúsculas nem acentos), pelo e-mail ou pelo CPF ou celular com ou sem pontuação; e filtros de perfil, de status (ativas por padrão, inativas ou todas) e de corretor responsável. Busca e filtros SHALL NOT ser gravados na URL da página, porque podem conter dados pessoais. Cada pessoa SHALL levar ao seu detalhe.

#### Scenario: Lista de pessoas ativas por padrão
- **WHEN** um usuário staff acessa a página de pessoas
- **THEN** o painel exibe as pessoas ativas em ordem de nome, cada uma com nome, perfis, CPF, celular, e-mail, corretor e status, e o total

#### Scenario: Buscar por nome sem acento
- **WHEN** um usuário staff digita parte de um nome, em outra caixa ou sem acentos
- **THEN** a lista exibe as pessoas cujo nome contém aquele trecho

#### Scenario: Buscar por CPF ou celular com pontuação
- **WHEN** um usuário staff digita um CPF ou um celular com ou sem pontuação
- **THEN** a lista exibe a pessoa que tem aquele CPF ou celular

#### Scenario: Filtrar por perfil, status e corretor
- **WHEN** um usuário staff escolhe um perfil, um status ou um corretor
- **THEN** a lista exibe só as pessoas que atendem a todos os filtros escolhidos, voltando à primeira página

#### Scenario: Busca não vai para a URL
- **WHEN** um usuário staff busca ou filtra pessoas
- **THEN** o endereço da página continua `/admin/pessoas`, sem o texto buscado nem os filtros

#### Scenario: Navegar entre páginas
- **WHEN** há mais pessoas do que cabem em uma página
- **THEN** o painel permite ir para a página seguinte e voltar para a anterior, mantendo a busca e os filtros

#### Scenario: Nenhuma pessoa encontrada
- **WHEN** não há pessoas cadastradas, ou nenhuma atende à busca e aos filtros
- **THEN** o painel exibe uma mensagem informando que nenhuma pessoa foi encontrada, em vez de uma área em branco

#### Scenario: Erro ao carregar a lista
- **WHEN** a busca das pessoas falha
- **THEN** o painel exibe uma mensagem de erro em português, sem quebrar o restante da página

### Requirement: Staff pode cadastrar uma pessoa
A página de pessoas SHALL oferecer a ação "Nova pessoa", que abre um formulário com os blocos da ficha de pessoa: identificação (nome, perfis, referência, código externo, corretor responsável, origem da captação, cliente desde), documentos e contato (CPF, RG, e-mail, celular), endereço (CEP, logradouro, número, complemento, bairro, cidade, UF), dados pessoais (data de nascimento, profissão, estado civil, escolaridade, renda, nacionalidade, naturalidade) e cônjuge opcional (nome, data de nascimento, CPF, profissão, escolaridade, renda, celular, e-mail). Nome e pelo menos um perfil SHALL ser obrigatórios; todos os demais campos SHALL ser opcionais, e o nome do cônjuge SHALL ser obrigatório só quando o bloco de cônjuge for incluído. CPF, celular e CEP SHALL poder ser digitados com ou sem pontuação. Ao cadastrar com sucesso, o sistema SHALL abrir o detalhe da pessoa criada.

#### Scenario: Cadastrar com o mínimo
- **WHEN** um usuário staff informa só o nome e um perfil e confirma
- **THEN** o sistema cria a pessoa, ativa, e abre o seu detalhe

#### Scenario: Cadastrar com a ficha completa e cônjuge
- **WHEN** um usuário staff preenche todos os blocos, inclui o cônjuge e confirma
- **THEN** o sistema cria a pessoa com todos esses dados e o detalhe os exibe

#### Scenario: Nome ou perfil não informados
- **WHEN** um usuário staff tenta cadastrar sem nome ou sem nenhum perfil marcado
- **THEN** o sistema impede o envio e indica os campos obrigatórios

#### Scenario: CPF inválido
- **WHEN** a API recusa o cadastro porque o CPF da pessoa ou do cônjuge é inválido
- **THEN** o sistema exibe uma mensagem de CPF inválido, sem descartar os demais dados preenchidos

#### Scenario: CPF já cadastrado
- **WHEN** a API recusa o cadastro porque o CPF já pertence a outra pessoa
- **THEN** o sistema informa que o CPF já está cadastrado e oferece um link para o detalhe da pessoa que já o tem, sem descartar os dados preenchidos

#### Scenario: Valor recusado pela API
- **WHEN** a API recusa o cadastro por um valor inválido (por exemplo, data de nascimento no futuro, renda negativa ou corretor inexistente)
- **THEN** o sistema exibe uma mensagem em português sobre o problema, sem descartar os dados preenchidos

#### Scenario: Envio em andamento
- **WHEN** o cadastro está sendo enviado
- **THEN** a ação de salvar fica indisponível até a resposta chegar, evitando envios duplicados

### Requirement: Staff pode ver e editar uma pessoa
O detalhe de uma pessoa (`/admin/pessoas/{id}`) SHALL exibir todos os campos da ficha, os perfis, o cônjuge, o status e as datas de cadastro e de última atualização, num formulário editável igual ao do cadastro. Ao salvar, o sistema SHALL enviar só os campos alterados; um campo que estava preenchido e foi apagado SHALL ser limpo. Nome e perfis SHALL NOT poder ficar vazios. Remover o cônjuge SHALL ser uma ação explícita. Após salvar, o detalhe e a lista SHALL refletir os novos dados. Os mesmos erros do cadastro (CPF inválido, CPF já cadastrado, valor recusado) SHALL ser tratados da mesma forma.

#### Scenario: Ver uma pessoa
- **WHEN** um usuário staff abre o detalhe de uma pessoa
- **THEN** o painel exibe todos os campos da ficha preenchidos, os perfis, o cônjuge, o status e as datas de cadastro e de atualização

#### Scenario: Editar um campo
- **WHEN** um usuário staff altera só o celular e salva
- **THEN** o sistema envia só o celular, os outros campos ficam como estavam e a data de atualização muda

#### Scenario: Apagar um campo
- **WHEN** um usuário staff apaga o RG de uma pessoa e salva
- **THEN** a pessoa deixa de ter RG

#### Scenario: Remover o cônjuge
- **WHEN** um usuário staff remove o cônjuge e salva
- **THEN** a pessoa deixa de ter cônjuge

#### Scenario: Salvar sem alterações
- **WHEN** um usuário staff não alterou nenhum campo
- **THEN** a ação de salvar fica indisponível

#### Scenario: Pessoa inexistente
- **WHEN** um usuário staff abre o detalhe de um id que não existe ou não é um número
- **THEN** o painel informa que a pessoa não foi encontrada e oferece voltar para a lista

### Requirement: Staff pode desativar ou reativar uma pessoa
O detalhe de uma pessoa SHALL oferecer a ação "Desativar" (se ativa) ou "Reativar" (se inativa), sem confirmação destrutiva, já que nada é apagado. O painel SHALL NOT oferecer exclusão de pessoa. Se a API recusar porque a situação da pessoa já mudou, o sistema SHALL informar isso e recarregar o detalhe.

#### Scenario: Desativar uma pessoa ativa
- **WHEN** um usuário staff aciona "Desativar" no detalhe de uma pessoa ativa
- **THEN** a pessoa passa a aparecer como inativa, mantém todos os dados e some da lista padrão (de ativas)

#### Scenario: Reativar uma pessoa inativa
- **WHEN** um usuário staff aciona "Reativar" no detalhe de uma pessoa inativa
- **THEN** a pessoa volta a aparecer como ativa

#### Scenario: Situação já mudou
- **WHEN** a API recusa a ação porque a pessoa já está no status pedido
- **THEN** o sistema informa que a situação da pessoa mudou e recarrega o detalhe, sem mensagem em inglês

#### Scenario: Ação em andamento
- **WHEN** a desativação ou a reativação está sendo enviada
- **THEN** a ação fica indisponível até a resposta chegar

### Requirement: Staff pode anotar uma pessoa
O detalhe de uma pessoa SHALL exibir as anotações da mais nova para a mais antiga, cada uma com o texto, a data e hora em horário de Salvador e o autor (indicado como "você" quando for o usuário logado), e SHALL oferecer um campo para acrescentar uma anotação. Anotações SHALL NOT ser editadas nem removidas pelo painel.

#### Scenario: Acrescentar uma anotação
- **WHEN** um usuário staff escreve um texto e aciona "Adicionar anotação"
- **THEN** a anotação aparece em primeiro lugar na lista, com a data e "você" como autor, e o campo é limpo

#### Scenario: Anotação vazia
- **WHEN** o campo de anotação está vazio ou só com espaços
- **THEN** a ação de adicionar fica indisponível

#### Scenario: Pessoa sem anotações
- **WHEN** a pessoa não tem anotações
- **THEN** o detalhe informa que ainda não há anotações

#### Scenario: Anotação recusada pela API
- **WHEN** a API recusa a anotação
- **THEN** o sistema exibe uma mensagem de erro em português e mantém o texto digitado

### Requirement: Dados pessoais não saem do painel
O painel SHALL NOT colocar dados pessoais de uma pessoa (nome, CPF, RG, e-mail, celular, endereço, renda, data de nascimento, anotações) na URL de nenhuma página nem em mensagens do console do navegador. A URL do detalhe SHALL usar só o id numérico.

#### Scenario: URL do detalhe
- **WHEN** um usuário staff abre o detalhe de uma pessoa
- **THEN** o endereço da página é `/admin/pessoas/{id}`, sem nenhum outro dado da pessoa

### Requirement: Staff compartilha o link de atualização cadastral de uma pessoa
O detalhe de uma pessoa no painel SHALL exibir um quadro "Atualização cadastral" com a situação do link mais recente da pessoa: o estado (ativo, expirado, revogado, bloqueado ou concluído), a data de criação, a validade, as tentativas falhas de confirmação e, quando houver, um aviso de proposta aguardando revisão com link para ela. Quando a pessoa nunca teve um link, o quadro SHALL oferecer só o botão "Gerar link". O botão de gerar SHALL criar um novo link; quando já existir um link ativo, o botão SHALL se chamar "Gerar novo link" e avisar que o link anterior deixa de valer. Depois de gerar, o painel SHALL exibir a mensagem pronta e as ações "WhatsApp" (quando a pessoa tem celular), "E-mail" (quando a pessoa tem e-mail) e "Copiar mensagem". A URL do link SHALL aparecer só nesse momento: ao sair da página ou recarregá-la, ela não pode ser exibida de novo. O painel SHALL NOT enviar a mensagem sozinho; quem envia é o usuário staff, pelo próprio WhatsApp ou e-mail. Com um link ativo, o quadro SHALL oferecer "Revogar link".

#### Scenario: Pessoa sem link
- **WHEN** um usuário staff abre o detalhe de uma pessoa que nunca teve link de atualização
- **THEN** o quadro "Atualização cadastral" exibe só o botão "Gerar link"

#### Scenario: Gerar e compartilhar o link
- **WHEN** um usuário staff aciona "Gerar link" para uma pessoa ativa com celular e e-mail
- **THEN** o painel exibe a mensagem pronta, a validade e os botões "WhatsApp", "E-mail" e "Copiar mensagem", e o estado do link passa a ser ativo

#### Scenario: Abrir o WhatsApp com a mensagem
- **WHEN** o usuário staff aciona "WhatsApp" depois de gerar o link
- **THEN** o WhatsApp abre em nova aba, com a conversa da pessoa e a mensagem já preenchida

#### Scenario: Copiar a mensagem
- **WHEN** o usuário staff aciona "Copiar mensagem"
- **THEN** a mensagem com o link vai para a área de transferência e o painel confirma a cópia

#### Scenario: Pessoa sem celular ou sem e-mail
- **WHEN** o link é gerado para uma pessoa sem celular utilizável ou sem e-mail
- **THEN** o botão do canal ausente não aparece, e "Copiar mensagem" continua disponível

#### Scenario: URL não pode ser recuperada
- **WHEN** o usuário staff recarrega o detalhe da pessoa depois de gerar o link
- **THEN** o quadro exibe o estado e a validade do link, mas não a URL nem a mensagem, e oferece "Gerar novo link"

#### Scenario: Gerar novo link substitui o anterior
- **WHEN** um usuário staff aciona "Gerar novo link" e confirma o aviso de que o link anterior deixa de valer
- **THEN** um novo link é gerado, e o anterior passa a ser revogado

#### Scenario: Revogar o link
- **WHEN** um usuário staff aciona "Revogar link" em um link ativo e confirma
- **THEN** o estado do link passa a ser revogado e o quadro volta a oferecer "Gerar novo link"

#### Scenario: Pessoa inativa
- **WHEN** um usuário staff tenta gerar o link de uma pessoa desativada
- **THEN** o painel informa "Reative o cadastro antes de compartilhar." e não gera link

#### Scenario: Pessoa sem dado para confirmar a identidade
- **WHEN** um usuário staff tenta gerar o link de uma pessoa sem data de nascimento e sem CPF
- **THEN** o painel informa que é preciso preencher a data de nascimento ou o CPF antes de compartilhar, porque é com eles que a pessoa confirma a identidade

#### Scenario: Proposta aguardando revisão
- **WHEN** a pessoa já enviou uma proposta que ainda não foi decidida
- **THEN** o quadro exibe "Proposta aguardando revisão" com um link para a revisão da proposta

### Requirement: Painel lista as propostas de atualização cadastral
A página de atualizações cadastrais SHALL exibir a lista paginada das propostas enviadas pelas próprias pessoas, da mais recente para a mais antiga, mostrando para cada uma: o nome da pessoa, o status (pendente, aprovada ou recusada), os nomes dos campos alterados em português, a data de envio e, quando decidida, a data da decisão. A página SHALL oferecer um filtro de status (pendentes por padrão, aprovadas, recusadas ou todas) e exibir o total de propostas do filtro. Cada proposta SHALL levar ao seu detalhe. O filtro SHALL NOT incluir dados pessoais na URL.

#### Scenario: Pendentes por padrão
- **WHEN** um usuário staff abre a página de atualizações
- **THEN** o painel exibe as propostas pendentes, da mais recente para a mais antiga, com o nome da pessoa, os campos alterados e a data de envio

#### Scenario: Filtrar por status
- **WHEN** um usuário staff escolhe outro status no filtro
- **THEN** a lista exibe só as propostas daquele status, voltando à primeira página

#### Scenario: Nenhuma proposta
- **WHEN** o filtro escolhido não tem propostas
- **THEN** a página informa que não há propostas, em vez de uma lista vazia sem explicação

### Requirement: Staff revisa uma proposta campo a campo
O detalhe de uma proposta SHALL exibir o nome da pessoa (com link para o cadastro), o status, a data de envio e, para cada campo alterado, o nome do campo em português, o valor atual do cadastro e o valor proposto, formatados para leitura (datas no formato brasileiro, renda em reais, CPF, celular e CEP com pontuação, opções com o rótulo em português, valor vazio indicado como "vazio" e cônjuge mostrado com seus dados ou como "remover cônjuge"). Enquanto a proposta estiver pendente, cada campo SHALL ter uma caixa de seleção, todas marcadas no início. Depois da decisão, o detalhe SHALL exibir o resultado: quem decidiu (o próprio usuário como "você"), quando, os campos aplicados e, na recusa, o motivo; e SHALL informar que os valores propostos não são mais guardados.

#### Scenario: Comparar valores
- **WHEN** um usuário staff abre uma proposta pendente que altera o celular e o bairro
- **THEN** o painel exibe uma linha para cada campo, com o valor atual e o proposto formatados, e as duas caixas de seleção marcadas

#### Scenario: Proposta de remover o valor
- **WHEN** a proposta apaga um campo que tinha valor no cadastro
- **THEN** o valor proposto aparece como "vazio"

#### Scenario: Proposta já decidida
- **WHEN** um usuário staff abre uma proposta aprovada ou recusada
- **THEN** o painel exibe o resultado, sem caixas de seleção nem botões de decisão

#### Scenario: Proposta inexistente
- **WHEN** um usuário staff abre o detalhe de uma proposta que não existe
- **THEN** o painel informa que a proposta não foi encontrada e oferece voltar à lista

### Requirement: Staff aprova ou recusa uma proposta
No detalhe de uma proposta pendente, o painel SHALL oferecer "Aprovar selecionados", que aplica ao cadastro só os campos marcados, e "Recusar", que pede um motivo opcional de até 500 caracteres e não aplica nada. Aprovar SHALL exigir pelo menos um campo marcado. Depois da decisão, o painel SHALL atualizar o detalhe, a lista e o contador de pendentes, e o cadastro da pessoa SHALL refletir os campos aplicados. Erros da API SHALL aparecer em português.

#### Scenario: Aprovar todos os campos
- **WHEN** um usuário staff aciona "Aprovar selecionados" com todos os campos marcados
- **THEN** a proposta passa a aprovada com todos os campos aplicados, e o cadastro da pessoa passa a ter os valores propostos

#### Scenario: Aprovar só alguns campos
- **WHEN** um usuário staff desmarca o celular e aprova
- **THEN** só os campos marcados são aplicados ao cadastro, e o detalhe mostra os campos aplicados

#### Scenario: Nenhum campo marcado
- **WHEN** um usuário staff desmarca todos os campos
- **THEN** o botão "Aprovar selecionados" fica indisponível e o painel indica que é preciso marcar pelo menos um campo ou recusar

#### Scenario: Recusar com motivo
- **WHEN** um usuário staff aciona "Recusar", escreve um motivo e confirma
- **THEN** a proposta passa a recusada com o motivo registrado, e o cadastro não muda

#### Scenario: Outra pessoa decidiu antes
- **WHEN** a API responde que a proposta já foi decidida
- **THEN** o painel informa que outra pessoa da equipe já decidiu essa proposta e recarrega o detalhe

#### Scenario: Valor que não passa mais na validação
- **WHEN** a API recusa a aprovação porque um valor proposto ficou inválido
- **THEN** o painel informa quais campos têm problema, nada é aplicado e a proposta continua pendente
