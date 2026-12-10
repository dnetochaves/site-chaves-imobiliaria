# site-shell Specification

## Purpose

Garante que toda página pública do site tenha um header de navegação e um footer institucional consistentes, para que o usuário sempre tenha acesso à navegação principal e às informações de identificação da empresa, independente de qual página está vendo.

## Requirements

### Requirement: Header presente em toda página
Toda página pública do site SHALL exibir um header no topo contendo a logo da marca, os links de navegação principal (Alugar, Comprar, Anunciar, Ajuda) e uma ação de conta que reflete o estado de autenticação: um CTA de login quando o usuário não está autenticado, ou o nome do usuário e uma ação de sair quando está autenticado.

#### Scenario: Header visível na Home
- **WHEN** um usuário não autenticado acessa a rota `/`
- **THEN** o header aparece no topo com a logo, os 4 links de navegação e um CTA de login

#### Scenario: Header consistente entre páginas
- **WHEN** um usuário navega de uma página pública para outra do site
- **THEN** o mesmo header (mesma logo, mesmos links) continua presente no topo

#### Scenario: Header reflete usuário autenticado
- **WHEN** um usuário autenticado acessa qualquer página pública
- **THEN** o header exibe o nome do usuário e uma ação para sair, em vez do CTA de login

### Requirement: Links de navegação do header são elementos clicáveis
Cada item de navegação do header (Alugar, Comprar, Anunciar, Ajuda) SHALL ser um elemento clicável (link) com um destino de URL definido. A ação de conta (login ou sair) SHALL ser clicável e disparar o fluxo correspondente.

#### Scenario: Clicar em um link de navegação
- **WHEN** um usuário clica em um dos links do header
- **THEN** o navegador tenta navegar para a URL associada àquele link

#### Scenario: Clicar no CTA de login
- **WHEN** um usuário não autenticado clica no CTA de login do header
- **THEN** o navegador é redirecionado para o fluxo de login OAuth

#### Scenario: Clicar em sair
- **WHEN** um usuário autenticado clica na ação de sair
- **THEN** a sessão é encerrada e o header volta a exibir o CTA de login

### Requirement: Footer presente em toda página
Toda página pública do site SHALL exibir um footer contendo a logo da marca, a identificação da empresa (CRECI e CNPJ) e links organizados em colunas temáticas (Buscar, Proprietários, Chaves). A identificação SHALL usar os dados reais da imobiliária: `CRECI 3478-J`, a sede `Salvador, BA` e `CNPJ 49.840.197/0001-66`. O footer SHALL NOT exibir os valores de exemplo `CRECI 00000-J`, `São Paulo, SP` ou `CNPJ 00.000.000/0001-00`.

#### Scenario: Footer visível na Home
- **WHEN** um usuário acessa a rota `/` e rola até o final da página
- **THEN** o footer aparece com a logo, a identificação da empresa e as 3 colunas de links

#### Scenario: Footer exibe a identificação real da imobiliária
- **WHEN** um usuário acessa qualquer página pública e rola até o footer
- **THEN** a identificação da empresa exibe `CRECI 3478-J`, `Salvador, BA` e `CNPJ 49.840.197/0001-66`

#### Scenario: Footer não exibe dados de exemplo
- **WHEN** um usuário acessa qualquer página pública e rola até o footer
- **THEN** o footer não exibe `CRECI 00000-J`, `São Paulo, SP` nem `CNPJ 00.000.000/0001-00`

#### Scenario: Links do footer são clicáveis
- **WHEN** um usuário clica em um link de qualquer coluna do footer
- **THEN** o navegador tenta navegar para a URL associada àquele link

### Requirement: Header oferece acesso aos favoritos quando autenticado
Quando o usuário está autenticado, o header SHALL exibir um link visível para a página de favoritos.

#### Scenario: Link de favoritos visível pra usuário autenticado
- **WHEN** um usuário autenticado acessa qualquer página pública
- **THEN** o header exibe um link para `/favoritos`

#### Scenario: Link de favoritos ausente pra usuário não autenticado
- **WHEN** um usuário não autenticado acessa qualquer página pública
- **THEN** o header não exibe nenhum link para `/favoritos`

### Requirement: Header oferece acesso ao painel administrativo somente para staff
Quando o usuário autenticado tem permissão de staff, o header SHALL exibir um link visível para o painel administrativo. Para qualquer outro usuário (autenticado sem permissão de staff ou não autenticado), o header SHALL NOT exibir nenhum link ou indicação do painel.

#### Scenario: Link do painel visível para staff
- **WHEN** um usuário autenticado com permissão de staff acessa qualquer página pública
- **THEN** o header exibe um link para `/admin`

#### Scenario: Link do painel ausente para usuário autenticado sem permissão de staff
- **WHEN** um usuário autenticado sem permissão de staff acessa qualquer página pública
- **THEN** o header não exibe nenhum link para `/admin`

#### Scenario: Link do painel ausente para usuário não autenticado
- **WHEN** um usuário não autenticado acessa qualquer página pública
- **THEN** o header não exibe nenhum link para `/admin`

### Requirement: Header oferece menu de navegação em telas pequenas
Em telas estreitas, o header SHALL oferecer um botão de menu que dá acesso a todos os links de navegação principal (Alugar, Comprar, Anunciar, Ajuda) e, conforme o usuário, a Favoritos (somente autenticado) e ao painel administrativo (somente staff). O botão SHALL ter um rótulo acessível que indique a ação (abrir ou fechar o menu) e SHALL informar se o menu está aberto. A ação de conta (entrar ou sair) SHALL continuar visível no header mesmo com o menu fechado.

#### Scenario: Abrir o menu no celular
- **WHEN** um usuário, em tela estreita, aciona o botão de menu do header
- **THEN** o header exibe a lista de links de navegação principal e o botão passa a indicar que o menu está aberto

#### Scenario: Fechar o menu
- **WHEN** o menu está aberto e o usuário aciona o botão de menu novamente ou pressiona a tecla Esc
- **THEN** o menu é fechado

#### Scenario: Fechar o menu ao navegar
- **WHEN** o menu está aberto e o usuário aciona um dos links
- **THEN** o navegador vai para a página do link e o menu fica fechado

#### Scenario: Menu para usuário não autenticado
- **WHEN** um usuário não autenticado abre o menu em tela estreita
- **THEN** o menu exibe Alugar, Comprar, Anunciar e Ajuda, sem Favoritos e sem Admin

#### Scenario: Menu para usuário autenticado sem permissão de staff
- **WHEN** um usuário autenticado sem permissão de staff abre o menu em tela estreita
- **THEN** o menu exibe os links principais e Favoritos, sem Admin

#### Scenario: Menu para usuário staff
- **WHEN** um usuário autenticado com permissão de staff abre o menu em tela estreita
- **THEN** o menu exibe os links principais, Favoritos e Admin

#### Scenario: Tela larga não exibe o botão de menu
- **WHEN** um usuário acessa o site em tela larga (desktop)
- **THEN** o header exibe os links de navegação diretamente, sem o botão de menu

### Requirement: Header oferece acesso a Minhas visitas quando autenticado
Quando o usuário está autenticado, o header SHALL exibir um link visível para a página "Minhas visitas", também presente no menu de navegação em telas pequenas. Para um usuário não autenticado, o header e o menu SHALL NOT exibir esse link.

#### Scenario: Link visível para usuário autenticado
- **WHEN** um usuário autenticado acessa qualquer página pública
- **THEN** o header exibe um link para `/minhas-visitas`

#### Scenario: Link no menu em tela estreita
- **WHEN** um usuário autenticado abre o menu de navegação em tela estreita
- **THEN** o menu exibe o link para Minhas visitas

#### Scenario: Link ausente para usuário não autenticado
- **WHEN** um usuário não autenticado acessa qualquer página pública
- **THEN** nem o header nem o menu exibem link para `/minhas-visitas`

### Requirement: Favicon reflete a marca oficial
O site SHALL usar o favicon oficial da marca Chaves Imobiliária (não um ícone genérico ou placeholder de scaffold) na aba do navegador.

#### Scenario: Favicon visível na aba do navegador
- **WHEN** um usuário acessa qualquer página pública do site
- **THEN** a aba do navegador exibe o favicon oficial da marca
