'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';

interface HeroLiquidezBarProps {
  totalIngresos: number;
  totalEgresos: number;
  totalAdelantado?: number;
  disponibleNeto: number;
  moneda: string;
}

export function HeroLiquidezBar({
  totalIngresos,
  totalEgresos,
  totalAdelantado = 0,
  disponibleNeto,
  moneda,
}: HeroLiquidezBarProps) {
  if (totalIngresos <= 0) return null;

  const egresoEfectivoDelMes = Math.max(0, totalEgresos - totalAdelantado);

  const pctEfectivo = Math.min(100, Math.round((egresoEfectivoDelMes / totalIngresos) * 100));
  const pctAdelantado =
    totalAdelantado > 0
      ? Math.min(100 - pctEfectivo, Math.round((totalAdelantado / totalIngresos) * 100))
      : 0;
  const pctLibre = Math.max(0, 100 - pctEfectivo - pctAdelantado);

  const esDeficit = disponibleNeto < 0;

  return (
    <div className="pt-4 border-t border-border/60 space-y-2">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-muted-foreground flex items-center gap-1.5">
            <span>Distribución de Liquidez</span>
            <span className="text-[10px] text-muted-foreground/75 font-normal">
              (Absorción de ingresos)
            </span>
          </span>
          <span className="money-value text-[11px] font-semibold text-foreground">
            {pctEfectivo}% Comprometido · {pctLibre}% Libre
          </span>
        </div>

        <div className="h-2 w-full bg-muted/70 rounded-full overflow-hidden flex p-0.5 gap-0.5 border border-border/60">
          <div
            style={{
              width: `${pctEfectivo}%`,
              backgroundColor:
                pctEfectivo > 85
                  ? 'var(--chart-expense)'
                  : pctEfectivo > 70
                    ? 'var(--chart-installment)'
                    : 'var(--chart-fixed)',
            }}
            className="h-full rounded-full transition-all duration-500"
            title={`Compromisos del mes: ${formatMoney(egresoEfectivoDelMes, moneda)} (${pctEfectivo}%)`}
          />

          {pctAdelantado > 0 && (
            <div
              style={{
                width: `${pctAdelantado}%`,
                backgroundColor: 'var(--chart-loan)',
              }}
              className="h-full rounded-full transition-all duration-500 opacity-70"
              title={`Cubierto previamente: ${formatMoney(totalAdelantado, moneda)} (${pctAdelantado}%)`}
            />
          )}

          {!esDeficit && pctLibre > 0 && (
            <div
              style={{
                width: `${pctLibre}%`,
                backgroundColor: 'var(--chart-income)',
              }}
              className="h-full rounded-full transition-all duration-500"
              title={`Saldo libre disponible: ${formatMoney(disponibleNeto, moneda)} (${pctLibre}%)`}
            />
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 text-[11px] text-muted-foreground flex-wrap pt-0.5">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-pastel-indigo-fg shrink-0" />
          <span className="money-value">
            Comprometido ({formatMoney(egresoEfectivoDelMes, moneda)})
          </span>
        </div>

        {totalAdelantado > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-pastel-lavender-fg shrink-0" />
            <span className="money-value">
              Adelantado ({formatMoney(totalAdelantado, moneda)})
            </span>
          </div>
        )}

        <div className="flex items-center gap-1.5 ml-auto">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              esDeficit ? 'bg-pastel-rose-fg' : 'bg-pastel-mint-fg'
            }`}
          />
          <span
            className={`font-semibold ${
              esDeficit ? 'text-pastel-rose-fg' : 'text-pastel-mint-fg'
            }`}
          >
            {esDeficit ? 'Déficit proyectado' : 'Margen libre'}
          </span>
        </div>
      </div>
    </div>
  );
}
