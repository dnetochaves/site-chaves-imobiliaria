import { useMutation } from "@tanstack/react-query";
import { publicApiClient } from "@/lib/api/public-client";
import { toApiError } from "@/lib/api/errors";
import type { components } from "@/lib/api/generated/schema";

/**
 * Hooks da página pública `/atualizar-cadastro/[token]`. Usam só o
 * `publicApiClient` (sem o token de login do site). O token do link vai
 * sempre no corpo, nunca na URL; a `sessao` vai no header de cada chamada e
 * fica só na memória da página. Nada tem retry automático: um 429 precisa
 * esperar a pessoa agir de novo.
 */

export type SelfUpdateDados = components["schemas"]["SelfUpdateDados"];
export type SelfUpdateIn = components["schemas"]["SelfUpdateIn"];
export type VerificarIn = components["schemas"]["VerificarIn"];

function bearer(sessao: string) {
  return { Authorization: `Bearer ${sessao}` };
}

/** POST /atualizacao-cadastral/link: o link vale? Quais métodos de confirmação? */
export function useConsultarLink() {
  return useMutation({
    mutationFn: async (token: string) => {
      const { data, error, response } = await publicApiClient.POST(
        "/atualizacao-cadastral/link",
        { body: { token } },
      );
      if (error) throw toApiError(error, response);
      return data;
    },
    retry: false,
  });
}

/** POST /atualizacao-cadastral/verificar: troca a confirmação por uma sessão. */
export function useVerificarIdentidade() {
  return useMutation({
    mutationFn: async (body: VerificarIn) => {
      const { data, error, response } = await publicApiClient.POST(
        "/atualizacao-cadastral/verificar",
        { body },
      );
      if (error) throw toApiError(error, response);
      return data;
    },
    retry: false,
  });
}

/**
 * GET /atualizacao-cadastral/dados com a sessão. É uma mutação, não uma query:
 * é lido uma vez, logo depois da confirmação, e não fica em cache nenhum.
 */
export function useCarregarDadosAtualizacao() {
  return useMutation({
    mutationFn: async (sessao: string) => {
      const { data, error, response } = await publicApiClient.GET(
        "/atualizacao-cadastral/dados",
        { headers: bearer(sessao) },
      );
      if (error) throw toApiError(error, response);
      return data;
    },
    retry: false,
  });
}

/** POST /atualizacao-cadastral/proposta: envia o formulário inteiro. */
export function useEnviarAtualizacao() {
  return useMutation({
    mutationFn: async ({ sessao, body }: { sessao: string; body: SelfUpdateIn }) => {
      const { data, error, response } = await publicApiClient.POST(
        "/atualizacao-cadastral/proposta",
        { headers: bearer(sessao), body },
      );
      if (error) throw toApiError(error, response);
      return data;
    },
    retry: false,
  });
}
