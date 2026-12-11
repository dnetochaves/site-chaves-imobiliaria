"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { describeApiError } from "@/lib/api/errors";
import type { components } from "@/lib/api/generated/schema";
import { useLinkAtualizacao } from "@/lib/api/hooks/use-link-atualizacao";
import { useGerarLinkAtualizacao } from "@/lib/api/hooks/use-gerar-link-atualizacao";
import { useRevogarLinkAtualizacao } from "@/lib/api/hooks/use-revogar-link-atualizacao";
import { usePropostasAtualizacao } from "@/lib/api/hooks/use-propostas-atualizacao";
import { formatEstadoLink } from "@/lib/proposta-labels";
import {
  describeGerarLinkError,
  describeRevogarLinkError,
} from "@/lib/proposta-errors";
import { formatDataHoraSalvador } from "@/lib/visita-labels";

type LinkGerado = components["schemas"]["LinkGerado"];

const BOTAO = "h-11 md:h-8";

/**
 * Quadro "Atualização cadastral" do detalhe da pessoa: situação do link,
 * gerar/compartilhar e revogar. A resposta de "gerar" (com a URL) fica só no
 * estado deste componente, porque não pode ser exibida de novo depois de
 * recarregar a página (design.md, decisão 6).
 */
export function LinkAtualizacao({ pessoaId }: { pessoaId: number }) {
  const link = useLinkAtualizacao(pessoaId);
  const gerar = useGerarLinkAtualizacao(pessoaId);
  const revogar = useRevogarLinkAtualizacao(pessoaId);
  const [gerado, setGerado] = useState<LinkGerado | null>(null);
  const [copia, setCopia] = useState<"ok" | "falhou" | null>(null);

  const estado = link.data ?? null;
  const ativo = estado?.estado === "ativo";
  const propostaPendente = usePropostasAtualizacao({
    status: "pendente",
    pessoa_id: pessoaId,
    limit: 1,
  });
  const propostaId =
    estado?.proposta_pendente && propostaPendente.data?.items[0]?.id;

  function gerarLink() {
    if (
      ativo &&
      !window.confirm(
        "Gerar um novo link? O link anterior deixa de valer na hora.",
      )
    ) {
      return;
    }
    revogar.reset();
    setCopia(null);
    setGerado(null);
    gerar.mutate(undefined, { onSuccess: setGerado });
  }

  function revogarLink() {
    if (
      !window.confirm(
        "Revogar o link? A pessoa não vai mais conseguir abri-lo.",
      )
    ) {
      return;
    }
    gerar.reset();
    setGerado(null);
    revogar.mutate();
  }

  async function copiar(mensagem: string) {
    try {
      await navigator.clipboard.writeText(mensagem);
      setCopia("ok");
    } catch {
      // Sem acesso à área de transferência: a mensagem fica visível abaixo
      // para cópia manual.
      setCopia("falhou");
    }
  }

  return (
    <section className="border-border-default bg-background-default flex flex-col gap-3 rounded-xl border p-4">
      <h3 className="text-text-primary text-base font-semibold">
        Atualização cadastral
      </h3>
      <p className="text-text-secondary text-sm">
        Envie à pessoa um link para ela mesma conferir e atualizar os dados,
        sem criar conta. Nada muda no cadastro antes de a equipe aprovar.
      </p>

      {link.status === "pending" && (
        <div
          role="status"
          className="bg-background-muted h-10 w-full animate-pulse rounded"
        />
      )}

      {link.status === "error" && (
        <p className="text-feedback-error text-sm">
          {describeApiError(
            link.error,
            "Não foi possível carregar a situação do link agora.",
          )}
        </p>
      )}

      {estado && (
        <div className="flex flex-col gap-1 text-sm">
          <p className="text-text-primary flex flex-wrap items-center gap-2">
            Link atual:
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs ${
                ativo
                  ? "bg-feedback-success-subtle text-feedback-success"
                  : "bg-background-muted text-text-secondary"
              }`}
            >
              {formatEstadoLink(estado.estado)}
            </span>
          </p>
          <p className="text-text-secondary text-xs">
            Gerado em {formatDataHoraSalvador(estado.criado_em)} ·{" "}
            {ativo ? "vale até" : "validade era"}{" "}
            {formatDataHoraSalvador(estado.expira_em)}
            {estado.tentativas_falhas > 0 &&
              ` · ${estado.tentativas_falhas} ${
                estado.tentativas_falhas === 1
                  ? "tentativa errada"
                  : "tentativas erradas"
              } de confirmação`}
          </p>
          {estado.proposta_pendente && (
            <p className="text-feedback-warning text-sm font-medium">
              Proposta aguardando revisão.{" "}
              {propostaId ? (
                <Link
                  href={`/admin/atualizacoes/${propostaId}`}
                  className="text-brand-primary hover:underline"
                >
                  Revisar agora
                </Link>
              ) : (
                <Link
                  href="/admin/atualizacoes"
                  className="text-brand-primary hover:underline"
                >
                  Ver atualizações
                </Link>
              )}
            </p>
          )}
        </div>
      )}

      {link.status === "success" && (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            className={BOTAO}
            loading={gerar.isPending}
            onClick={gerarLink}
          >
            {estado ? "Gerar novo link" : "Gerar link"}
          </Button>
          {ativo && (
            <Button
              type="button"
              variant="outline"
              className={BOTAO}
              loading={revogar.isPending}
              onClick={revogarLink}
            >
              Revogar link
            </Button>
          )}
        </div>
      )}

      {gerar.isError && (
        <p role="alert" className="text-feedback-error text-sm">
          {describeGerarLinkError(gerar.error)}
        </p>
      )}
      {revogar.isError && (
        <p role="alert" className="text-feedback-error text-sm">
          {describeRevogarLinkError(revogar.error)}
        </p>
      )}
      {revogar.isSuccess && (
        <p role="status" className="text-text-secondary text-sm">
          Link revogado.
        </p>
      )}

      {gerado && (
        <div className="border-border-default flex flex-col gap-3 rounded-lg border border-dashed p-3">
          <p className="text-text-primary text-sm font-medium">
            Link gerado. Vale até {formatDataHoraSalvador(gerado.expira_em)}.
          </p>
          <p className="text-text-secondary text-xs">
            Envie agora: por segurança, o link só aparece desta vez. Para
            reenviar depois, gere um novo link.
          </p>
          <div className="flex flex-wrap gap-2">
            {gerado.whatsapp_url && (
              <Button
                type="button"
                variant="outline"
                className={BOTAO}
                onClick={() =>
                  window.open(gerado.whatsapp_url ?? "", "_blank", "noopener")
                }
              >
                WhatsApp
              </Button>
            )}
            {gerado.mailto_url && (
              <Button
                type="button"
                variant="outline"
                className={BOTAO}
                onClick={() => {
                  window.location.href = gerado.mailto_url ?? "";
                }}
              >
                E-mail
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              className={BOTAO}
              onClick={() => copiar(gerado.mensagem)}
            >
              Copiar mensagem
            </Button>
          </div>
          {copia === "ok" && (
            <p role="status" className="text-feedback-success text-sm">
              Mensagem copiada.
            </p>
          )}
          {copia === "falhou" && (
            <p role="status" className="text-feedback-warning text-sm">
              Não foi possível copiar automaticamente. Selecione a mensagem
              abaixo e copie.
            </p>
          )}
          <label
            htmlFor="link-atualizacao-mensagem"
            className="text-text-secondary text-xs"
          >
            Mensagem
          </label>
          <Textarea
            id="link-atualizacao-mensagem"
            readOnly
            value={gerado.mensagem}
            rows={4}
            onFocus={(e) => e.currentTarget.select()}
          />
        </div>
      )}
    </section>
  );
}
