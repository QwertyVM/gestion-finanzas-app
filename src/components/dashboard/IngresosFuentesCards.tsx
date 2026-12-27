'use client';

import React from 'react';
import Link from 'next/link';
import { formatMoney } from '@/lib/utils';
import { Sparkles, ArrowRight } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { IngresoItem } from './IngresoCardMobile';
import { IngresoFuenteCardItem } from './IngresoFuenteCardItem';

interface IngresosFuentesCardsProps {
  ingresos: IngresoItem[];
  totalIngresos?: number;
  moneda: string;
}

export function IngresosFuentesCards({
  ingresos,
  totalIngresos,
  moneda,
}: IngresosFuentesCardsProps) {
  if (!ingresos || ingresos.length === 0) return null;

  const totalIngresosMonto = totalIngresos ?? ingresos.reduce((s, i) => s + (i.monto || 0), 0);
  const totalGastosMonto = ingresos.reduce((s, i) => s + (i.totalGastosAsignados || 0), 0);
  const totalRestoMonto = Number((totalIngresosMonto - totalGastosMonto).toFixed(2));
  const totalPctGastado =
    totalIngresosMonto > 0
      ? Math.min(100, Math.round((totalGastosMonto / totalIngresosMonto) * 100))
      : 0;
  const totalPctLibre = totalIngresosMonto > 0 ? Math.max(0, 100 - totalPctGastado) : 0;
  const totalDeficit = totalRestoMonto < 0;

  return (
    <div
      className={`grid gap-3 ${
        ingresos.length === 1
          ? 'grid-cols-1'
          : ingresos.length === 2
            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      }`}
    >
      {ingresos.map((ing) => (
        <IngresoFuenteCardItem key={ing.id} ing={ing} moneda={moneda} />
      ))}

      {ingresos.length > 1 && (
        <SurfaceCard
          variant="subtle"
          padding="sm"
          className="flex flex-col justify-between space-y-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-pastel-indigo-bg text-pastel-indigo-fg border border-pastel-indigo-border flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-semibold text-foreground truncate">
                  Resto Total del Mes
                </h4>
                <span className="text-[10px] text-muted-foreground block">
                  Consolidado ({ingresos.length} fuentes)
                </span>
              </div>
            </div>

            <StatusBadge tone={totalDeficit ? 'rose' : 'mint'} size="xs">
              {totalDeficit ? 'Déficit' : `${totalPctLibre}% libre`}
            </StatusBadge>
          </div>

          <div>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold block">
              Total libre consolidado
            </span>
            <span
              className={`money-value text-base sm:text-lg font-bold block ${
                totalDeficit ? 'text-pastel-rose-fg' : 'text-foreground'
              }`}
            >
              {formatMoney(totalRestoMonto, moneda)}
            </span>
          </div>

          <div className="space-y-1.5">
            <div
              className="h-1.5 w-full bg-muted rounded-full overflow-hidden flex"
              title={`${totalPctGastado}% asignado, ${totalPctLibre}% libre`}
            >
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, totalPctGastado)}%`,
                  backgroundColor: totalDeficit
                    ? 'var(--chart-expense)'
                    : 'var(--chart-installment)',
                }}
              />
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${Math.max(0, totalPctLibre)}%`,
                  backgroundColor: 'var(--chart-income)',
                }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] money-value text-muted-foreground">
              <span>
                Gastos:{' '}
                <strong className="text-foreground">{formatMoney(totalGastosMonto, moneda)}</strong>
              </span>
              <span>Ingresos: {formatMoney(totalIngresosMonto, moneda)}</span>
            </div>
            <div className="pt-1.5 border-t border-border/50 flex justify-end">
              <Link
                href="/presupuesto-operativo"
                className="text-[10px] font-semibold text-pastel-mint-fg hover:underline inline-flex items-center gap-1"
              >
                <span>Planificar para vivir el próximo mes</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </SurfaceCard>
      )}
    </div>
  );
}
