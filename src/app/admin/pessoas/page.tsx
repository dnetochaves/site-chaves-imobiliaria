"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePessoas } from "@/lib/api/hooks/use-pessoas";
import { useCorretores } from "@/lib/api/hooks/use-corretores";
import { describeApiError } from "@/lib/api/errors";
import {
  PERFIL_PESSOA_OPTIONS,
  STATUS_PESSOA_OPTIONS,
  type PerfilPessoa,
  type StatusPessoaFiltro,
} from "@/lib/pessoa-labels";
import { PessoaLinha } from "@/app/admin/pessoas/_components/PessoaLinha";

const PESSOAS_POR_PAGINA = 20;
const TODOS = "todos";

/**
 * Busca e filtros ficam só no estado da tela, nunca na URL: o texto buscado
 * pode ser um nome ou um CPF (design.md, Decisão 1).
 */
export default function AdminPessoasPage() {
  const [buscaInput, setBuscaInput] = useState("");
  const [busca, setBusca] = useState("");
  const [perfil, setPerfil] = useState<string>(TODOS);
  const [status, setStatus] = useState<StatusPessoaFiltro>("ativo");
  const [corretor, setCorretor] = useState<string>(TODOS);
  const [page, setPage] = useState(1);

  const { data: corretores } = useCorretores();
  const {
    status: queryStatus,
    data,
    error,
    isPlaceholderData,
  } = usePessoas({
    q: busca || undefined,
    perfil: perfil === TODOS ? undefined : (perfil as PerfilPessoa),
    status,
    corretor_id: corretor === TODOS ? undefined : Number(corretor),
    limit: PESSOAS_POR_PAGINA,
    offset: (page - 1) * PESSOAS_POR_PAGINA,
  });

  function aplicarBusca(event?: FormEvent) {
    event?.preventDefault();
    setBusca(buscaInput.trim());
    setPage(1);
  }

  const totalPages = data ? Math.ceil(data.total / PESSOAS_POR_PAGINA) : 0;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-text-primary text-lg font-semibold">Pessoas</h2>
        <Button asChild className="h-11 md:h-8">
          <Link href="/admin/pessoas/nova">Nova pessoa</Link>
        </Button>
      </div>

      <form
        onSubmit={aplicarBusca}
        className="flex flex-wrap items-end gap-2"
        role="search"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <Label htmlFor="pessoas-busca">Buscar</Label>
          <Input
            id="pessoas-busca"
            value={buscaInput}
            placeholder="Nome, CPF, e-mail ou celular"
            autoComplete="off"
            onChange={(e) => setBuscaInput(e.target.value)}
            className="w-full sm:max-w-sm"
          />
        </div>
        <Button type="submit" variant="outline" className="h-11 md:h-8">
          Buscar
        </Button>
      </form>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pessoas-perfil">Perfil</Label>
          <Select
            value={perfil}
            onValueChange={(valor) => {
              setPerfil(valor);
              setPage(1);
            }}
          >
            <SelectTrigger id="pessoas-perfil" size="sm" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TODOS}>Todos</SelectItem>
              {PERFIL_PESSOA_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pessoas-status">Status</Label>
          <Select
            value={status}
            onValueChange={(valor) => {
              setStatus(valor as StatusPessoaFiltro);
              setPage(1);
            }}
          >
            <SelectTrigger id="pessoas-status" size="sm" className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_PESSOA_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pessoas-corretor">Corretor</Label>
          <Select
            value={corretor}
            onValueChange={(valor) => {
              setCorretor(valor);
              setPage(1);
            }}
          >
            <SelectTrigger id="pessoas-corretor" size="sm" className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TODOS}>Todos</SelectItem>
              {corretores?.map((c) => (
                <SelectItem key={c.id} value={String(c.id)}>
                  {c.nome}
                  {c.ativo ? "" : " (inativo)"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {data && (
          <p className="text-text-secondary ml-auto text-sm">
            {data.total} pessoa{data.total === 1 ? "" : "s"}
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
            "Não foi possível carregar as pessoas agora. Tente novamente em instantes.",
          )}
        </p>
      )}

      {data && data.items.length === 0 && (
        <p className="text-text-secondary text-sm">
          Nenhuma pessoa encontrada.
        </p>
      )}

      {data && data.items.length > 0 && (
        <>
          <ul
            className="flex flex-col gap-2 aria-busy:opacity-60"
            aria-busy={isPlaceholderData || undefined}
          >
            {data.items.map((pessoa) => (
              <PessoaLinha key={pessoa.id} pessoa={pessoa} />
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
