"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { describeApiError } from "@/lib/api/errors";
import {
  usePessoa,
  PessoaNaoEncontradaError,
} from "@/lib/api/hooks/use-pessoa";
import {
  useDesativarPessoa,
  useReativarPessoa,
} from "@/lib/api/hooks/use-pessoa-ativa";
import { describePessoaAtivoError } from "@/lib/pessoa-errors";
import { formatPerfil, formatPessoaAtivo } from "@/lib/pessoa-labels";
import { formatDataHoraSalvador } from "@/lib/visita-labels";
import { PessoaFormulario } from "@/app/admin/pessoas/_components/PessoaFormulario";
import { PessoaAnotacoes } from "@/app/admin/pessoas/_components/PessoaAnotacoes";
import { LinkAtualizacao } from "@/app/admin/pessoas/_components/LinkAtualizacao";

export default function AdminPessoaPage() {
  const params = useParams<{ pessoaId: string }>();
  const pessoaId = Number(params.pessoaId);
  const { status, data: pessoa, error } = usePessoa(pessoaId);
  const desativar = useDesativarPessoa();
  const reativar = useReativarPessoa();
  const [salvoEm, setSalvoEm] = useState<string | null>(null);

  const voltar = (
    <Link
      href="/admin/pessoas"
      className="text-brand-primary w-fit text-sm font-medium hover:underline"
    >
      ← Voltar à lista de pessoas
    </Link>
  );

  if (
    !Number.isInteger(pessoaId) ||
    pessoaId < 1 ||
    (status === "error" && error instanceof PessoaNaoEncontradaError)
  ) {
    return (
      <div className="flex flex-col gap-3">
        {voltar}
        <p className="text-text-primary text-sm">Pessoa não encontrada.</p>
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
            "Não foi possível carregar esta pessoa agora. Tente novamente em instantes.",
          )}
        </p>
      </div>
    );
  }

  const alterarAtivo = pessoa.ativo ? desativar : reativar;
  const erroAtivo = desativar.isError
    ? desativar.error
    : reativar.isError
      ? reativar.error
      : null;

  return (
    <div className="flex flex-col gap-6">
      {voltar}

      <section className="border-border-default bg-background-default flex flex-col gap-3 rounded-xl border p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h2 className="text-text-primary min-w-0 text-lg font-semibold break-words">
            #{pessoa.id} · {pessoa.nome}
          </h2>
          <span className="bg-background-muted text-text-secondary rounded-full px-2.5 py-0.5 text-xs">
            {formatPessoaAtivo(pessoa.ativo)}
          </span>
        </div>
        <p className="text-text-secondary text-sm">
          {pessoa.perfis.map(formatPerfil).join(" · ")}
        </p>
        <p className="text-text-secondary text-xs">
          Cadastrada em {formatDataHoraSalvador(pessoa.criado_em)} · atualizada
          em {formatDataHoraSalvador(pessoa.atualizado_em)}
        </p>
        <div>
          <Button
            type="button"
            variant="outline"
            className="h-11 md:h-8"
            loading={alterarAtivo.isPending}
            onClick={() => {
              desativar.reset();
              reativar.reset();
              alterarAtivo.mutate(pessoa.id);
            }}
          >
            {pessoa.ativo ? "Desativar" : "Reativar"}
          </Button>
        </div>
        {erroAtivo && (
          <p role="alert" className="text-feedback-error text-sm">
            {describePessoaAtivoError(erroAtivo)}
          </p>
        )}
      </section>

      <LinkAtualizacao pessoaId={pessoa.id} />

      <section className="flex flex-col gap-3">
        <h3 className="text-text-primary text-base font-semibold">
          Ficha da pessoa
        </h3>
        {salvoEm === pessoa.atualizado_em && (
          <p role="status" className="text-feedback-success text-sm">
            Alterações salvas.
          </p>
        )}
        {/* Remontado a cada versão salva, para recomeçar dos novos valores. */}
        <PessoaFormulario
          key={pessoa.atualizado_em}
          pessoa={pessoa}
          onSalvo={(salva) => setSalvoEm(salva.atualizado_em)}
        />
      </section>

      <PessoaAnotacoes pessoaId={pessoa.id} anotacoes={pessoa.anotacoes} />
    </div>
  );
}
