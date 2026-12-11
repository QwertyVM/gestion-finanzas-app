'use client';

import React from 'react';
import { Clock, Landmark, Wallet, Zap } from 'lucide-react';
import { formatSheetMoney } from './helpers';

interface PlanillaKpiStripProps {
  moneda: string;
  totalIngresos: number;
  totalPendiente: number;
  totalAdelantado: number;
  totalResto: number;
  porcentajeAhorro: number;
  totalDeudaGlobal: number;
  totalDeudaVentana: number;
}

export function PlanillaKpiStrip({
  moneda,
  totalIngresos,
  totalPendiente,
  totalAdelantado,
  totalResto,
  porcentajeAhorro,
  totalDeudaGlobal,
  totalDeudaVentana,
}: PlanillaKpiStripProps) {
  const esDeficit = totalResto < 0;
  const tieneDeudaFueraVentana = totalDeudaGlobal - totalDeudaVentana > 0.01;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
      {/* 1. Resto libre acumulado de la ventana */}
      <div
        className={`rounded-xl px-3 py-2 border flex items-center justify-between gap-2 ${
          esDeficit
            ? 'bg-rose-50/75 dark:bg-rose-950/30 border-rose-200/80 dark:border-rose-800/50'
            : 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-800/50'
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Wallet
              className={`w-3.5 h-3.5 shrink-0 ${
                esDeficit
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            />
            <span className="truncate">Resto ventana</span>
          </div>
          <div
            className={`mt-0.5 text-sm sm:text-base font-bold tracking-tight tabular-nums ${
              esDeficit
                ? 'text-rose-700 dark:text-rose-300'
                : 'text-emerald-800 dark:text-emerald-300'
            }`}
          >
            {formatSheetMoney(totalResto, moneda)}
          </div>
        </div>
        {totalIngresos > 0 && (
          <span
            className={`shrink-0 text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded-md ${
              esDeficit
                ? 'bg-rose-100/80 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300'
                : 'bg-emerald-100/80 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300'
            }`}
          >
            {porcentajeAhorro > 0 ? '+' : ''}
            {porcentajeAhorro.toFixed(0)}%
          </span>
        )}
      </div>

      {/* 2. Liquidez pendiente en la ventana */}
      <div
        className={`rounded-xl px-3 py-2 border flex items-center justify-between gap-2 ${
          totalPendiente > 0
            ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200/70 dark:border-amber-800/40'
            : 'bg-card border-border/70'
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Clock
              className={`w-3.5 h-3.5 shrink-0 ${
                totalPendiente > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            />
            <span className="truncate">Por pagar</span>
          </div>
          <div
            className={`mt-0.5 text-sm sm:text-base font-semibold tracking-tight tabular-nums ${
              totalPendiente > 0
                ? 'text-amber-900 dark:text-amber-200'
                : 'text-emerald-700 dark:text-emerald-300'
            }`}
          >
            {formatSheetMoney(totalPendiente, moneda)}
          </div>
        </div>
        <span className="shrink-0 text-[10px] font-medium text-muted-foreground">
          {totalPendiente > 0 ? 'pendiente' : 'al día'}
        </span>
      </div>

      {/* 3. Deuda total pendiente real (todos los préstamos y cuotas activas) */}
      <div
        className="bg-card border border-border/70 rounded-xl px-3 py-2 flex items-center justify-between gap-2"
        title={
          tieneDeudaFueraVentana
            ? `Deuda total real: ${formatSheetMoney(totalDeudaGlobal, moneda)} (${formatSheetMoney(totalDeudaVentana, moneda)} en créditos visibles en esta ventana)`
            : 'Saldo total pendiente en todos tus préstamos y compras en cuotas'
        }
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Landmark className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />
            <span className="truncate">Deuda total</span>
          </div>
          <div className="mt-0.5 text-sm sm:text-base font-semibold tracking-tight tabular-nums text-foreground">
            {formatSheetMoney(totalDeudaGlobal, moneda)}
          </div>
        </div>
        <span className="shrink-0 text-[10px] font-medium text-muted-foreground">
          {totalDeudaGlobal > 0 ? 'global' : 'sin deuda'}
        </span>
      </div>

      {/* 4. Adelantados (no restan del Resto) */}
      <div
        className={`rounded-xl px-3 py-2 border flex items-center justify-between gap-2 ${
          totalAdelantado > 0
            ? 'bg-violet-50/55 dark:bg-violet-950/25 border-violet-200/75 dark:border-violet-800/45'
            : 'bg-card border-border/70'
        }`}
        title="Pagado por adelantado con fondos externos: nunca resta del Resto libre"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Zap className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />
            <span className="truncate">Adelantado</span>
          </div>
          <div
            className={`mt-0.5 text-sm sm:text-base font-semibold tracking-tight tabular-nums ${
              totalAdelantado > 0
                ? 'text-violet-800 dark:text-violet-300'
                : 'text-muted-foreground'
            }`}
          >
            {formatSheetMoney(totalAdelantado, moneda)}
          </div>
        </div>
        <span className="shrink-0 text-[10px] font-medium text-muted-foreground">
          no resta
        </span>
      </div>
    </div>
  );
}
