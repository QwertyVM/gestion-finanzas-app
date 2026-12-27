'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import type { MetricasMacroCategorias } from '@/lib/finanzas-service';
import { Layers, Lock, Sparkles, Tag } from 'lucide-react';
import { KpiCard } from '@/components/common/KpiCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { renderExecutiveIcon } from './ExecutiveIconHelper';

interface ExecutiveCategoriasKpisProps {
  metricasMacro?: MetricasMacroCategorias | null;
  moneda: string;
}

export function ExecutiveCategoriasKpis({ metricasMacro, moneda }: ExecutiveCategoriasKpisProps) {
  const mayor = metricasMacro?.categoriaMayorGasto;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <KpiCard
        label="Categoría Mayor Gasto"
        tone="indigo"
        icon={
          mayor
            ? renderExecutiveIcon(mayor.icono, 'w-3.5 h-3.5')
            : <Tag className="w-3.5 h-3.5" />
        }
        value={
          <span className="text-base sm:text-lg font-bold truncate block">
            {mayor?.nombre || 'Sin datos'}
          </span>
        }
        badge={
          mayor ? (
            <StatusBadge tone="indigo" size="xs">
              {mayor.porcentaje}%
            </StatusBadge>
          ) : undefined
        }
        subtitle={mayor ? `${formatMoney(mayor.monto, moneda)} del periodo` : '0%'}
      />

      <KpiCard
        label="Categorías Activas"
        tone="sky"
        icon={<Layers className="w-3.5 h-3.5" />}
        value={metricasMacro?.totalCategoriasActivas || 0}
        subtitle={`Promedio: ${formatMoney(metricasMacro?.promedioGastoPorCategoria || 0, moneda)}/cat`}
      />

      <KpiCard
        label="Gasto Comprometido"
        tone="lavender"
        icon={<Lock className="w-3.5 h-3.5" />}
        value={formatMoney(metricasMacro?.totalGastoComprometido || 0, moneda)}
        subtitle={`${metricasMacro?.porcentajeComprometido || 0}% (Fijos + Préstamos)`}
      />

      <KpiCard
        label="Margen Flexible / Variable"
        tone="mint"
        icon={<Sparkles className="w-3.5 h-3.5" />}
        value={
          <span className="text-pastel-mint-fg">
            {formatMoney(metricasMacro?.totalGastoFlexible || 0, moneda)}
          </span>
        }
        subtitle={`${metricasMacro?.porcentajeFlexible || 0}% ajustable a voluntad`}
      />
    </div>
  );
}
