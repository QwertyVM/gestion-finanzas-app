'use client';

import React from 'react';
import { Clock, Landmark, Wallet, Zap } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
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
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
      {/* 1. Resto libre acumulado de la ventana */}
      <div
        className={`rounded-2xl px-3.5 py-2.5 border flex items-center justify-between gap-2 shadow-2xs ${
          esDeficit
            ? 'bg-pastel-rose-bg/80 border-pastel-rose-border'
            : 'bg-pastel-mint-bg/80 border-pastel-mint-border'
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Wallet
              className={`w-3.5 h-3.5 shrink-0 ${
                esDeficit ? 'text-pastel-rose-fg' : 'text-pastel-mint-fg'
              }`}
            />
            <span className="truncate">Resto ventana</span>
          </div>
          <div
            className={`mt-0.5 text-sm sm:text-base font-bold money-value ${
              esDeficit ? 'text-pastel-rose-fg' : 'text-pastel-mint-fg'
            }`}
          >
            {formatSheetMoney(totalResto, moneda)}
          </div>
        </div>
        {totalIngresos > 0 && (
          <StatusBadge tone={esDeficit ? 'rose' : 'mint'} size="xs" className="money-value shrink-0">
            {porcentajeAhorro > 0 ? '+' : ''}
            {porcentajeAhorro.toFixed(0)}%
          </StatusBadge>
        )}
      </div>

      {/* 2. Liquidez pendiente en la ventana */}
      <div
        className={`rounded-2xl px-3.5 py-2.5 border flex items-center justify-between gap-2 shadow-2xs ${
          totalPendiente > 0
            ? 'bg-pastel-amber-bg/70 border-pastel-amber-border'
            : 'bg-card border-border/80'
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Clock
              className={`w-3.5 h-3.5 shrink-0 ${
                totalPendiente > 0 ? 'text-pastel-amber-fg' : 'text-pastel-mint-fg'
              }`}
            />
            <span className="truncate">Por pagar</span>
          </div>
          <div
            className={`mt-0.5 text-sm sm:text-base font-semibold money-value ${
              totalPendiente > 0 ? 'text-pastel-amber-fg' : 'text-pastel-mint-fg'
            }`}
          >
            {formatSheetMoney(totalPendiente, moneda)}
          </div>
        </div>
        <span className="shrink-0 text-[10px] font-medium text-muted-foreground">
          {totalPendiente > 0 ? 'pendiente' : 'al día'}
        </span>
      </div>

      {/* 3. Deuda total pendiente real */}
      <div
        className="bg-card border border-border/80 rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-2xs"
        title={
          tieneDeudaFueraVentana
            ? `Deuda total real: ${formatSheetMoney(totalDeudaGlobal, moneda)} (${formatSheetMoney(totalDeudaVentana, moneda)} en créditos visibles en esta ventana)`
            : 'Saldo total pendiente en todos tus préstamos y compras en cuotas'
        }
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Landmark className="w-3.5 h-3.5 text-pastel-lavender-fg shrink-0" />
            <span className="truncate">Deuda total</span>
          </div>
          <div className="mt-0.5 text-sm sm:text-base font-semibold money-value text-foreground">
            {formatSheetMoney(totalDeudaGlobal, moneda)}
          </div>
        </div>
        <span className="shrink-0 text-[10px] font-medium text-muted-foreground">
          {totalDeudaGlobal > 0 ? 'global' : 'sin deuda'}
        </span>
      </div>

      {/* 4. Adelantados (no restan del Resto) */}
      <div
        className={`rounded-2xl px-3.5 py-2.5 border flex items-center justify-between gap-2 shadow-2xs ${
          totalAdelantado > 0
            ? 'bg-pastel-lavender-bg/75 border-pastel-lavender-border'
            : 'bg-card border-border/80'
        }`}
        title="Pagado por adelantado con fondos externos: nunca resta del Resto libre"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Zap className="w-3.5 h-3.5 text-pastel-lavender-fg shrink-0" />
            <span className="truncate">Adelantado</span>
          </div>
          <div
            className={`mt-0.5 text-sm sm:text-base font-semibold money-value ${
              totalAdelantado > 0 ? 'text-pastel-lavender-fg' : 'text-muted-foreground'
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
