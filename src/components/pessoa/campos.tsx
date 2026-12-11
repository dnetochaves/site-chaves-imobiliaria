import type { ComponentProps, ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/**
 * Campos do formulário de pessoa, compartilhados entre o cadastro do painel
 * (`PessoaFormulario`) e a página pública de atualização cadastral.
 */

/** Valor do item "não informado" dos selects (o Radix não aceita `""`). */
const NAO_INFORMADO = "nao-informado";

export type CampoTextoExtras = Omit<
  ComponentProps<typeof Input>,
  "id" | "value" | "onChange"
>;

export function Bloco({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <fieldset className="border-border-default flex min-w-0 flex-col gap-3 rounded-xl border p-4">
      <legend className="text-text-primary px-1 text-base font-semibold">
        {titulo}
      </legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function CampoTexto({
  id,
  label,
  value,
  invalido,
  onChange,
  className,
  ...props
}: {
  id: string;
  label: string;
  value: string;
  /** Mensagem de erro do campo, se houver. */
  invalido?: string;
  onChange: (valor: string) => void;
} & CampoTextoExtras) {
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className ?? ""}`}>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={value}
        aria-invalid={invalido ? true : undefined}
        aria-describedby={invalido ? `${id}-erro` : undefined}
        onChange={(e) => onChange(e.target.value)}
        {...props}
      />
      {invalido && (
        <p id={`${id}-erro`} className="text-feedback-error text-xs">
          {invalido}
        </p>
      )}
    </div>
  );
}

export function CampoSelect({
  id,
  label,
  value,
  vazio,
  opcoes,
  invalido,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  vazio: string;
  opcoes: { value: string; label: string }[];
  /** Mensagem de erro do campo, se houver. */
  invalido?: string;
  onChange: (valor: string) => void;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select
        value={value || NAO_INFORMADO}
        onValueChange={(valor) => onChange(valor === NAO_INFORMADO ? "" : valor)}
      >
        <SelectTrigger
          id={id}
          className="w-full"
          aria-invalid={invalido ? true : undefined}
          aria-describedby={invalido ? `${id}-erro` : undefined}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NAO_INFORMADO}>{vazio}</SelectItem>
          {opcoes.map((opcao) => (
            <SelectItem key={opcao.value} value={opcao.value}>
              {opcao.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {invalido && (
        <p id={`${id}-erro`} className="text-feedback-error text-xs">
          {invalido}
        </p>
      )}
    </div>
  );
}
