"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { describeApiError } from "@/lib/api/errors";
import { usePropostasAtualizacao } from "@/lib/api/hooks/use-propostas-atualizacao";
import {
  STATUS_PROPOSTA_OPTIONS,
  formatStatusProposta,
  rotuloCampoProposta,
  type StatusPropostaFiltro,
} from "@/lib/proposta-labels";
import { formatDataHoraSalvador } from "@/lib/visita-labels";

const PROPOSTAS_POR_PAGINA = 20;

/** Propostas de atualização cadastral enviadas pelas próprias pessoas. */
export default function AdminAtualizacoesPage() {
  const [status, setStatus] = useState<StatusPropostaFiltro>("pendente");
  const [page, setPage] = useState(1);

  const {
    status: queryStatus,
    data,
    error,
    isPlaceholderData,
  } = usePropostasAtualizacao({
    status,
    limit: PROPOSTAS_POR_PAGINA,
    offset: (page - 1) * PROPOSTAS_POR_PAGINA,
  });

  const totalPages = data ? Math.ceil(data.total / PROPOSTAS_POR_PAGINA) : 0;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-text-primary text-lg font-semibold">
          Atualizações cadastrais
        </h2>
        <p className="text-text-secondary text-sm">
          Dados que as próprias pessoas enviaram pelo link de atualização.
          Nada muda no cadastro antes da aprovação.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="propostas-status">Status</Label>
          <Select
            value={status}
            onValueChange={(valor) => {
              setStatus(valor as StatusPropostaFiltro);
              setPage(1);
            }}
          >
            <SelectTrigger
              id="propostas-status"
              size="sm"
              className="w-36 data-[size=sm]:h-11 md:data-[size=sm]:h-7"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_PROPOSTA_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {data && (
          <p className="text-text-secondary ml-auto text-sm">
            {data.total} proposta{data.total === 1 ? "" : "s"}
          </p>
        )}
      </div>

      {queryStatus === "pending" && (
        <div role="status" className="flex flex-col gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="bg-background-muted h-20 animate-pulse rounded-lg"
            />
          ))}
        </div>
      )}

      {queryStatus === "error" && (
        <p className="text-feedback-error text-sm">
          {describeApiError(
            error,
            "Não foi possível carregar as propostas agora. Tente novamente em instantes.",
          )}
        </p>
      )}

      {data && data.items.length === 0 && (
        <p className="text-text-secondary text-sm">
          {status === "pendente"
            ? "Nenhuma proposta aguardando revisão."
            : "Nenhuma proposta encontrada."}
        </p>
      )}

      {data && data.items.length > 0 && (
        <>
          <ul
            className="flex flex-col gap-2 aria-busy:opacity-60"
            aria-busy={isPlaceholderData || undefined}
          >
            {data.items.map((proposta) => (
              <li key={proposta.id}>
                <Link
                  href={`/admin/atualizacoes/${proposta.id}`}
                  className="border-border-default bg-background-default hover:border-brand-primary flex flex-col gap-1 rounded-lg border p-3 transition-colors"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="text-text-primary min-w-0 font-medium break-words">
                      {proposta.pessoa_nome}
                    </span>
                    <span className="bg-background-muted text-text-secondary rounded-full px-2.5 py-0.5 text-xs">
                      {formatStatusProposta(proposta.status)}
                    </span>
                  </div>
                  <span className="text-text-secondary text-sm break-words">
                    {proposta.campos.length > 0
                      ? proposta.campos.map(rotuloCampoProposta).join(", ")
                      : "Sem campos alterados"}
                  </span>
                  <span className="text-text-secondary text-xs">
                    Enviada em {formatDataHoraSalvador(proposta.criado_em)}
                    {proposta.decidido_em &&
                      ` · decidida em ${formatDataHoraSalvador(proposta.decidido_em)}`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          {totalPages > 1 && (
            <nav
              aria-label="Paginação"
              className="flex flex-wrap items-center gap-2"
            >
              <Button
                type="button"
                variant="outline"
                className="h-11 md:h-8"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Anterior
              </Button>
              <span className="text-text-secondary text-sm">
                Página {page} de {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                className="h-11 md:h-8"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Próxima
              </Button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
