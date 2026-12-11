"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { components } from "@/lib/api/generated/schema";
import { useCorretores } from "@/lib/api/hooks/use-corretores";
import {
  useCriarPessoa,
  type PessoaCreate,
} from "@/lib/api/hooks/use-criar-pessoa";
import {
  useAtualizarPessoa,
  type PessoaUpdate,
} from "@/lib/api/hooks/use-atualizar-pessoa";
import { CORRETOR_UF_OPTIONS } from "@/lib/corretor-labels";
import { describePessoaError, type PessoaErro } from "@/lib/pessoa-errors";
import { diaChaveSalvador } from "@/lib/visita-labels";
import {
  ESCOLARIDADE_OPTIONS,
  ESTADO_CIVIL_OPTIONS,
  PERFIL_PESSOA_OPTIONS,
  campoParaRenda,
  formatCelular,
  formatCep,
  formatCpf,
  rendaParaCampo,
  somenteDigitos,
  type Escolaridade,
  type EstadoCivil,
  type PerfilPessoa,
} from "@/lib/pessoa-labels";

type PessoaDetail = components["schemas"]["PessoaDetail"];
type ConjugeIn = components["schemas"]["ConjugeIn"];

const NAO_INFORMADO = "nao-informado";

/** Campos simples da ficha, todos como texto no estado do formulário. */
const CAMPOS = [
  "nome",
  "referencia",
  "codigo_externo",
  "corretor_id",
  "origem_captacao",
  "cliente_desde",
  "cpf",
  "rg",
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
  "estado_civil",
  "escolaridade",
  "renda",
  "nacionalidade",
  "naturalidade",
] as const;
type Campo = (typeof CAMPOS)[number];
type Valores = Record<Campo, string>;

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

/** Campos guardados só com dígitos pela API: comparados sem a máscara. */
const SO_DIGITOS = new Set<string>(["cpf", "celular", "cep"]);

function valoresIniciais(pessoa: PessoaDetail | null): Valores {
  const texto = (valor: string | null | undefined) => valor ?? "";
  return {
    nome: texto(pessoa?.nome),
    referencia: texto(pessoa?.referencia),
    codigo_externo: texto(pessoa?.codigo_externo),
    corretor_id: pessoa?.corretor ? String(pessoa.corretor.id) : "",
    origem_captacao: texto(pessoa?.origem_captacao),
    cliente_desde: texto(pessoa?.cliente_desde),
    cpf: formatCpf(pessoa?.cpf),
    rg: texto(pessoa?.rg),
    email: texto(pessoa?.email),
    celular: formatCelular(pessoa?.celular),
    cep: formatCep(pessoa?.cep),
    logradouro: texto(pessoa?.logradouro),
    numero: texto(pessoa?.numero),
    complemento: texto(pessoa?.complemento),
    bairro: texto(pessoa?.bairro),
    cidade: texto(pessoa?.cidade),
    estado: texto(pessoa?.estado),
    data_nascimento: texto(pessoa?.data_nascimento),
    profissao: texto(pessoa?.profissao),
    estado_civil: texto(pessoa?.estado_civil),
    escolaridade: texto(pessoa?.escolaridade),
    renda: rendaParaCampo(pessoa?.renda),
    nacionalidade: texto(pessoa?.nacionalidade),
    naturalidade: texto(pessoa?.naturalidade),
  };
}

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

function conjugeInicial(pessoa: PessoaDetail | null): ValoresConjuge | null {
  const c = pessoa?.conjuge;
  if (!c) return null;
  return {
    nome: c.nome,
    data_nascimento: c.data_nascimento ?? "",
    cpf: formatCpf(c.cpf),
    profissao: c.profissao ?? "",
    escolaridade: c.escolaridade ?? "",
    renda: rendaParaCampo(c.renda),
    celular: formatCelular(c.celular),
    email: c.email ?? "",
  };
}

/** Forma usada para comparar "mudou?": sem espaços nas pontas e, quando cabe, só dígitos. */
function chaveComparacao(campo: string, valor: string): string {
  const limpo = valor.trim();
  if (SO_DIGITOS.has(campo)) return somenteDigitos(limpo);
  if (campo === "estado") return limpo.toUpperCase();
  if (campo === "renda") return campoParaRenda(limpo) ?? limpo;
  return limpo;
}

/** Valor de um campo simples para a API; `null` = vazio. A renda já foi validada. */
function valorApi(campo: Campo, valor: string): unknown {
  const limpo = valor.trim();
  if (!limpo) return null;
  switch (campo) {
    case "corretor_id":
      return Number(limpo);
    case "estado":
      return limpo.toUpperCase();
    case "renda":
      return campoParaRenda(limpo);
    default:
      return limpo;
  }
}

function conjugeApi(conjuge: ValoresConjuge): ConjugeIn {
  const corpo: Record<string, unknown> = { nome: conjuge.nome.trim() };
  for (const campo of CAMPOS_CONJUGE) {
    if (campo === "nome") continue;
    const limpo = conjuge[campo].trim();
    if (!limpo) continue;
    corpo[campo] = campo === "renda" ? campoParaRenda(limpo) : limpo;
  }
  return corpo as ConjugeIn;
}

function conjugeMudou(
  inicial: ValoresConjuge | null,
  atual: ValoresConjuge | null,
): boolean {
  if (!inicial || !atual) return inicial !== atual;
  return CAMPOS_CONJUGE.some(
    (campo) =>
      chaveComparacao(campo, inicial[campo]) !==
      chaveComparacao(campo, atual[campo]),
  );
}

function mesmosPerfis(a: PerfilPessoa[], b: PerfilPessoa[]): boolean {
  return a.length === b.length && a.every((perfil) => b.includes(perfil));
}

/**
 * Formulário da ficha de pessoa: cadastro (`pessoa: null`) ou edição. Na
 * edição, envia só os campos alterados, e o que foi apagado vai como `null`
 * (design.md, Decisão 2). Quem usa deve remontá-lo (via `key`) quando a
 * pessoa salva mudar, para recomeçar dos novos valores.
 */
export function PessoaFormulario({
  pessoa,
  onSalvo,
}: {
  pessoa: PessoaDetail | null;
  onSalvo: (pessoa: PessoaDetail) => void;
}) {
  const [inicial] = useState(() => valoresIniciais(pessoa));
  const [inicialConjuge] = useState(() => conjugeInicial(pessoa));
  const inicialPerfis = pessoa?.perfis ?? [];

  const [valores, setValores] = useState<Valores>(inicial);
  const [perfis, setPerfis] = useState<PerfilPessoa[]>(inicialPerfis);
  const [conjuge, setConjuge] = useState<ValoresConjuge | null>(
    inicialConjuge,
  );
  const [erroLocal, setErroLocal] = useState<PessoaErro | null>(null);

  const criar = useCriarPessoa();
  const atualizar = useAtualizarPessoa(pessoa?.id ?? 0);
  const mutacao = pessoa ? atualizar : criar;
  const erroApi = mutacao.isError ? describePessoaError(mutacao.error) : null;
  const erro = erroLocal ?? erroApi;

  const { data: corretoresAtivos } = useCorretores({ ativo: true });
  const opcoesCorretor = [...(corretoresAtivos ?? [])].map((c) => ({
    id: c.id,
    nome: c.nome,
  }));
  if (
    pessoa?.corretor &&
    !opcoesCorretor.some((c) => c.id === pessoa.corretor?.id)
  ) {
    opcoesCorretor.push({
      id: pessoa.corretor.id,
      nome: `${pessoa.corretor.nome} (inativo)`,
    });
  }

  const camposAlterados = CAMPOS.filter(
    (campo) =>
      chaveComparacao(campo, inicial[campo]) !==
      chaveComparacao(campo, valores[campo]),
  );
  const perfisAlterados = !mesmosPerfis(inicialPerfis, perfis);
  const conjugeAlterado = conjugeMudou(inicialConjuge, conjuge);
  const temAlteracoes =
    camposAlterados.length > 0 || perfisAlterados || conjugeAlterado;

  function alterar(campo: Campo, valor: string) {
    setValores((atual) => ({ ...atual, [campo]: valor }));
    setErroLocal(null);
  }

  function alterarConjuge(campo: CampoConjuge, valor: string) {
    setConjuge((atual) => (atual ? { ...atual, [campo]: valor } : atual));
    setErroLocal(null);
  }

  function alternarPerfil(perfil: PerfilPessoa, marcado: boolean) {
    setPerfis((atual) =>
      marcado
        ? PERFIL_PESSOA_OPTIONS.map((o) => o.value).filter(
            (p) => p === perfil || atual.includes(p),
          )
        : atual.filter((p) => p !== perfil),
    );
    setErroLocal(null);
  }

  function validar(): PessoaErro | null {
    if (!valores.nome.trim()) {
      return { mensagem: "Informe o nome.", campo: "nome" };
    }
    if (perfis.length === 0) {
      return { mensagem: "Marque pelo menos um perfil.", campo: "perfis" };
    }
    if (campoParaRenda(valores.renda) === undefined) {
      return {
        mensagem: "Renda: informe um valor como 3500 ou 3.500,50.",
        campo: "renda",
      };
    }
    if (conjuge) {
      if (!conjuge.nome.trim()) {
        return {
          mensagem: "Informe o nome do cônjuge ou remova o cônjuge.",
          campo: "conjuge.nome",
        };
      }
      if (campoParaRenda(conjuge.renda) === undefined) {
        return {
          mensagem: "Renda do cônjuge: informe um valor como 3500 ou 3.500,50.",
          campo: "conjuge.renda",
        };
      }
    }
    return null;
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const problema = validar();
    if (problema) {
      setErroLocal(problema);
      return;
    }
    setErroLocal(null);

    if (!pessoa) {
      const corpo: Record<string, unknown> = { perfis };
      for (const campo of CAMPOS) {
        const valor = valorApi(campo, valores[campo]);
        if (valor !== null) corpo[campo] = valor;
      }
      if (conjuge) corpo.conjuge = conjugeApi(conjuge);
      criar.mutate(corpo as PessoaCreate, { onSuccess: onSalvo });
      return;
    }

    const corpo: Record<string, unknown> = {};
    for (const campo of camposAlterados) {
      corpo[campo] = valorApi(campo, valores[campo]);
    }
    if (perfisAlterados) corpo.perfis = perfis;
    if (conjugeAlterado) corpo.conjuge = conjuge ? conjugeApi(conjuge) : null;
    atualizar.mutate(corpo as PessoaUpdate, { onSuccess: onSalvo });
  }

  /** Mensagem do erro atual quando ele é deste campo (exibida também abaixo dele). */
  const erroNo = (campo: string) =>
    erro?.campo === campo ? erro.mensagem : undefined;

  function texto(
    campo: Campo,
    label: string,
    props: CampoTextoExtras = {},
  ) {
    return (
      <CampoTexto
        id={`pessoa-${campo}`}
        label={label}
        value={valores[campo]}
        invalido={erroNo(campo)}
        onChange={(valor) => alterar(campo, valor)}
        {...props}
      />
    );
  }

  function textoConjuge(
    campo: CampoConjuge,
    label: string,
    props: CampoTextoExtras = {},
  ) {
    return (
      <CampoTexto
        id={`pessoa-conjuge-${campo}`}
        label={label}
        value={conjuge?.[campo] ?? ""}
        invalido={erroNo(`conjuge.${campo}`)}
        onChange={(valor) => alterarConjuge(campo, valor)}
        {...props}
      />
    );
  }

  // "Hoje" no fuso da imobiliária: limite das datas de nascimento.
  const hoje = diaChaveSalvador(new Date().toISOString());

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <Bloco titulo="Identificação">
        {texto("nome", "Nome completo *", {
          maxLength: 255,
          autoComplete: "off",
          className: "sm:col-span-2",
        })}

        <fieldset className="flex flex-col gap-1.5 sm:col-span-2">
          <legend className="text-sm font-medium">Perfis *</legend>
          <div className="flex flex-wrap gap-x-4">
            {PERFIL_PESSOA_OPTIONS.map((option) => (
              <label
                key={option.value}
                className="flex h-11 items-center gap-2 text-sm md:h-8"
              >
                <Checkbox
                  checked={perfis.includes(option.value)}
                  aria-invalid={erroNo("perfis") ? true : undefined}
                  onCheckedChange={(marcado) =>
                    alternarPerfil(option.value, marcado === true)
                  }
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>

        {texto("referencia", "Referência", { maxLength: 60 })}
        {texto("codigo_externo", "Código externo (ImobiBrasil)", {
          maxLength: 40,
        })}

        <CampoSelect
          id="pessoa-corretor_id"
          label="Corretor responsável"
          value={valores.corretor_id}
          vazio="Nenhum"
          invalido={erroNo("corretor_id")}
          opcoes={opcoesCorretor.map((c) => ({
            value: String(c.id),
            label: c.nome,
          }))}
          onChange={(valor) => alterar("corretor_id", valor)}
        />
        {texto("origem_captacao", "Origem da captação", { maxLength: 60 })}
        {texto("cliente_desde", "Cliente desde", { type: "date" })}
      </Bloco>

      <Bloco titulo="Documentos e contato">
        {texto("cpf", "CPF", {
          inputMode: "numeric",
          maxLength: 14,
          placeholder: "000.000.000-00",
          autoComplete: "off",
        })}
        {texto("rg", "RG", { maxLength: 30, autoComplete: "off" })}
        {texto("email", "E-mail", {
          type: "email",
          maxLength: 320,
          autoComplete: "off",
        })}
        {texto("celular", "Celular", {
          type: "tel",
          inputMode: "tel",
          maxLength: 25,
          placeholder: "(71) 99999-9999",
          autoComplete: "off",
        })}
      </Bloco>

      <Bloco titulo="Endereço">
        {texto("cep", "CEP", {
          inputMode: "numeric",
          maxLength: 9,
          placeholder: "00000-000",
          autoComplete: "off",
        })}
        {texto("logradouro", "Logradouro", { maxLength: 255 })}
        {texto("numero", "Número", { maxLength: 20 })}
        {texto("complemento", "Complemento", { maxLength: 120 })}
        {texto("bairro", "Bairro", { maxLength: 120 })}
        {texto("cidade", "Cidade", { maxLength: 120 })}
        <CampoSelect
          id="pessoa-estado"
          label="UF"
          value={valores.estado}
          vazio="—"
          invalido={erroNo("estado")}
          opcoes={CORRETOR_UF_OPTIONS}
          onChange={(valor) => alterar("estado", valor)}
        />
      </Bloco>

      <Bloco titulo="Dados pessoais">
        {texto("data_nascimento", "Data de nascimento", {
          type: "date",
          max: hoje,
        })}
        {texto("profissao", "Profissão", { maxLength: 120 })}
        <CampoSelect
          id="pessoa-estado_civil"
          label="Estado civil"
          value={valores.estado_civil}
          vazio="Não informado"
          invalido={erroNo("estado_civil")}
          opcoes={ESTADO_CIVIL_OPTIONS}
          onChange={(valor) => alterar("estado_civil", valor as EstadoCivil)}
        />
        <CampoSelect
          id="pessoa-escolaridade"
          label="Escolaridade"
          value={valores.escolaridade}
          vazio="Não informada"
          invalido={erroNo("escolaridade")}
          opcoes={ESCOLARIDADE_OPTIONS}
          onChange={(valor) => alterar("escolaridade", valor as Escolaridade)}
        />
        {texto("renda", "Renda mensal (R$)", {
          inputMode: "decimal",
          placeholder: "3.500,00",
        })}
        {texto("nacionalidade", "Nacionalidade", { maxLength: 60 })}
        {texto("naturalidade", "Naturalidade", { maxLength: 120 })}
      </Bloco>

      <Bloco titulo="Cônjuge">
        {conjuge ? (
          <>
            {textoConjuge("nome", "Nome do cônjuge *", {
              maxLength: 255,
              autoComplete: "off",
              className: "sm:col-span-2",
            })}
            {textoConjuge("data_nascimento", "Data de nascimento", {
              type: "date",
              max: hoje,
            })}
            {textoConjuge("cpf", "CPF", {
              inputMode: "numeric",
              maxLength: 14,
              placeholder: "000.000.000-00",
              autoComplete: "off",
            })}
            {textoConjuge("profissao", "Profissão", { maxLength: 120 })}
            <CampoSelect
              id="pessoa-conjuge-escolaridade"
              label="Escolaridade"
              value={conjuge.escolaridade}
              vazio="Não informada"
              invalido={erroNo("conjuge.escolaridade")}
              opcoes={ESCOLARIDADE_OPTIONS}
              onChange={(valor) => alterarConjuge("escolaridade", valor)}
            />
            {textoConjuge("renda", "Renda mensal (R$)", {
              inputMode: "decimal",
              placeholder: "3.500,00",
            })}
            {textoConjuge("celular", "Celular", {
              type: "tel",
              inputMode: "tel",
              maxLength: 25,
              autoComplete: "off",
            })}
            {textoConjuge("email", "E-mail", {
              type: "email",
              maxLength: 320,
              autoComplete: "off",
            })}
            <div className="sm:col-span-2">
              <Button
                type="button"
                variant="outline"
                className="h-11 md:h-8"
                onClick={() => setConjuge(null)}
              >
                Remover cônjuge
              </Button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-start gap-2 sm:col-span-2">
            <p className="text-text-secondary text-sm">
              {inicialConjuge
                ? "O cônjuge será removido ao salvar."
                : "Nenhum cônjuge informado."}
            </p>
            <Button
              type="button"
              variant="outline"
              className="h-11 md:h-8"
              onClick={() => setConjuge(inicialConjuge ?? CONJUGE_VAZIO)}
            >
              {inicialConjuge ? "Desfazer remoção" : "Incluir cônjuge"}
            </Button>
          </div>
        )}
      </Bloco>

      {erro && (
        <div role="alert" className="text-feedback-error text-sm">
          <p>{erro.mensagem}</p>
          {erro.pessoaExistenteId && (
            <Link
              href={`/admin/pessoas/${erro.pessoaExistenteId}`}
              className="text-brand-primary font-medium hover:underline"
            >
              Ver cadastro
            </Link>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="submit"
          className="h-11 md:h-8"
          loading={mutacao.isPending}
          disabled={pessoa !== null && !temAlteracoes}
        >
          {pessoa ? "Salvar alterações" : "Cadastrar pessoa"}
        </Button>
        {pessoa && !temAlteracoes && (
          <p className="text-text-secondary text-sm">Nenhuma alteração.</p>
        )}
      </div>
    </form>
  );
}

type CampoTextoExtras = Omit<
  React.ComponentProps<typeof Input>,
  "id" | "value" | "onChange"
>;

function Bloco({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <fieldset className="border-border-default flex min-w-0 flex-col gap-3 rounded-xl border p-4">
      <legend className="text-text-primary px-1 text-base font-semibold">
        {titulo}
      </legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function CampoTexto({
  id,
  label,
  value,
  invalido,
  onChange,
  className,
  ...props
}: {
  id: string;
  label: string;
  value: string;
  /** Mensagem de erro do campo, se houver. */
  invalido?: string;
  onChange: (valor: string) => void;
} & CampoTextoExtras) {
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className ?? ""}`}>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={value}
        aria-invalid={invalido ? true : undefined}
        aria-describedby={invalido ? `${id}-erro` : undefined}
        onChange={(e) => onChange(e.target.value)}
        {...props}
      />
      {invalido && (
        <p id={`${id}-erro`} className="text-feedback-error text-xs">
          {invalido}
        </p>
      )}
    </div>
  );
}

function CampoSelect({
  id,
  label,
  value,
  vazio,
  opcoes,
  invalido,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  vazio: string;
  opcoes: { value: string; label: string }[];
  /** Mensagem de erro do campo, se houver. */
  invalido?: string;
  onChange: (valor: string) => void;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select
        value={value || NAO_INFORMADO}
        onValueChange={(valor) => onChange(valor === NAO_INFORMADO ? "" : valor)}
      >
        <SelectTrigger
          id={id}
          className="w-full"
          aria-invalid={invalido ? true : undefined}
          aria-describedby={invalido ? `${id}-erro` : undefined}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NAO_INFORMADO}>{vazio}</SelectItem>
          {opcoes.map((opcao) => (
            <SelectItem key={opcao.value} value={opcao.value}>
              {opcao.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {invalido && (
        <p id={`${id}-erro`} className="text-feedback-error text-xs">
          {invalido}
        </p>
      )}
    </div>
  );
}
