"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { components } from "@/lib/api/generated/schema";
import { useAnotarPessoa } from "@/lib/api/hooks/use-anotar-pessoa";
import { useAuth } from "@/lib/auth/AuthContext";
import { describeAnotacaoError } from "@/lib/pessoa-errors";
import { formatDataHoraSalvador } from "@/lib/visita-labels";

type AnotacaoRead = components["schemas"]["AnotacaoRead"];

/** A API só manda o id do autor; não há rota para resolver o nome (design.md, Decisão 6). */
function autorDaAnotacao(autorId: number | null, usuarioId?: number): string {
  if (autorId === null) return "autor removido";
  if (autorId === usuarioId) return "você";
  return "outro membro da equipe";
}

export function PessoaAnotacoes({
  pessoaId,
  anotacoes,
}: {
  pessoaId: number;
  anotacoes: AnotacaoRead[];
}) {
  const { user } = useAuth();
  const [texto, setTexto] = useState("");
  const anotar = useAnotarPessoa(pessoaId);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const limpo = texto.trim();
    if (!limpo) return;
    anotar.mutate(limpo, { onSuccess: () => setTexto("") });
  }

  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-text-primary text-base font-semibold">Anotações</h3>

      <form onSubmit={onSubmit} className="flex flex-col gap-2">
        <Label htmlFor="pessoa-nova-anotacao">Nova anotação</Label>
        <Textarea
          id="pessoa-nova-anotacao"
          rows={3}
          maxLength={10000}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        {anotar.isError && (
          <p role="alert" className="text-feedback-error text-sm">
            {describeAnotacaoError(anotar.error)}
          </p>
        )}
        <div>
          <Button
            type="submit"
            variant="outline"
            className="h-11 md:h-8"
            loading={anotar.isPending}
            disabled={!texto.trim()}
          >
            Adicionar anotação
          </Button>
        </div>
      </form>

      {anotacoes.length === 0 ? (
        <p className="text-text-secondary text-sm">Ainda não há anotações.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {anotacoes.map((anotacao) => (
            <li
              key={anotacao.id}
              className="border-border-default bg-background-default flex flex-col gap-1 rounded-lg border p-3"
            >
              <p className="text-text-secondary text-xs">
                {formatDataHoraSalvador(anotacao.criado_em)} ·{" "}
                {autorDaAnotacao(anotacao.autor_id, user?.id)}
              </p>
              <p className="text-text-primary text-sm break-words whitespace-pre-line">
                {anotacao.texto}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
