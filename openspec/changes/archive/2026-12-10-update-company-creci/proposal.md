## Why

O footer de todas as páginas públicas ainda mostra a identificação de exemplo do Design System (`CRECI 00000-J · São Paulo, SP` e `CNPJ 00.000.000/0001-00`). A imobiliária tem dados próprios (**CRECI J-3478**, **CNPJ 49.840.197/0001-66**, sediada em **Salvador/BA**) e a identificação exibida ao público precisa ser a real.

## What Changes

- O footer passa a exibir o CRECI real: **CRECI 3478-J**, no lugar de `CRECI 00000-J`.
- A cidade/UF ao lado do CRECI passa a ser **Salvador, BA**, no lugar de `São Paulo, SP`.
- O footer passa a exibir o CNPJ real: **CNPJ 49.840.197/0001-66**, no lugar de `CNPJ 00.000.000/0001-00`.
- O comentário no código que marca CRECI e CNPJ como dados de exemplo é removido, pois nenhum dos dois é mais placeholder.

## Capabilities

### New Capabilities

_Nenhuma._

### Modified Capabilities
- `site-shell`: o requisito "Footer presente em toda página" passa a fixar a identificação real da empresa (CRECI 3478-J, Salvador, BA, CNPJ 49.840.197/0001-66).

## Impact

- `src/components/shell/Footer.tsx` (textos de CRECI, cidade/UF e CNPJ, e o comentário de placeholder).
- Nenhuma mudança de API, dependências ou outras telas. O CRECI dos corretores (cadastro no painel e página pública do corretor) não é afetado.
