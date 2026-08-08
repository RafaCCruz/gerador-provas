"use client";

import { Button } from "@/components/ui";
import { Spinner } from "@/components/ui";

export function GeneratingScreen({ status, onCancel }: { status?: string; onCancel?: () => void }) {
  return (
    <main className="mx-auto max-w-md px-4 py-20 text-center">
      <Spinner className="mx-auto h-10 w-10 text-brand" />
      <h1 className="mt-6 text-xl font-bold text-slate-900">Gerando sua prova</h1>
      <p className="mt-2 text-sm text-slate-600">{status ?? "Criando questões..."}</p>
      {onCancel && (
        <div className="mt-8">
          <Button variant="secondary" onClick={onCancel}>Cancelar</Button>
        </div>
      )}
    </main>
  );
}
