import type { components } from "@/lib/api/generated/schema";
import {
  ESCOLARIDADE_OPTIONS,
  ESTADO_CIVIL_OPTIONS,
  formatCelular,
  formatCep,
  formatCpf,
  formatRenda,
} from "@/lib/pessoa-labels";
import { ROTULO_CAMPO } from "@/lib/pessoa-errors";

export type StatusProposta = components["schemas"]["StatusProposta"];
export type StatusPropostaFiltro = components["schemas"]["StatusPropostaFiltro"];
export type EstadoLink = components["schemas"]["EstadoLink"];

export const STATUS_PROPOSTA_OPTIONS: {
  value: StatusPropostaFiltro;
  label: string;
}[] = [
  { value: "pendente", label: "Pendentes" },
  { value: "aprovada", label: "Aprovadas" },
  { value: "recusada", label: "Recusadas" },
  { value: "todas", label: "Todas" },
];

const STATUS_PROPOSTA_LABEL: Record<StatusProposta, string> = {
  pendente: "Pendente",
  aprovada: "Aprovada",
  recusada: "Recusada",
};

export function formatStatusProposta(status: StatusProposta): string {
  return STATUS_PROPOSTA_LABEL[status] ?? status;
}

const ESTADO_LINK_LABEL: Record<EstadoLink, string> = {
  ativo: "Ativo",
  expirado: "Expirado",
  revogado: "Revogado",
  bloqueado: "Bloqueado",
  concluido: "Concluído",
};

export function formatEstadoLink(estado: EstadoLink): string {
  return ESTADO_LINK_LABEL[estado] ?? estado;
}

/** Rótulo pt-BR de um campo da proposta (`conjuge` incluído). */
export function rotuloCampoProposta(campo: string): string {
  if (campo === "conjuge") return "Cônjuge";
  return ROTULO_CAMPO[campo] ?? campo;
}

export const VALOR_VAZIO = "vazio";

/** `1985-04-12` → `12/04/1985`; outro formato volta como veio. */
export function formatDataIso(data: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data.slice(0, 10));
  return match ? `${match[3]}/${match[2]}/${match[1]}` : data;
}

function rotuloOpcao(
  options: { value: string; label: string }[],
  valor: string,
): string {
  return options.find((option) => option.value === valor)?.label ?? valor;
}

function formatEscalar(campo: string, valor: unknown): string {
  if (valor === null || valor === undefined || valor === "") return VALOR_VAZIO;
  if (typeof valor !== "string" && typeof valor !== "number") {
    return JSON.stringify(valor);
  }
  const texto = String(valor);
  switch (campo) {
    case "data_nascimento":
      return formatDataIso(texto);
    case "renda":
      return formatRenda(texto);
    case "celular":
      return formatCelular(texto);
    case "cep":
      return formatCep(texto);
    case "cpf":
      return formatCpf(texto);
    case "estado_civil":
      return rotuloOpcao(ESTADO_CIVIL_OPTIONS, texto);
    case "escolaridade":
      return rotuloOpcao(ESCOLARIDADE_OPTIONS, texto);
    default:
      return texto;
  }
}

const CAMPOS_CONJUGE = [
  "nome",
  "data_nascimento",
  "cpf",
  "profissao",
  "escolaridade",
  "renda",
  "celular",
  "email",
] as const;

/**
 * Valor atual ou proposto de um campo, pronto para leitura: uma linha por
 * item (o cônjuge vira várias linhas). Campo desconhecido mostra o valor em
 * texto, para não quebrar se o back-end acrescentar um campo editável.
 */
export function formatValorProposta(
  campo: string,
  valor: unknown,
  lado: "atual" | "proposto",
): string[] {
  if (campo !== "conjuge") return [formatEscalar(campo, valor)];
  if (valor === null || valor === undefined) {
    return [lado === "proposto" ? "Remover cônjuge" : "Sem cônjuge"];
  }
  if (typeof valor !== "object") return [String(valor)];
  const conjuge = valor as Record<string, unknown>;
  const linhas = CAMPOS_CONJUGE.filter(
    (chave) => conjuge[chave] !== null && conjuge[chave] !== undefined && conjuge[chave] !== "",
  ).map((chave) => `${ROTULO_CAMPO[chave] ?? chave}: ${formatEscalar(chave, conjuge[chave])}`);
  return linhas.length > 0 ? linhas : ["Sem dados"];
}
