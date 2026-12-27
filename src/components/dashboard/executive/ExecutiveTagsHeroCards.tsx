'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { StatusBadge, type PastelTone } from '@/components/common/StatusBadge';

export interface ClasificacionStats {
  id: 'FIJO' | 'PRESTAMO' | 'CUOTA' | 'VARIABLE';
  nombre: string;
  badgeLabel: string;
  total: number;
  totalPagado: number;
  totalPendiente: number;
  porcentaje: number;
  conteo: number;
  ticketPromedio: number;
  colorHex: string;
}

interface ExecutiveTagsHeroCardsProps {
  clasificaciones: ClasificacionStats[];
  filtroTagActivo: 'TODOS' | 'FIJO' | 'PRESTAMO' | 'CUOTA' | 'VARIABLE';
  onFiltroTagChange: (tag: 'TODOS' | 'FIJO' | 'PRESTAMO' | 'CUOTA' | 'VARIABLE') => void;
  moneda: string;
}

const TAG_TONES: Record<string, PastelTone> = {
  FIJO: 'sky',
  PRESTAMO: 'lavender',
  CUOTA: 'indigo',
  VARIABLE: 'mint',
};

export function ExecutiveTagsHeroCards({
  clasificaciones,
  filtroTagActivo,
  onFiltroTagChange,
  moneda,
}: ExecutiveTagsHeroCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {clasificaciones.map((tag) => {
        const isActive = filtroTagActivo === tag.id;
        return (
          <div
            key={tag.id}
            onClick={() => onFiltroTagChange(isActive ? 'TODOS' : tag.id)}
            className={`rounded-2xl p-5 border transition-all cursor-pointer flex flex-col justify-between gap-4 shadow-xs ${
              isActive
                ? 'ring-2 ring-primary/45 bg-primary-soft/45 border-primary'
                : 'bg-card border-border/80 hover:border-border hover:shadow-sm'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <StatusBadge tone={TAG_TONES[tag.id] || 'neutral'} size="sm" dot>
                  {tag.badgeLabel}
                </StatusBadge>
                <span className="text-xs money-value font-bold text-foreground">
                  {tag.porcentaje}% del total
                </span>
              </div>

              <div className="mt-3">
                <div className="text-2xl font-bold money-value text-foreground">
                  {formatMoney(tag.total, moneda)}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {tag.conteo} {tag.conteo === 1 ? 'operación' : 'operaciones'} · Promedio:{' '}
                  <span className="money-value">{formatMoney(tag.ticketPromedio, moneda)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5 pt-3 border-t border-border/50">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-pastel-mint-fg font-medium money-value">
                  Pagado: {formatMoney(tag.totalPagado, moneda)}
                </span>
                <span className="text-pastel-amber-fg font-medium money-value">
                  Pendiente: {formatMoney(tag.totalPendiente, moneda)}
                </span>
              </div>
              <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    backgroundColor: tag.colorHex || 'var(--chart-fixed)',
                    width: tag.total > 0 ? `${Math.round((tag.totalPagado / tag.total) * 100)}%` : '0%',
                  }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
