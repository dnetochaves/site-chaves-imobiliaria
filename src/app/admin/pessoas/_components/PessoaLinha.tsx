import Link from "next/link";
import type { components } from "@/lib/api/generated/schema";
import {
  formatCelular,
  formatCpf,
  formatPerfil,
  formatPessoaAtivo,
} from "@/lib/pessoa-labels";

type PessoaResumo = components["schemas"]["PessoaResumo"];

export function PessoaLinha({ pessoa }: { pessoa: PessoaResumo }) {
  const contato = [
    pessoa.cpf && `CPF ${formatCpf(pessoa.cpf)}`,
    pessoa.celular && formatCelular(pessoa.celular),
    pessoa.email,
  ].filter(Boolean);

  return (
    <li>
      <Link
        href={`/admin/pessoas/${pessoa.id}`}
        className="border-border-default bg-background-default hover:border-brand-primary flex flex-col gap-1.5 rounded-lg border p-3 transition-colors"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <span className="text-text-primary min-w-0 text-sm font-semibold break-words">
            {pessoa.nome}
          </span>
          <span className="bg-background-muted text-text-secondary rounded-full px-2 py-0.5 text-xs">
            {formatPessoaAtivo(pessoa.ativo)}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {pessoa.perfis.map((perfil) => (
            <span
              key={perfil}
              className="border-border-default text-text-secondary rounded-full border px-2 py-0.5 text-xs"
            >
              {formatPerfil(perfil)}
            </span>
          ))}
        </div>

        {contato.length > 0 && (
          <p className="text-text-secondary text-sm break-words">
            {contato.join(" · ")}
          </p>
        )}

        {pessoa.corretor && (
          <p className="text-text-secondary text-sm">
            Corretor: {pessoa.corretor.nome}
          </p>
        )}
      </Link>
    </li>
  );
}
