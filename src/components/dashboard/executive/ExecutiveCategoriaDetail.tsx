'use client';

import React from 'react';
import { X } from 'lucide-react';
import { formatMoney } from '@/lib/utils';
import type { CategoriaAnalisisItem } from '@/lib/finanzas-service';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ExecutiveIconHelper } from './ExecutiveIconHelper';
import { ExecutiveCategoriaDetailItems } from './ExecutiveCategoriaDetailItems';

interface ExecutiveCategoriaDetailProps {
  categoria: CategoriaAnalisisItem;
  onClose: () => void;
  moneda: string;
}

export function ExecutiveCategoriaDetail({
  categoria,
  onClose,
  moneda,
}: ExecutiveCategoriaDetailProps) {
  return (
    <SurfaceCard
      padding="md"
      className="mt-4 border-primary/40 shadow-sm space-y-4 animate-in fade-in duration-200"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-3">
        <div className="flex items-center gap-2.5">
          <span
            className="p-2 rounded-xl bg-surface-subtle border border-border/70 shadow-2xs shrink-0"
            style={{ color: categoria.color || 'var(--primary)' }}
          >
            <ExecutiveIconHelper name={categoria.icono} className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2 flex-wrap">
              <span>Detalle de {categoria.nombre}</span>
              <StatusBadge tone="neutral" size="xs" className="money-value">
                {categoria.conteoItems} items
              </StatusBadge>
            </h3>
            <p className="text-xs text-muted-foreground">
              Total:{' '}
              <span className="money-value font-bold text-foreground">
                {formatMoney(categoria.totalMonto, moneda)}
              </span>{' '}
              · ({categoria.porcentaje}% del mes)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn-secondary px-3 py-1.5 self-start sm:self-auto"
        >
          <X className="w-3.5 h-3.5" />
          <span>Cerrar filtro</span>
        </button>
      </div>

      {categoria.minitags && categoria.minitags.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap p-2.5 rounded-xl bg-surface-subtle border border-border/60 text-xs">
          <span className="text-[11px] font-semibold text-muted-foreground mr-1">Minitags:</span>
          {categoria.minitags.map((m) => (
            <span
              key={m.tag}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium bg-card border border-border/70 text-foreground"
            >
              <span>#{m.tag}</span>
              <span className="text-[10px] money-value text-muted-foreground">
                ({formatMoney(m.totalMonto, moneda)})
              </span>
            </span>
          ))}
        </div>
      )}

      <ExecutiveCategoriaDetailItems items={categoria.items} moneda={moneda} />
    </SurfaceCard>
  );
}
