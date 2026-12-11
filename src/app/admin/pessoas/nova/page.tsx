"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PessoaFormulario } from "@/app/admin/pessoas/_components/PessoaFormulario";

export default function AdminNovaPessoaPage() {
  const router = useRouter();

  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/admin/pessoas"
        className="text-brand-primary w-fit text-sm font-medium hover:underline"
      >
        ← Voltar à lista de pessoas
      </Link>

      <div className="flex flex-col gap-1">
        <h2 className="text-text-primary text-lg font-semibold">
          Nova pessoa
        </h2>
        <p className="text-text-secondary text-sm">
          Nome e pelo menos um perfil são obrigatórios. Antes de cadastrar,
          busque na lista para não duplicar: sem CPF, o sistema não percebe
          cadastros repetidos.
        </p>
      </div>

      <PessoaFormulario
        pessoa={null}
        onSalvo={(pessoa) => router.replace(`/admin/pessoas/${pessoa.id}`)}
      />
    </div>
  );
}
