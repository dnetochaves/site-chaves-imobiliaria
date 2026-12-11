"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Bloco,
  CampoSelect,
  CampoTexto,
  type CampoTextoExtras,
} from "@/components/pessoa/campos";
import type {
  SelfUpdateDados,
  SelfUpdateIn,
} from "@/lib/api/hooks/use-atualizacao-cadastral";
import { CORRETOR_UF_OPTIONS } from "@/lib/corretor-labels";
import {
  ESCOLARIDADE_OPTIONS,
  ESTADO_CIVIL_OPTIONS,
  campoParaRenda,
  formatCelular,
  formatCep,
  formatCpf,
  rendaParaCampo,
} from "@/lib/pessoa-labels";
import { diaChaveSalvador } from "@/lib/visita-labels";

/** Campos simples que a pessoa pode editar (contrato `SelfUpdateIn`). */
const CAMPOS = [
  "email",
  "celular",
  "cep",
  "logradouro",
  "numero",
  "complemento",
  "bairro",
  "cidade",
  "estado",
  "data_nascimento",
  "profissao",
  "rg",
  "estado_civil",
  "escolaridade",
  "renda",
  "nacionalidade",
  "naturalidade",
] as const;
type Campo = (typeof CAMPOS)[number];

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
type CampoConjuge = (typeof CAMPOS_CONJUGE)[number];
type ValoresConjuge = Record<CampoConjuge, string>;

/** O que a pessoa digitou. Fica na página (memória) para sobreviver a uma nova confirmação. */
export type Rascunho = {
  valores: Record<Campo, string>;
  conjuge: ValoresConjuge | null;
};

const CONJUGE_VAZIO: ValoresConjuge = {
  nome: "",
  data_nascimento: "",
  cpf: "",
  profissao: "",
  escolaridade: "",
  renda: "",
  celular: "",
  email: "",
};

function paraCampo(campo: string, valor: string | null | undefined): string {
  if (valor === null || valor === undefined) return "";
  if (campo === "renda") return rendaParaCampo(valor);
  if (campo === "celular") return formatCelular(valor);
  if (campo === "cep") return formatCep(valor);
  if (campo === "cpf") return formatCpf(valor);
  return valor;
}

export function rascunhoDosDados(dados: SelfUpdateDados): Rascunho {
  const valores = Object.fromEntries(
    CAMPOS.map((campo) => [campo, paraCampo(campo, dados[campo])]),
  ) as Record<Campo, string>;
  const conjuge = dados.conjuge
    ? (Object.fromEntries(
        CAMPOS_CONJUGE.map((campo) => [
          campo,
          paraCampo(campo, dados.conjuge?.[campo]),
        ]),
      ) as ValoresConjuge)
    : null;
  return { valores, conjuge };
}

function texto(valor: string): string | null {
  const limpo = valor.trim();
  return limpo === "" ? null : limpo;
}

/**
 * Corpo do envio: o formulário inteiro (o servidor guarda só o que mudou).
 * Vazio vira `null`, que propõe apagar o valor. Retorna o problema local, se
 * houver, em vez do corpo.
 */
function montarEnvio(
  rascunho: Rascunho,
): { corpo: SelfUpdateIn } | { problema: string; campo: string } {
  const { valores, conjuge } = rascunho;
  const renda = campoParaRenda(valores.renda);
  if (renda === undefined) {
    return { problema: "Renda: informe um valor como 3.500,00.", campo: "renda" };
  }
  const corpo: Record<string, unknown> = {};
  for (const campo of CAMPOS) {
    corpo[campo] = texto(valores[campo]);
  }
  corpo.renda = renda;
  if (corpo.estado) corpo.estado = String(corpo.estado).toUpperCase();

  if (conjuge) {
    if (!conjuge.nome.trim()) {
      return { problema: "Informe o nome do cônjuge.", campo: "conjuge.nome" };
    }
    const rendaConjuge = campoParaRenda(conjuge.renda);
    if (rendaConjuge === undefined) {
      return {
        problema: "Renda do cônjuge: informe um valor como 3.500,00.",
        campo: "conjuge.renda",
      };
    }
    const bloco: Record<string, unknown> = {};
    for (const campo of CAMPOS_CONJUGE) bloco[campo] = texto(conjuge[campo]);
    bloco.renda = rendaConjuge;
    corpo.conjuge = bloco;
  } else {
    corpo.conjuge = null;
  }
  return { corpo: corpo as SelfUpdateIn };
}

export function AtualizacaoFormulario({
  dados,
  rascunho,
  onRascunho,
  onEnviar,
  enviando,
  erro,
}: {
  /** Dados atuais do cadastro (nome e CPF só para leitura). */
  dados: SelfUpdateDados;
  rascunho: Rascunho;
  onRascunho: (rascunho: Rascunho) => void;
  onEnviar: (corpo: SelfUpdateIn) => void;
  enviando: boolean;
  /** Erro do envio vindo da API, com o campo quando houver. */
  erro: { mensagem: string; campo?: string } | null;
}) {
  const [erroLocal, setErroLocal] = useState<{
    mensagem: string;
    campo?: string;
  } | null>(null);
  const { valores, conjuge } = rascunho;
  const tinhaConjuge = dados.conjuge !== null;
  const hoje = diaChaveSalvador(new Date().toISOString());
  const erroAtual = erroLocal ?? erro;
  const erroNo = (campo: string) =>
    erroAtual?.campo === campo ? erroAtual.mensagem : undefined;

  function alterar(campo: Campo, valor: string) {
    setErroLocal(null);
    onRascunho({ ...rascunho, valores: { ...valores, [campo]: valor } });
  }

  function alterarConjuge(campo: CampoConjuge, valor: string) {
    if (!conjuge) return;
    setErroLocal(null);
    onRascunho({ ...rascunho, conjuge: { ...conjuge, [campo]: valor } });
  }

  function definirConjuge(novo: ValoresConjuge | null) {
    setErroLocal(null);
    onRascunho({ ...rascunho, conjuge: novo });
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const resultado = montarEnvio(rascunho);
    if ("problema" in resultado) {
      setErroLocal({ mensagem: resultado.problema, campo: resultado.campo });
      return;
    }
    setErroLocal(null);
    onEnviar(resultado.corpo);
  }

  function campo(c: Campo, label: string, props: CampoTextoExtras = {}) {
    return (
      <CampoTexto
        id={`atualizacao-${c}`}
        label={label}
        value={valores[c]}
        invalido={erroNo(c)}
        onChange={(valor) => alterar(c, valor)}
        {...props}
      />
    );
  }

  function campoConjuge(
    c: CampoConjuge,
    label: string,
    props: CampoTextoExtras = {},
  ) {
    return (
      <CampoTexto
        id={`atualizacao-conjuge-${c}`}
        label={label}
        value={conjuge?.[c] ?? ""}
        invalido={erroNo(`conjuge.${c}`)}
        onChange={(valor) => alterarConjuge(c, valor)}
        {...props}
      />
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <section className="bg-background-muted flex flex-col gap-1 rounded-xl p-4 text-sm">
        <p className="text-text-secondary text-xs">Nome</p>
        <p className="text-text-primary font-medium break-words">{dados.nome}</p>
        {dados.cpf_mascarado && (
          <>
            <p className="text-text-secondary mt-2 text-xs">CPF</p>
            <p className="text-text-primary font-medium">{dados.cpf_mascarado}</p>
          </>
        )}
        <p className="text-text-secondary mt-2 text-xs">
          Para corrigir o nome ou o CPF, fale com a Chaves Imobiliária.
        </p>
      </section>

      <Bloco titulo="Contato">
        {campo("email", "E-mail", {
          type: "email",
          maxLength: 320,
          autoComplete: "email",
        })}
        {campo("celular", "Celular", {
          type: "tel",
          inputMode: "tel",
          maxLength: 25,
          placeholder: "(71) 99999-9999",
          autoComplete: "tel",
        })}
      </Bloco>

      <Bloco titulo="Endereço">
        {campo("cep", "CEP", {
          inputMode: "numeric",
          maxLength: 9,
          placeholder: "00000-000",
          autoComplete: "postal-code",
        })}
        {campo("logradouro", "Logradouro", {
          maxLength: 255,
          autoComplete: "address-line1",
        })}
        {campo("numero", "Número", { maxLength: 20 })}
        {campo("complemento", "Complemento", {
          maxLength: 120,
          autoComplete: "address-line2",
        })}
        {campo("bairro", "Bairro", { maxLength: 120 })}
        {campo("cidade", "Cidade", {
          maxLength: 120,
          autoComplete: "address-level2",
        })}
        <CampoSelect
          id="atualizacao-estado"
          label="UF"
          value={valores.estado.toUpperCase()}
          vazio="—"
          invalido={erroNo("estado")}
          opcoes={CORRETOR_UF_OPTIONS}
          onChange={(valor) => alterar("estado", valor)}
        />
      </Bloco>

      <Bloco titulo="Dados pessoais">
        {campo("data_nascimento", "Data de nascimento", {
          type: "date",
          max: hoje,
          autoComplete: "bday",
        })}
        {campo("profissao", "Profissão", { maxLength: 120 })}
        {campo("rg", "RG", { maxLength: 30, autoComplete: "off" })}
        <CampoSelect
          id="atualizacao-estado_civil"
          label="Estado civil"
          value={valores.estado_civil}
          vazio="Não informado"
          invalido={erroNo("estado_civil")}
          opcoes={ESTADO_CIVIL_OPTIONS}
          onChange={(valor) => alterar("estado_civil", valor)}
        />
        <CampoSelect
          id="atualizacao-escolaridade"
          label="Escolaridade"
          value={valores.escolaridade}
          vazio="Não informada"
          invalido={erroNo("escolaridade")}
          opcoes={ESCOLARIDADE_OPTIONS}
          onChange={(valor) => alterar("escolaridade", valor)}
        />
        {campo("renda", "Renda mensal (R$)", {
          inputMode: "decimal",
          placeholder: "3.500,00",
        })}
        {campo("nacionalidade", "Nacionalidade", { maxLength: 60 })}
        {campo("naturalidade", "Naturalidade", { maxLength: 120 })}
      </Bloco>

      <Bloco titulo="Cônjuge">
        {conjuge ? (
          <>
            {campoConjuge("nome", "Nome do cônjuge *", {
              maxLength: 255,
              autoComplete: "off",
              className: "sm:col-span-2",
            })}
            {campoConjuge("data_nascimento", "Data de nascimento", {
              type: "date",
              max: hoje,
            })}
            {campoConjuge("cpf", "CPF", {
              inputMode: "numeric",
              maxLength: 14,
              placeholder: "000.000.000-00",
              autoComplete: "off",
            })}
            {campoConjuge("profissao", "Profissão", { maxLength: 120 })}
            <CampoSelect
              id="atualizacao-conjuge-escolaridade"
              label="Escolaridade"
              value={conjuge.escolaridade}
              vazio="Não informada"
              invalido={erroNo("conjuge.escolaridade")}
              opcoes={ESCOLARIDADE_OPTIONS}
              onChange={(valor) => alterarConjuge("escolaridade", valor)}
            />
            {campoConjuge("renda", "Renda mensal (R$)", {
              inputMode: "decimal",
              placeholder: "3.500,00",
            })}
            {campoConjuge("celular", "Celular", {
              type: "tel",
              inputMode: "tel",
              maxLength: 25,
              autoComplete: "off",
            })}
            {campoConjuge("email", "E-mail", {
              type: "email",
              maxLength: 320,
              autoComplete: "off",
            })}
            <div className="sm:col-span-2">
              <Button
                type="button"
                variant="outline"
                className="h-11 md:h-8"
                onClick={() => definirConjuge(null)}
              >
                Remover cônjuge
              </Button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-start gap-2 sm:col-span-2">
            <p className="text-text-secondary text-sm">
              {tinhaConjuge
                ? "O cônjuge será removido quando você enviar."
                : "Nenhum cônjuge informado."}
            </p>
            <Button
              type="button"
              variant="outline"
              className="h-11 md:h-8"
              onClick={() =>
                definirConjuge(
                  tinhaConjuge
                    ? rascunhoDosDados(dados).conjuge
                    : { ...CONJUGE_VAZIO },
                )
              }
            >
              {tinhaConjuge ? "Desfazer remoção" : "Incluir cônjuge"}
            </Button>
          </div>
        )}
      </Bloco>

      {erroAtual && (
        <p role="alert" className="text-feedback-error text-sm">
          {erroAtual.mensagem}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <p className="text-text-secondary text-sm">
          Ao enviar, a equipe da Chaves confere as mudanças antes de atualizar
          seu cadastro. Se estiver tudo certo, envie sem alterar nada para
          confirmar seus dados.
        </p>
        <div>
          <Button type="submit" className="h-11 md:h-9" loading={enviando}>
            Enviar
          </Button>
        </div>
      </div>
    </form>
  );
}
