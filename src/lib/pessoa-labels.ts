import type { components } from "@/lib/api/generated/schema";

export type PerfilPessoa = components["schemas"]["PerfilPessoa"];
export type EstadoCivil = components["schemas"]["EstadoCivil"];
export type Escolaridade = components["schemas"]["Escolaridade"];
export type StatusPessoaFiltro = components["schemas"]["StatusFiltro"];

export const PERFIL_PESSOA_OPTIONS: { value: PerfilPessoa; label: string }[] = [
  { value: "locatario", label: "Locatário" },
  { value: "proprietario", label: "Proprietário" },
  { value: "fiador", label: "Fiador" },
  { value: "comprador", label: "Comprador" },
];

export const ESTADO_CIVIL_OPTIONS: { value: EstadoCivil; label: string }[] = [
  { value: "solteiro", label: "Solteiro(a)" },
  { value: "casado", label: "Casado(a)" },
  { value: "uniao_estavel", label: "União estável" },
  { value: "separado", label: "Separado(a)" },
  { value: "divorciado", label: "Divorciado(a)" },
  { value: "viuvo", label: "Viúvo(a)" },
];

export const ESCOLARIDADE_OPTIONS: { value: Escolaridade; label: string }[] = [
  { value: "fundamental_incompleto", label: "Fundamental incompleto" },
  { value: "fundamental_completo", label: "Fundamental completo" },
  { value: "medio_incompleto", label: "Médio incompleto" },
  { value: "medio_completo", label: "Médio completo" },
  { value: "superior_incompleto", label: "Superior incompleto" },
  { value: "superior_completo", label: "Superior completo" },
  { value: "pos_graduacao", label: "Pós-graduação" },
];

export const STATUS_PESSOA_OPTIONS: {
  value: StatusPessoaFiltro;
  label: string;
}[] = [
  { value: "ativo", label: "Ativas" },
  { value: "inativo", label: "Inativas" },
  { value: "todos", label: "Todas" },
];

export function formatPerfil(perfil: PerfilPessoa): string {
  return (
    PERFIL_PESSOA_OPTIONS.find((option) => option.value === perfil)?.label ??
    perfil
  );
}

export function formatPessoaAtivo(ativo: boolean): string {
  return ativo ? "Ativa" : "Inativa";
}

export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

/** `00000000000` → `000.000.000-00`; outro tamanho volta como veio. */
export function formatCpf(cpf: string | null | undefined): string {
  if (!cpf) return "";
  const d = somenteDigitos(cpf);
  if (d.length !== 11) return cpf;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

/** `71999998888` → `(71) 99999-8888`; `7133334444` → `(71) 3333-4444`. */
export function formatCelular(celular: string | null | undefined): string {
  if (!celular) return "";
  const d = somenteDigitos(celular);
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return celular;
}

export function formatCep(cep: string | null | undefined): string {
  if (!cep) return "";
  const d = somenteDigitos(cep);
  if (d.length !== 8) return cep;
  return `${d.slice(0, 5)}-${d.slice(5)}`;
}

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatRenda(renda: string | null | undefined): string {
  if (renda === null || renda === undefined || renda === "") return "";
  const valor = Number(renda);
  return Number.isFinite(valor) ? brl.format(valor) : renda;
}

/** Renda da API (`"3500.50"`) para o campo de texto (`"3500,50"`). */
export function rendaParaCampo(renda: string | null | undefined): string {
  if (!renda) return "";
  const valor = Number(renda);
  if (!Number.isFinite(valor)) return renda;
  return valor.toFixed(2).replace(".", ",");
}

/**
 * Texto do campo de renda para o valor da API: aceita `3500`, `3500,5`,
 * `3.500,50` ou `3500.50`. `null` = vazio; `undefined` = inválido.
 */
export function campoParaRenda(texto: string): string | null | undefined {
  const limpo = texto.trim().replace(/^R\$\s*/, "");
  if (!limpo) return null;
  let normalizado = limpo;
  if (limpo.includes(",")) {
    normalizado = limpo.replace(/\./g, "").replace(",", ".");
  }
  if (!/^\d+(\.\d{1,2})?$/.test(normalizado)) return undefined;
  return Number(normalizado).toFixed(2);
}
