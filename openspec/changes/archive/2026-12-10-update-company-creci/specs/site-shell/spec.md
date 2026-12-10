## MODIFIED Requirements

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
