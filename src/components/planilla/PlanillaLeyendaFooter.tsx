'use client';

import React from 'react';
import { Check, Zap } from 'lucide-react';

interface PlanillaLeyendaFooterProps {
  moneda: string;
  tipoCambioUSD: number;
}

export function PlanillaLeyendaFooter({
  moneda,
  tipoCambioUSD,
}: PlanillaLeyendaFooterProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-muted-foreground">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded border border-border bg-card" />
          Pendiente
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 inline-flex items-center justify-center">
            <Check className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
          </span>
          Pagado
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-violet-50 dark:bg-violet-950/60 border border-violet-200/80 dark:border-violet-800/60 inline-flex items-center justify-center">
            <Zap className="w-2.5 h-2.5 text-violet-600 dark:text-violet-400" />
          </span>
          Adelantado (no descuenta del Resto)
        </span>
        <span className="hidden md:inline text-border">|</span>
        <span className="inline-flex items-center gap-1.5" title="Todos los compromisos del mes están pagados">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          Mes pagado
        </span>
        <span className="inline-flex items-center gap-1.5" title="Mes actual o primeros 5 días del mes próximo">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          En plazo
        </span>
        <span className="inline-flex items-center gap-1.5" title="Plazo vencido con pagos pendientes">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
          Atrasado
        </span>
        <span className="inline-flex items-center gap-1.5" title="Mes futuro que aún no corresponde pagar">
          <span className="w-2.5 h-2.5 rounded-full bg-zinc-400 dark:bg-zinc-600" />
          Próximo
        </span>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden sm:inline text-muted-foreground/80">
          Tip: clic en el check para marcar pagado en 1 clic · clic en el monto para editar
        </span>
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <span className="px-1.5 py-0.5 rounded bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200/75 dark:border-teal-800/60 text-[10px] font-semibold">
            USD
          </span>
          TC {moneda} {tipoCambioUSD.toFixed(2)}
        </span>
      </div>
    </div>
  );
}
