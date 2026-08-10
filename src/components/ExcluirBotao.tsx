"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";

type Props = { provaId: string };

const MSG_ERRO = "Não foi possível excluir a prova. Tente novamente.";

export function ExcluirBotao({ provaId }: Props) {
  const router = useRouter();
  const [apagando, setApagando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function excluir() {
    if (!confirm("Excluir esta prova?")) return;
    setApagando(true);
    setErro(null);
    try {
      const res = await fetch(`/api/prova/${provaId}/delete`, { method: "POST" });
      if (!res.ok) {
        setErro(MSG_ERRO);
        return;
      }
      router.refresh();
    } catch {
      setErro(MSG_ERRO);
    } finally {
      setApagando(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button variant="danger" loading={apagando} onClick={excluir}>Excluir</Button>
      {erro ? <p className="text-xs text-red-600">{erro}</p> : null}
    </div>
  );
}
