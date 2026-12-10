'use client';

import React from 'react';
import { ArrowDownRight, Clock, TrendingUp, Wallet } from 'lucide-react';
import { formatSheetMoney } from './helpers';

interface PlanillaKpiStripProps {
  moneda: string;
  totalIngresos: number;
  totalEgresoEfectivo: number;
  totalPendiente: number;
  totalAdelantado: number;
  totalResto: number;
  porcentajeAhorro: number;
}

export function PlanillaKpiStrip({
  moneda,
  totalIngresos,
  totalEgresoEfectivo,
  totalPendiente,
  totalAdelantado,
  totalResto,
  porcentajeAhorro,
}: PlanillaKpiStripProps) {
  const esDeficit = totalResto < 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
      {/* 1. Ingresos de la ventana */}
      <div className="bg-card border border-border/70 rounded-xl px-3.5 py-2.5 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-muted-foreground">
          <span>Ingresos ventana</span>
          <TrendingUp className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
        </div>
        <div className="mt-1 text-base sm:text-lg font-semibold tracking-tight tabular-nums text-foreground">
          {formatSheetMoney(totalIngresos, moneda)}
        </div>
      </div>

      {/* 2. Egresos efectivos */}
      <div className="bg-card border border-border/70 rounded-xl px-3.5 py-2.5 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-muted-foreground">
          <span>Egresos efectivos</span>
          <ArrowDownRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <span className="text-base sm:text-lg font-semibold tracking-tight tabular-nums text-foreground">
            {formatSheetMoney(totalEgresoEfectivo, moneda)}
          </span>
          {totalAdelantado > 0 && (
            <span
              title="Pagado por adelantado con fondos externos (no resta al Resto Libre)"
              className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 border border-violet-200/70 dark:border-violet-800/50 whitespace-nowrap tabular-nums"
            >
              +{formatSheetMoney(totalAdelantado, moneda)} adel.
            </span>
          )}
        </div>
      </div>

      {/* 3. Por pagar (Liquidez requerida) */}
      <div
        className={`rounded-xl px-3.5 py-2.5 shadow-sm border flex flex-col justify-between ${
          totalPendiente > 0
            ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200/70 dark:border-amber-800/40'
            : 'bg-card border-border/70'
        }`}
      >
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-muted-foreground">
          <span>Por pagar</span>
          <Clock
            className={`w-3.5 h-3.5 shrink-0 ${
              totalPendiente > 0
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          />
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <span
            className={`text-base sm:text-lg font-semibold tracking-tight tabular-nums ${
              totalPendiente > 0
                ? 'text-amber-900 dark:text-amber-200'
                : 'text-emerald-700 dark:text-emerald-300'
            }`}
          >
            {formatSheetMoney(totalPendiente, moneda)}
          </span>
          <span className="text-[10px] font-medium text-muted-foreground">
            {totalPendiente > 0 ? 'pendiente' : 'al día'}
          </span>
        </div>
      </div>

      {/* 4. Resto libre acumulado */}
      <div
        className={`rounded-xl px-3.5 py-2.5 shadow-sm border flex flex-col justify-between ${
          esDeficit
            ? 'bg-rose-50/75 dark:bg-rose-950/35 border-rose-200/80 dark:border-rose-800/50'
            : 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200/80 dark:border-emerald-800/50'
        }`}
      >
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-muted-foreground">
          <span>Resto acumulado</span>
          <Wallet
            className={`w-3.5 h-3.5 shrink-0 ${
              esDeficit
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          />
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <span
            className={`text-base sm:text-lg font-bold tracking-tight tabular-nums ${
              esDeficit
                ? 'text-rose-700 dark:text-rose-300'
                : 'text-emerald-800 dark:text-emerald-300'
            }`}
          >
            {formatSheetMoney(totalResto, moneda)}
          </span>
          {totalIngresos > 0 && (
            <span
              className={`text-[11px] font-semibold tabular-nums ${
                esDeficit
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {porcentajeAhorro > 0 ? '+' : ''}
              {porcentajeAhorro.toFixed(0)}% libre
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
