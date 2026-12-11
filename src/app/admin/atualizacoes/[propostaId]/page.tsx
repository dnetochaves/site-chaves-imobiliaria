"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { describeApiError } from "@/lib/api/errors";
import type { components } from "@/lib/api/generated/schema";
import {
  PropostaNaoEncontradaError,
  usePropostaAtualizacao,
} from "@/lib/api/hooks/use-proposta-atualizacao";
import { useDecidirProposta } from "@/lib/api/hooks/use-decidir-proposta";
import { useAuth } from "@/lib/auth/AuthContext";
import {
  VALOR_VAZIO,
  formatStatusProposta,
  formatValorProposta,
  rotuloCampoProposta,
} from "@/lib/proposta-labels";
import { describeDecidirPropostaError } from "@/lib/proposta-errors";
import { formatDataHoraSalvador } from "@/lib/visita-labels";

type PropostaDetail = components["schemas"]["PropostaDetail"];

const MOTIVO_MAX = 500;

export default function AdminPropostaPage() {
  const params = useParams<{ propostaId: string }>();
  const propostaId = Number(params.propostaId);
  const { status, data: proposta, error } = usePropostaAtualizacao(propostaId);

  const voltar = (
    <Link
      href="/admin/atualizacoes"
      className="text-brand-primary w-fit text-sm font-medium hover:underline"
    >
      ← Voltar às atualizações
    </Link>
  );

  if (
    !Number.isInteger(propostaId) ||
    propostaId < 1 ||
    (status === "error" && error instanceof PropostaNaoEncontradaError)
  ) {
    return (
      <div className="flex flex-col gap-3">
        {voltar}
        <p className="text-text-primary text-sm">Proposta não encontrada.</p>
      </div>
    );
  }

  if (status === "pending") {
    return (
      <div role="status" className="flex flex-col gap-3">
        <div className="bg-background-muted h-6 w-64 animate-pulse rounded" />
        <div className="bg-background-muted h-48 w-full animate-pulse rounded-lg" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex flex-col gap-3">
        {voltar}
        <p className="text-feedback-error text-sm">
          {describeApiError(
            error,
            "Não foi possível carregar esta proposta agora. Tente novamente em instantes.",
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {voltar}
      <Proposta key={proposta.id} proposta={proposta} />
    </div>
  );
}

function Proposta({ proposta }: { proposta: PropostaDetail }) {
  const { user } = useAuth();
  const decidir = useDecidirProposta(proposta.id, proposta.pessoa_id);
  const pendente = proposta.status === "pendente";
  const [marcados, setMarcados] = useState<Set<string>>(
    () => new Set(proposta.alteracoes.map((a) => a.campo)),
  );
  const [recusando, setRecusando] = useState(false);
  const [motivo, setMotivo] = useState("");

  function alternar(campo: string, marcado: boolean) {
    setMarcados((atual) => {
      const novo = new Set(atual);
      if (marcado) novo.add(campo);
      else novo.delete(campo);
      return novo;
    });
  }

  function aprovar() {
    decidir.reset();
    decidir.mutate({
      acao: "aprovar",
      campos: proposta.alteracoes
        .map((a) => a.campo)
        .filter((campo) => marcados.has(campo)),
    });
  }

  function recusar() {
    decidir.reset();
    decidir.mutate({ acao: "recusar", motivo: motivo.trim() || null });
  }

  const decididoPor =
    proposta.decidido_por_id === null
      ? null
      : proposta.decidido_por_id === user?.id
        ? "você"
        : "outro membro da equipe";

  return (
    <>
      <section className="border-border-default bg-background-default flex flex-col gap-2 rounded-xl border p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h2 className="text-text-primary min-w-0 text-lg font-semibold break-words">
            Proposta de{" "}
            <Link
              href={`/admin/pessoas/${proposta.pessoa_id}`}
              className="text-brand-primary hover:underline"
            >
              {proposta.pessoa_nome}
            </Link>
          </h2>
          <span className="bg-background-muted text-text-secondary rounded-full px-2.5 py-0.5 text-xs">
            {formatStatusProposta(proposta.status)}
          </span>
        </div>
        <p className="text-text-secondary text-xs">
          Enviada em {formatDataHoraSalvador(proposta.criado_em)}
          {proposta.decidido_em &&
            ` · decidida em ${formatDataHoraSalvador(proposta.decidido_em)}`}
          {decididoPor && ` por ${decididoPor}`}
        </p>
      </section>

      {decidir.isSuccess && (
        <p role="status" className="text-feedback-success text-sm">
          {proposta.status === "aprovada"
            ? "Proposta aprovada. O cadastro foi atualizado."
            : "Proposta recusada. O cadastro não mudou."}
        </p>
      )}

      {decidir.isError && (
        <p role="alert" className="text-feedback-error text-sm">
          {describeDecidirPropostaError(decidir.error)}
        </p>
      )}

      {pendente ? (
        <section className="flex flex-col gap-3">
          <h3 className="text-text-primary text-base font-semibold">
            Alterações propostas
          </h3>
          <p className="text-text-secondary text-sm">
            Marque os campos que devem entrar no cadastro. O valor atual é o
            de agora, já com edições feitas pela equipe depois do envio.
          </p>
          <ul className="flex flex-col gap-2">
            {proposta.alteracoes.map((alteracao) => (
              <AlteracaoLinha
                key={alteracao.campo}
                alteracao={alteracao}
                marcado={marcados.has(alteracao.campo)}
                onMarcar={(marcado) => alternar(alteracao.campo, marcado)}
              />
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              className="h-11 md:h-8"
              disabled={marcados.size === 0 || recusando}
              loading={decidir.isPending && !recusando}
              onClick={aprovar}
            >
              Aprovar selecionados
            </Button>
            {!recusando && (
              <Button
                type="button"
                variant="outline"
                className="h-11 md:h-8"
                disabled={decidir.isPending}
                onClick={() => {
                  decidir.reset();
                  setRecusando(true);
                }}
              >
                Recusar
              </Button>
            )}
          </div>
          {marcados.size === 0 && !recusando && (
            <p className="text-text-secondary text-sm">
              Marque pelo menos um campo para aprovar, ou recuse a proposta.
            </p>
          )}

          {recusando && (
            <div className="border-border-default flex flex-col gap-2 rounded-lg border p-3">
              <label
                htmlFor="proposta-motivo"
                className="text-text-primary text-sm font-medium"
              >
                Motivo da recusa (opcional)
              </label>
              <Textarea
                id="proposta-motivo"
                value={motivo}
                maxLength={MOTIVO_MAX}
                rows={3}
                onChange={(e) => setMotivo(e.target.value)}
              />
              <p className="text-text-secondary text-xs">
                {motivo.length}/{MOTIVO_MAX} · O motivo fica registrado nas
                anotações da pessoa.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="destructive"
                  className="h-11 md:h-8"
                  loading={decidir.isPending}
                  onClick={recusar}
                >
                  Confirmar recusa
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 md:h-8"
                  disabled={decidir.isPending}
                  onClick={() => setRecusando(false)}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="flex flex-col gap-2 text-sm">
          <h3 className="text-text-primary text-base font-semibold">
            Resultado
          </h3>
          <p className="text-text-primary">
            Campos enviados:{" "}
            {proposta.campos.map(rotuloCampoProposta).join(", ") || "nenhum"}
          </p>
          {proposta.status === "aprovada" && (
            <p className="text-text-primary">
              Campos aplicados:{" "}
              {(proposta.campos_aplicados ?? [])
                .map(rotuloCampoProposta)
                .join(", ") || "nenhum"}
            </p>
          )}
          {proposta.status === "recusada" && (
            <p className="text-text-primary break-words">
              Motivo: {proposta.motivo || "não informado"}
            </p>
          )}
          <p className="text-text-secondary text-xs">
            Depois da decisão, os valores propostos não ficam mais guardados.
          </p>
        </section>
      )}
    </>
  );
}

function AlteracaoLinha({
  alteracao,
  marcado,
  onMarcar,
}: {
  alteracao: components["schemas"]["PropostaAlteracao"];
  marcado: boolean;
  onMarcar: (marcado: boolean) => void;
}) {
  const id = `campo-${alteracao.campo}`;
  return (
    <li className="border-border-default bg-background-default flex flex-col gap-2 rounded-lg border p-3">
      <label
        htmlFor={id}
        className="text-text-primary flex h-11 items-center gap-2 text-sm font-medium md:h-8"
      >
        <Checkbox
          id={id}
          checked={marcado}
          onCheckedChange={(valor) => onMarcar(valor === true)}
        />
        {rotuloCampoProposta(alteracao.campo)}
      </label>
      <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
        <Valor
          titulo="Atual"
          linhas={formatValorProposta(alteracao.campo, alteracao.atual, "atual")}
        />
        <Valor
          titulo="Proposto"
          destaque
          linhas={formatValorProposta(
            alteracao.campo,
            alteracao.proposto,
            "proposto",
          )}
        />
      </dl>
    </li>
  );
}

function Valor({
  titulo,
  linhas,
  destaque = false,
}: {
  titulo: string;
  linhas: string[];
  destaque?: boolean;
}) {
  return (
    <div
      className={`flex min-w-0 flex-col gap-0.5 rounded-md p-2 ${
        destaque ? "bg-brand-primary-subtle" : "bg-background-muted"
      }`}
    >
      <dt className="text-text-secondary text-xs">{titulo}</dt>
      {linhas.map((linha, i) => (
        <dd
          key={i}
          className={`break-words ${
            linha === VALOR_VAZIO ? "text-text-secondary italic" : "text-text-primary"
          }`}
        >
          {linha}
        </dd>
      ))}
    </div>
  );
}
