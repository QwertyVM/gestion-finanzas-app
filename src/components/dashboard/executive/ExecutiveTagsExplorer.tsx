'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge, type PastelTone } from '@/components/common/StatusBadge';
import { SegmentedTabs, type SegmentedTabItem } from '@/components/common/SegmentedTabs';
import { EmptyState } from '@/components/common/EmptyState';
import { Tag } from 'lucide-react';
import { ExecutiveTagsTable } from './ExecutiveTagsTable';

export interface EgresoItemTag {
  id: string;
  concepto: string;
  subtexto?: string | null;
  monto: number;
  clasificacion: string;
  badgeLabel: string;
  categoria: string;
  categoriaColor: string;
  estado: string;
  tag?: string | null;
  tarjetaId?: string | null;
}

type FiltroTag = 'TODOS' | 'FIJO' | 'PRESTAMO' | 'CUOTA' | 'VARIABLE';

interface ExecutiveTagsExplorerProps {
  egresos: EgresoItemTag[];
  filtroTagActivo: FiltroTag;
  onFiltroTagChange: (tag: FiltroTag) => void;
  totalEgresosCount: number;
  moneda: string;
}

const CLASIF_TONE: Record<string, PastelTone> = {
  FIJO: 'sky',
  PRESTAMO: 'lavender',
  CUOTA: 'indigo',
  VARIABLE: 'mint',
};

const getStatusTone = (estado: string): PastelTone => {
  if (estado === 'PAGADO') return 'mint';
  if (estado === 'ADELANTADO') return 'indigo';
  return 'amber';
};

const getStatusLabel = (estado: string) => {
  if (estado === 'PAGADO') return 'Pagado';
  if (estado === 'ADELANTADO') return 'Adelantado';
  return 'Pendiente';
};

export function ExecutiveTagsExplorer({
  egresos,
  filtroTagActivo,
  onFiltroTagChange,
  totalEgresosCount,
  moneda,
}: ExecutiveTagsExplorerProps) {
  const filterTabs: SegmentedTabItem<FiltroTag>[] = [
    { id: 'TODOS', label: `Todos (${totalEgresosCount})` },
    { id: 'FIJO', label: 'Fijos' },
    { id: 'PRESTAMO', label: 'Préstamos' },
    { id: 'CUOTA', label: 'Cuotas' },
    { id: 'VARIABLE', label: 'Variables' },
  ];

  const getTone = (clasif: string): PastelTone => CLASIF_TONE[clasif] || 'mint';

  return (
    <SurfaceCard padding="md" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Explorador de Transacciones por Tag
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Filtra al instante tus egresos según su clasificación técnica.
          </p>
        </div>

        <SegmentedTabs
          items={filterTabs}
          value={filtroTagActivo}
          onChange={onFiltroTagChange}
          size="sm"
          ariaLabel="Filtrar transacciones por tag"
        />
      </div>

      {egresos.length === 0 ? (
        <EmptyState
          icon={<Tag className="w-5 h-5" />}
          tone="neutral"
          title="Sin transacciones en este filtro"
          description="Prueba seleccionando otro tag o quitando el filtro de tarjeta."
        />
      ) : (
        <>
          {/* Móvil: Lista de egresos por tag */}
          <div className="md:hidden divide-y divide-border/50">
            {egresos.map((item) => (
              <div key={`mob-tag-item-${item.id}`} className="p-3 space-y-1.5 hover:bg-muted/25 transition">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                      <StatusBadge tone={getTone(item.clasificacion)} size="xs" dot>
                        {item.badgeLabel}
                      </StatusBadge>
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground truncate">
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.categoriaColor || 'var(--chart-fixed)' }}
                        />
                        <span className="truncate">{item.categoria}</span>
                      </div>
                    </div>
                    <h4 className="font-semibold text-xs text-foreground truncate">{item.concepto}</h4>
                    {item.subtexto && (
                      <div className="text-[11px] text-muted-foreground truncate">{item.subtexto}</div>
                    )}
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <span className="money-value font-bold text-xs text-foreground block">
                      {formatMoney(item.monto, moneda)}
                    </span>
                    <StatusBadge tone={getStatusTone(item.estado)} size="xs" dot>
                      {getStatusLabel(item.estado)}
                    </StatusBadge>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <ExecutiveTagsTable egresos={egresos} moneda={moneda} getTone={getTone} />
        </>
      )}
    </SurfaceCard>
  );
}
