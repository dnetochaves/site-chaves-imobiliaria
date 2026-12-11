"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { components } from "@/lib/api/generated/schema";
import { useVerificarIdentidade } from "@/lib/api/hooks/use-atualizacao-cadastral";
import { describeAtualizacaoError } from "@/lib/atualizacao-cadastral-errors";
import { diaChaveSalvador } from "@/lib/visita-labels";

type Metodo = components["schemas"]["MetodoVerificacao"];

const ROTULO_METODO: Record<Metodo, string> = {
  data_nascimento: "Data de nascimento",
  cpf_prefixo: "3 primeiros dígitos do CPF",
};

/** Etapa de confirmação de identidade: troca a resposta por uma sessão. */
export function VerificarIdentidade({
  token,
  metodos,
  aviso,
  onSessao,
  onLinkInvalido,
}: {
  token: string;
  metodos: Metodo[];
  /** Aviso vindo da etapa anterior (ex.: sessão expirada). */
  aviso?: string | null;
  onSessao: (sessao: string) => void;
  onLinkInvalido: () => void;
}) {
  const verificar = useVerificarIdentidade();
  const [metodo, setMetodo] = useState<Metodo>(metodos[0] ?? "data_nascimento");
  const [data, setData] = useState("");
  const [prefixo, setPrefixo] = useState("");
  const [erroLocal, setErroLocal] = useState<string | null>(null);

  function enviar(event: FormEvent) {
    event.preventDefault();
    verificar.reset();
    if (metodo === "data_nascimento" && !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
      setErroLocal("Informe a data de nascimento completa.");
      return;
    }
    if (metodo === "cpf_prefixo" && !/^\d{3}$/.test(prefixo)) {
      setErroLocal("Informe exatamente os 3 primeiros dígitos do CPF.");
      return;
    }
    setErroLocal(null);
    verificar.mutate(
      metodo === "data_nascimento"
        ? { token, data_nascimento: data }
        : { token, cpf_prefixo: prefixo },
      {
        onSuccess: (resposta) => onSessao(resposta.sessao),
        onError: (error) => {
          if (describeAtualizacaoError(error).tipo === "link_invalido") {
            onLinkInvalido();
          }
        },
      },
    );
  }

  const erroApi = verificar.isError
    ? describeAtualizacaoError(verificar.error)
    : null;
  const erro = erroLocal ?? erroApi?.mensagem ?? null;
  const campoId =
    metodo === "data_nascimento"
      ? "verificar-data-nascimento"
      : "verificar-cpf-prefixo";

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
      <p className="text-text-secondary text-sm">
        Para proteger seus dados, confirme quem é você antes de continuar.
      </p>
      {aviso && (
        <p role="status" className="text-feedback-warning text-sm font-medium">
          {aviso}
        </p>
      )}

      {metodos.length > 1 && (
        <fieldset className="flex flex-col gap-1.5">
          <legend className="text-text-primary text-sm font-medium">
            Confirmar com
          </legend>
          <div className="flex flex-wrap gap-x-4">
            {metodos.map((m) => (
              <label
                key={m}
                className="text-text-primary flex h-11 items-center gap-2 text-sm md:h-8"
              >
                <input
                  type="radio"
                  name="metodo"
                  value={m}
                  checked={metodo === m}
                  onChange={() => {
                    setMetodo(m);
                    setErroLocal(null);
                    verificar.reset();
                  }}
                  className="accent-brand-primary size-4"
                />
                {ROTULO_METODO[m]}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex max-w-xs flex-col gap-1.5">
        <Label htmlFor={campoId}>{ROTULO_METODO[metodo]}</Label>
        {metodo === "data_nascimento" ? (
          <Input
            id={campoId}
            type="date"
            value={data}
            max={diaChaveSalvador(new Date().toISOString())}
            autoComplete="bday"
            aria-invalid={erro ? true : undefined}
            aria-describedby={erro ? `${campoId}-erro` : undefined}
            onChange={(e) => setData(e.target.value)}
          />
        ) : (
          <Input
            id={campoId}
            inputMode="numeric"
            maxLength={3}
            value={prefixo}
            autoComplete="off"
            placeholder="000"
            aria-invalid={erro ? true : undefined}
            aria-describedby={erro ? `${campoId}-erro` : undefined}
            onChange={(e) => setPrefixo(e.target.value.replace(/\D/g, ""))}
          />
        )}
        {erro && (
          <p id={`${campoId}-erro`} role="alert" className="text-feedback-error text-sm">
            {erro}
          </p>
        )}
      </div>

      <div>
        <Button type="submit" className="h-11 md:h-9" loading={verificar.isPending}>
          Confirmar
        </Button>
      </div>
    </form>
  );
}
