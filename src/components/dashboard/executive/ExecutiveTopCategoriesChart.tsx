'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { Tag } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { EmptyState } from '@/components/common/EmptyState';

interface TopCategoriaItem {
  id: string;
  nombre: string;
  color: string;
  totalMonto: number;
  porcentaje: number;
  conteoItems: number;
}

interface ExecutiveTopCategoriesChartProps {
  categorias: TopCategoriaItem[];
  moneda: string;
}

export function ExecutiveTopCategoriesChart({
  categorias,
  moneda,
}: ExecutiveTopCategoriesChartProps) {
  const maxMonto = categorias.length > 0 ? Math.max(...categorias.map((c) => c.totalMonto)) : 1;

  return (
    <SurfaceCard padding="md" className="lg:col-span-5 space-y-4 flex flex-col justify-between">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Tag className="w-3.5 h-3.5 text-primary" />
          <span>Top Categorías del Mes</span>
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Dónde se concentra el mayor volumen de egresos.
        </p>
      </div>

      {categorias.length === 0 ? (
        <EmptyState
          icon={<Tag className="w-5 h-5" />}
          tone="sky"
          title="Sin categorías con egresos"
          description="Registra tus gastos del mes para visualizar las categorías principales."
        />
      ) : (
        <div className="space-y-3 pt-1">
          {categorias.map((cat) => {
            const barWidth = maxMonto > 0 ? Math.max(4, Math.round((cat.totalMonto / maxMonto) * 100)) : 0;
            return (
              <div key={cat.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color || 'var(--chart-fixed)' }}
                    />
                    <span className="font-medium text-foreground truncate">{cat.nombre}</span>
                    <span className="text-[10px] text-muted-foreground shrink-0">
                      ({cat.conteoItems})
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5 shrink-0 money-value">
                    <span className="font-semibold text-foreground">
                      {formatMoney(cat.totalMonto, moneda)}
                    </span>
                    <span className="text-[10px] text-muted-foreground w-10 text-right">
                      {cat.porcentaje}%
                    </span>
                  </div>
                </div>
                <div className="w-full h-2 bg-muted/75 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${barWidth}%`,
                      backgroundColor: cat.color || 'var(--chart-fixed)',
                      opacity: 0.85,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </SurfaceCard>
  );
}
