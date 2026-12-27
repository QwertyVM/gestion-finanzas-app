'use client';

import React, { useState } from 'react';
import { formatMoney } from '@/lib/utils';
import { Sparkles, Wallet, CheckCircle2 } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';

interface GraficoLiquidezMesProps {
  totalIngresos: number;
  totalEgresos: number;
  totalAdelantado?: number;
  disponibleNeto: number;
  moneda: string;
  onFiltrarCompromisos?: () => void;
}

export function GraficoLiquidezMes({
  totalIngresos,
  totalEgresos,
  totalAdelantado = 0,
  disponibleNeto,
  moneda,
  onFiltrarCompromisos,
}: GraficoLiquidezMesProps) {
  const [activeTooltip, setActiveTooltip] = useState<'egresos' | 'libre' | null>(null);

  // Regla de negocio: ADELANTADO no resta de la liquidez disponible del mes
  const egresosEfectivosDelMes = Math.max(0, totalEgresos - totalAdelantado);
  const remanenteReal = disponibleNeto;
  const esDeficit = remanenteReal < 0;

  const baseCalculo = totalIngresos > 0 ? totalIngresos : egresosEfectivosDelMes || 1;
  const pctComprometido = Math.min(100, Math.round((egresosEfectivosDelMes / baseCalculo) * 100));
  const pctRemanente = Math.max(0, 100 - pctComprometido);

  return (
    <SurfaceCard padding="md" className="space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-pastel-indigo-bg text-pastel-indigo-fg border border-pastel-indigo-border flex items-center justify-center shrink-0">
            <Wallet className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
              Balance de Liquidez del Mes
            </span>
            <span className="text-[11px] text-muted-foreground">
              Ingresos vs. Egresos netos (sin restar lo pagado por adelantado)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto bg-surface-subtle px-3 py-1.5 rounded-xl border border-border/70">
          <span className="text-xs text-muted-foreground font-medium">Te queda libre:</span>
          <span
            className={`money-value text-base sm:text-lg font-bold ${
              esDeficit ? 'text-pastel-rose-fg' : 'text-pastel-mint-fg'
            }`}
          >
            {formatMoney(remanenteReal, moneda)}
          </span>
          <StatusBadge tone={esDeficit ? 'rose' : 'mint'} size="xs">
            {esDeficit ? 'Déficit' : `${pctRemanente}% libre`}
          </StatusBadge>
        </div>
      </div>

      <div className="space-y-1.5 relative">
        <div className="h-3.5 w-full bg-muted/70 rounded-full overflow-hidden flex p-0.5 gap-1 border border-border/60 relative">
          <div
            style={{
              width: `${pctComprometido}%`,
              backgroundColor: esDeficit
                ? 'var(--chart-expense)'
                : pctComprometido > 90
                  ? 'var(--chart-expense)'
                  : pctComprometido > 75
                    ? 'var(--chart-installment)'
                    : 'var(--chart-available)',
            }}
            onClick={onFiltrarCompromisos}
            onMouseEnter={() => setActiveTooltip('egresos')}
            onMouseLeave={() => setActiveTooltip(null)}
            className={`h-full rounded-full transition-all duration-300 cursor-pointer active:scale-98 hover:brightness-105 ${
              esDeficit ? 'animate-pulse' : ''
            }`}
          />
          {!esDeficit && pctRemanente > 0 && (
            <div
              style={{
                width: `${pctRemanente}%`,
                backgroundColor: 'var(--chart-income)',
              }}
              onMouseEnter={() => setActiveTooltip('libre')}
              onMouseLeave={() => setActiveTooltip(null)}
              className="h-full rounded-full transition-all duration-300 hover:brightness-105 cursor-pointer"
            />
          )}
        </div>

        {activeTooltip && (
          <div
            className={`absolute top-full mt-1.5 z-20 text-[11px] font-medium py-1.5 px-3 rounded-xl shadow-md border border-border bg-popover text-popover-foreground pointer-events-none ${
              activeTooltip === 'egresos' ? 'left-2' : 'right-2'
            }`}
          >
            {activeTooltip === 'egresos' ? (
              <span className="flex items-center gap-1.5">
                <span>
                  Compromisos del mes:{' '}
                  <strong className="money-value text-pastel-sky-fg">
                    {formatMoney(egresosEfectivosDelMes, moneda)}
                  </strong>{' '}
                  ({pctComprometido}%)
                </span>
                <span className="text-[10px] text-muted-foreground font-normal">
                  · Clic para ver pendientes
                </span>
              </span>
            ) : (
              <span>
                Margen Libre Disponible:{' '}
                <strong className="money-value text-pastel-mint-fg">
                  {formatMoney(remanenteReal, moneda)}
                </strong>{' '}
                ({pctRemanente}%)
              </span>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
        <div className="flex items-center justify-between sm:justify-start gap-2 bg-pastel-mint-bg/70 px-3 py-2 rounded-xl border border-pastel-mint-border/70">
          <span className="flex items-center gap-1.5 text-pastel-mint-fg text-[11px] font-medium">
            <span className="w-2 h-2 rounded-full bg-pastel-mint-fg shrink-0" />
            Total Ingresos:
          </span>
          <span className="money-value font-semibold text-pastel-mint-fg">
            {formatMoney(totalIngresos, moneda)}
          </span>
        </div>

        <div className="flex items-center justify-between sm:justify-start gap-2 bg-pastel-sky-bg/70 px-3 py-2 rounded-xl border border-pastel-sky-border/70">
          <span className="flex items-center gap-1.5 text-pastel-sky-fg text-[11px] font-medium">
            <span className="w-2 h-2 rounded-full bg-pastel-sky-fg shrink-0" />
            Egresos del Mes:
          </span>
          <span className="money-value font-semibold text-pastel-sky-fg">
            {formatMoney(egresosEfectivosDelMes, moneda)}
          </span>
        </div>

        {totalAdelantado > 0 ? (
          <div className="flex items-center justify-between sm:justify-start gap-2 bg-pastel-lavender-bg/70 px-3 py-2 rounded-xl border border-pastel-lavender-border/70">
            <span className="flex items-center gap-1.5 text-pastel-lavender-fg text-[11px] font-medium">
              <Sparkles className="w-3 h-3 shrink-0" />
              Adelantado (no resta):
            </span>
            <span className="money-value font-semibold text-pastel-lavender-fg">
              {formatMoney(totalAdelantado, moneda)}
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between sm:justify-start gap-2 bg-surface-subtle px-3 py-2 rounded-xl border border-border/60">
            <span className="flex items-center gap-1.5 text-muted-foreground text-[11px]">
              <CheckCircle2 className="w-3 h-3 text-pastel-mint-fg shrink-0" />
              Adelantos previos:
            </span>
            <span className="money-value text-muted-foreground">{formatMoney(0, moneda)}</span>
          </div>
        )}
      </div>
    </SurfaceCard>
  );
}
