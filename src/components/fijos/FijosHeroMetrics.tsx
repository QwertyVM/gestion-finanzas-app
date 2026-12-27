'use client';

import React, { useMemo } from 'react';
import { formatMoney } from '@/lib/utils';
import { Layers, Landmark, ShieldCheck } from 'lucide-react';
import { KpiCard } from '@/components/common/KpiCard';
import { StatusBadge } from '@/components/common/StatusBadge';

interface FijosHeroMetricsProps {
  costosFijos: any[];
  prestamos: any[];
  moneda: string;
}

export function FijosHeroMetrics({ costosFijos, prestamos, moneda }: FijosHeroMetricsProps) {
  const metrics = useMemo(() => {
    const totalFijosUSD = costosFijos
      .filter((cf) => cf.monedaOriginal === 'USD')
      .reduce(
        (sum, cf) =>
          sum + (cf.montoOriginal != null ? cf.montoOriginal : (cf.monto || 0) / (cf.tipoCambio || 4.0)),
        0
      );
    const totalFijosConsolidado = costosFijos.reduce((sum, cf) => sum + (cf.monto || 0), 0);

    const totalPrestamosUSD = prestamos
      .filter((p) => p.monedaOriginal === 'USD')
      .reduce(
        (sum, p) =>
          sum + (p.montoOriginal != null ? p.montoOriginal : (p.montoCuota || 0) / (p.tipoCambio || 4.0)),
        0
      );
    const totalPrestamosConsolidado = prestamos.reduce((sum, p) => sum + (p.montoCuota || 0), 0);

    return {
      fijosCount: costosFijos.length,
      fijosConsolidado: totalFijosConsolidado,
      fijosUSD: totalFijosUSD,
      prestamosCount: prestamos.length,
      prestamosConsolidado: totalPrestamosConsolidado,
      prestamosUSD: totalPrestamosUSD,
      totalComprometido: totalFijosConsolidado + totalPrestamosConsolidado,
    };
  }, [costosFijos, prestamos]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
      <KpiCard
        label="Costos Fijos Base"
        value={formatMoney(metrics.fijosConsolidado, moneda)}
        icon={<Layers className="w-3.5 h-3.5" />}
        tone="sky"
        badge={
          metrics.fijosUSD > 0 ? (
            <StatusBadge tone="sky" size="xs" className="money-value">
              ${metrics.fijosUSD.toFixed(2)} USD
            </StatusBadge>
          ) : undefined
        }
        subtitle={`${metrics.fijosCount} conceptos activos`}
      />

      <KpiCard
        label="Cuotas Préstamos Base"
        value={formatMoney(metrics.prestamosConsolidado, moneda)}
        icon={<Landmark className="w-3.5 h-3.5" />}
        tone="lavender"
        badge={
          metrics.prestamosUSD > 0 ? (
            <StatusBadge tone="lavender" size="xs" className="money-value">
              ${metrics.prestamosUSD.toFixed(2)} USD
            </StatusBadge>
          ) : undefined
        }
        subtitle={`${metrics.prestamosCount} créditos vigentes`}
      />

      <KpiCard
        label="Compromiso Mensual Base"
        value={formatMoney(metrics.totalComprometido, moneda)}
        icon={<ShieldCheck className="w-3.5 h-3.5" />}
        tone="mint"
        highlighted
        badge={
          <StatusBadge tone="mint" size="xs">
            Mensual
          </StatusBadge>
        }
        subtitle="Total recurrente estimado"
      />
    </div>
  );
}
