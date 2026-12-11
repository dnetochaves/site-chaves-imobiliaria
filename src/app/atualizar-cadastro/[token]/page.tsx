"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { components } from "@/lib/api/generated/schema";
import {
  useCarregarDadosAtualizacao,
  useConsultarLink,
  useEnviarAtualizacao,
  type SelfUpdateDados,
  type SelfUpdateIn,
} from "@/lib/api/hooks/use-atualizacao-cadastral";
import {
  MENSAGEM_LINK_INVALIDO,
  describeAtualizacaoError,
} from "@/lib/atualizacao-cadastral-errors";
import { formatDataHoraSalvador } from "@/lib/visita-labels";
import { VerificarIdentidade } from "./_components/VerificarIdentidade";
import {
  AtualizacaoFormulario,
  rascunhoDosDados,
  type Rascunho,
} from "./_components/AtualizacaoFormulario";

type LinkStatus = components["schemas"]["LinkStatus"];

type Etapa =
  | { nome: "carregando" }
  | { nome: "invalido" }
  | { nome: "erro"; mensagem: string }
  | { nome: "verificar"; aviso: string | null }
  | { nome: "formulario" }
  | { nome: "enviado" }
  | { nome: "confirmado" };

const MENSAGEM_SESSAO_EXPIRADA =
  "Sua sessão expirou. Confirme seus dados de novo para continuar; o que você digitou foi mantido.";

/**
 * Página pública do link de atualização cadastral. Token, sessão e o que a
 * pessoa digita ficam só na memória desta página: nada vai para
 * localStorage, cookie, URL de API ou console (design.md, decisão 3).
 */
export default function AtualizarCadastroPage() {
  const params = useParams<{ token: string }>();
  const token = params.token ?? "";

  const consultar = useConsultarLink();
  const carregar = useCarregarDadosAtualizacao();
  const enviar = useEnviarAtualizacao();
  const [link, setLink] = useState<LinkStatus | null>(null);
  const [etapa, setEtapa] = useState<Etapa>({ nome: "carregando" });
  const [sessao, setSessao] = useState<string | null>(null);
  const [rascunho, setRascunho] = useState<Rascunho | null>(null);
  const [dados, setDados] = useState<SelfUpdateDados | null>(null);

  /** Consulta o link e decide a etapa. `aviso` aparece na confirmação. */
  function consultarLink(aviso: string | null) {
    setSessao(null);
    setDados(null);
    consultar.mutate(token, {
      onSuccess: (resposta) => {
        setLink(resposta);
        setEtapa({ nome: "verificar", aviso });
      },
      onError: (error) => {
        const erro = describeAtualizacaoError(error);
        setEtapa(
          erro.tipo === "link_invalido"
            ? { nome: "invalido" }
            : { nome: "erro", mensagem: erro.mensagem },
        );
      },
    });
  }

  /** Lê os dados atuais com a sessão recém-criada. */
  function carregarDados(nova: string) {
    carregar.mutate(nova, {
      onSuccess: setDados,
      onError: (error) => {
        const erro = describeAtualizacaoError(error);
        if (erro.tipo === "sessao_invalida" || erro.tipo === "link_invalido") {
          consultarLink(MENSAGEM_SESSAO_EXPIRADA);
        }
      },
    });
  }

  // Uma consulta só ao abrir (o modo estrito do React roda o efeito duas vezes).
  const consultou = useRef(false);
  useEffect(() => {
    if (consultou.current) return;
    consultou.current = true;
    consultar.mutate(token, {
      onSuccess: (resposta) => {
        setLink(resposta);
        setEtapa({ nome: "verificar", aviso: null });
      },
      onError: (error) => {
        const erro = describeAtualizacaoError(error);
        setEtapa(
          erro.tipo === "link_invalido"
            ? { nome: "invalido" }
            : { nome: "erro", mensagem: erro.mensagem },
        );
      },
    });
  }, [consultar, token]);

  const erroDados = carregar.isError ? describeAtualizacaoError(carregar.error) : null;

  function enviarProposta(corpo: SelfUpdateIn) {
    if (!sessao) return;
    enviar.reset();
    enviar.mutate(
      { sessao, body: corpo },
      {
        onSuccess: (resposta) => {
          setSessao(null);
          setDados(null);
          setRascunho(null);
          setEtapa({
            nome: resposta.status === "pendente" ? "enviado" : "confirmado",
          });
        },
        onError: (error) => {
          const erro = describeAtualizacaoError(error);
          if (erro.tipo === "sessao_invalida" || erro.tipo === "link_invalido") {
            enviar.reset();
            consultarLink(MENSAGEM_SESSAO_EXPIRADA);
          }
        },
      },
    );
  }

  const erroEnvio = enviar.isError ? describeAtualizacaoError(enviar.error) : null;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-10">
      <div className="flex flex-col gap-1">
        <p className="text-brand-secondary text-xs font-semibold tracking-wide uppercase">
          Chaves Imobiliária
        </p>
        <h1 className="text-text-primary text-2xl font-semibold">
          Atualização cadastral
        </h1>
        {link && etapa.nome !== "invalido" && etapa.nome !== "enviado" && etapa.nome !== "confirmado" && (
          <p className="text-text-secondary text-sm">
            Olá, {link.primeiro_nome}! Este link vale até{" "}
            {formatDataHoraSalvador(link.expira_em)}.
          </p>
        )}
      </div>

      {etapa.nome === "carregando" && (
        <div role="status" className="flex flex-col gap-3">
          <span className="sr-only">Carregando…</span>
          <div className="bg-background-muted h-6 w-48 animate-pulse rounded" />
          <div className="bg-background-muted h-24 w-full animate-pulse rounded-lg" />
        </div>
      )}

      {etapa.nome === "invalido" && (
        <p role="alert" className="text-text-primary text-base">
          {MENSAGEM_LINK_INVALIDO}
        </p>
      )}

      {etapa.nome === "erro" && (
        <div className="flex flex-col items-start gap-3">
          <p role="alert" className="text-feedback-error text-sm">
            {etapa.mensagem}
          </p>
          <Button
            type="button"
            variant="outline"
            className="h-11 md:h-9"
            loading={consultar.isPending}
            onClick={() => consultarLink(null)}
          >
            Tentar de novo
          </Button>
        </div>
      )}

      {etapa.nome === "verificar" && link && (
        <VerificarIdentidade
          token={token}
          metodos={link.metodos}
          aviso={etapa.aviso}
          onSessao={(nova) => {
            setSessao(nova);
            setEtapa({ nome: "formulario" });
            carregarDados(nova);
          }}
          onLinkInvalido={() => setEtapa({ nome: "invalido" })}
        />
      )}

      {etapa.nome === "formulario" && (
        <>
          {carregar.isPending && (
            <div role="status" className="flex flex-col gap-3">
              <span className="sr-only">Carregando seus dados…</span>
              <div className="bg-background-muted h-24 w-full animate-pulse rounded-lg" />
              <div className="bg-background-muted h-48 w-full animate-pulse rounded-lg" />
            </div>
          )}
          {erroDados &&
            erroDados.tipo !== "sessao_invalida" &&
            erroDados.tipo !== "link_invalido" && (
              <div className="flex flex-col items-start gap-3">
                <p role="alert" className="text-feedback-error text-sm">
                  {erroDados.mensagem}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 md:h-9"
                  onClick={() => sessao && carregarDados(sessao)}
                >
                  Tentar de novo
                </Button>
              </div>
            )}
          {dados && (
            <AtualizacaoFormulario
              dados={dados}
              rascunho={rascunho ?? rascunhoDosDados(dados)}
              onRascunho={setRascunho}
              onEnviar={enviarProposta}
              enviando={enviar.isPending}
              erro={
                erroEnvio &&
                erroEnvio.tipo !== "sessao_invalida" &&
                erroEnvio.tipo !== "link_invalido"
                  ? {
                      mensagem: erroEnvio.mensagem,
                      campo: erroEnvio.tipo === "campo" ? erroEnvio.campo : undefined,
                    }
                  : null
              }
            />
          )}
        </>
      )}

      {etapa.nome === "enviado" && (
        <div role="status" className="flex flex-col gap-2">
          <p className="text-text-primary text-base font-medium">
            Recebemos suas atualizações.
          </p>
          <p className="text-text-secondary text-sm">
            A equipe da Chaves vai conferir e atualizar seu cadastro. Até lá,
            seus dados continuam como estavam. Se precisar corrigir algo, abra
            o mesmo link de novo: um novo envio substitui o anterior.
          </p>
        </div>
      )}

      {etapa.nome === "confirmado" && (
        <div role="status" className="flex flex-col gap-2">
          <p className="text-text-primary text-base font-medium">
            Obrigado! Seus dados estão confirmados.
          </p>
          <p className="text-text-secondary text-sm">
            Você já pode fechar esta página.
          </p>
        </div>
      )}
    </div>
  );
}
