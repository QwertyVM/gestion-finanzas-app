'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import type { CategoriaAnalisisItem } from '@/lib/finanzas-service';
import { StatusBadge, type PastelTone } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { ReceiptText } from 'lucide-react';

interface ExecutiveCategoriaDetailItemsProps {
  items: CategoriaAnalisisItem['items'];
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

export function ExecutiveCategoriaDetailItems({ items, moneda }: ExecutiveCategoriaDetailItemsProps) {
  if (!items || items.length === 0) {
    return (
      <EmptyState
        icon={<ReceiptText className="w-5 h-5" />}
        tone="neutral"
        title="Sin transacciones"
        description="Esta categoría no tiene egresos registrados en el periodo."
      />
    );
  }

  return (
    <>
      {/* Móvil: Tarjetas táctiles */}
      <div className="md:hidden divide-y divide-border/50">
        {items.map((item) => (
          <div key={`mob-cat-item-${item.id}`} className="p-3 space-y-1.5 hover:bg-muted/25 transition">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                  <StatusBadge tone={CLASIF_TONE[item.clasificacion] || 'mint'} size="xs" dot>
                    {item.badgeLabel}
                  </StatusBadge>
                  <span className="text-[10px] text-muted-foreground truncate">
                    {item.tarjetaNombre ? `Tarjeta · ${item.tarjetaNombre}` : 'Fin de mes'}
                  </span>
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

      {/* Desktop: Tabla estructurada */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-surface-subtle/80 text-muted-foreground text-[11px] border-b border-border/70">
            <tr>
              <th scope="col" className="py-2.5 px-3 font-semibold">Clasificación</th>
              <th scope="col" className="py-2.5 px-3 font-semibold">Concepto</th>
              <th scope="col" className="py-2.5 px-3 font-semibold">Detalle</th>
              <th scope="col" className="py-2.5 px-3 text-right font-semibold">Monto</th>
              <th scope="col" className="py-2.5 px-3 text-center font-semibold">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/45">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-muted/30 transition">
                <td className="py-2.5 px-3 whitespace-nowrap">
                  <StatusBadge tone={CLASIF_TONE[item.clasificacion] || 'mint'} size="xs" dot>
                    {item.badgeLabel}
                  </StatusBadge>
                </td>
                <td className="py-2.5 px-3">
                  <div className="font-semibold text-foreground text-xs flex items-center gap-1.5">
                    <span>{item.concepto}</span>
                    {item.tag && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-subtle text-muted-foreground border border-border/60 font-medium">
                        #{item.tag}
                      </span>
                    )}
                  </div>
                  {item.subtexto && (
                    <div className="text-[11px] text-muted-foreground">{item.subtexto}</div>
                  )}
                </td>
                <td className="py-2.5 px-3 text-muted-foreground whitespace-nowrap">
                  {item.tarjetaNombre ? `Tarjeta · ${item.tarjetaNombre}` : 'Fin de mes'}
                </td>
                <td className="py-2.5 px-3 text-right money-value font-bold text-foreground whitespace-nowrap">
                  {formatMoney(item.monto, moneda)}
                </td>
                <td className="py-2.5 px-3 text-center whitespace-nowrap">
                  <StatusBadge tone={getStatusTone(item.estado)} size="xs" dot>
                    {getStatusLabel(item.estado)}
                  </StatusBadge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
