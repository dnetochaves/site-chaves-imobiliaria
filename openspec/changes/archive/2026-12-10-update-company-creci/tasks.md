## 1. Footer

- [x] 1.1 Em `src/components/shell/Footer.tsx`, trocar `CRECI 00000-J · São Paulo, SP` por `CRECI 3478-J · Salvador, BA` e `CNPJ 00.000.000/0001-00` por `CNPJ 49.840.197/0001-66`; verificar com `grep -rnE "00000-J|0001-00|São Paulo" src` que não sobra nenhuma ocorrência
- [x] 1.2 Remover o comentário que marca CRECI e CNPJ como dados de exemplo no mesmo arquivo, e verificar que `npm run lint` e a checagem de tipos passam

## 2. Verificação

- [x] 2.1 Abrir a home e outra página pública no navegador (dev server) e confirmar que o footer exibe `CRECI 3478-J · Salvador, BA` e `CNPJ 49.840.197/0001-66`
