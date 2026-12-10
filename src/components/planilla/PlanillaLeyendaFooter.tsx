'use client';

import React from 'react';
import { Check, Zap } from 'lucide-react';
import { formatSheetMoney } from './helpers';

interface PlanillaLeyendaFooterProps {
  moneda: string;
  tipoCambioUSD: number;
  totalIngresos: number;
  totalEgresos: number;
  totalAdelantado: number;
  totalResto: number;
}

export function PlanillaLeyendaFooter({
  moneda,
  tipoCambioUSD,
  totalIngresos,
  totalEgresos,
  totalAdelantado,
  totalResto,
}: PlanillaLeyendaFooterProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-card border border-border/70 rounded-xl px-4 py-2.5 text-xs shadow-2xs">
      {/* Leyenda minimalista pastel */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-[4px] border border-border bg-card" />
          Pendiente
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-[4px] bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 inline-flex items-center justify-center">
            <Check className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
          </span>
          Pagado
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-[4px] bg-violet-50 dark:bg-violet-950/60 border border-violet-200/80 dark:border-violet-800/60 inline-flex items-center justify-center">
            <Zap className="w-2.5 h-2.5 text-violet-600 dark:text-violet-400" />
          </span>
          Adelantado (no resta al Resto)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="px-1.5 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200/75 dark:border-teal-800/60 text-[10px] font-semibold">
            USD
          </span>
          TC {moneda} {tipoCambioUSD.toFixed(2)}
        </span>
      </div>

      {/* Resumen acumulado de la ventana visible */}
      <div className="flex flex-wrap items-center gap-2 tabular-nums">
        <span className="px-2.5 py-1 rounded-lg bg-muted/50 text-muted-foreground">
          Ingresos <strong className="text-foreground ml-1">{formatSheetMoney(totalIngresos, moneda)}</strong>
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-muted/50 text-muted-foreground">
          Egresos <strong className="text-foreground ml-1">{formatSheetMoney(totalEgresos, moneda)}</strong>
        </span>
        {totalAdelantado > 0 && (
          <span className="px-2.5 py-1 rounded-lg bg-violet-50/80 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 border border-violet-200/60 dark:border-violet-800/50">
            Adel. <strong className="ml-1">{formatSheetMoney(totalAdelantado, moneda)}</strong>
          </span>
        )}
        <span
          className={`px-2.5 py-1 rounded-lg font-semibold border ${
            totalResto >= 0
              ? 'bg-emerald-50/90 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-800/60'
              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200/70 dark:border-rose-800/60'
          }`}
        >
          Resto acumulado: {formatSheetMoney(totalResto, moneda)}
        </span>
      </div>
    </div>
  );
}
