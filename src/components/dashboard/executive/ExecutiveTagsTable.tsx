'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { StatusBadge, type PastelTone } from '@/components/common/StatusBadge';
import type { EgresoItemTag } from './ExecutiveTagsExplorer';

interface ExecutiveTagsTableProps {
  egresos: EgresoItemTag[];
  moneda: string;
  getTone: (clasif: string) => PastelTone;
}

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

export function ExecutiveTagsTable({ egresos, moneda, getTone }: ExecutiveTagsTableProps) {
  return (
    <div className="hidden md:block overflow-x-auto">
      <table className="w-full text-left text-xs border-collapse">
        <thead className="bg-surface-subtle/80 text-muted-foreground text-[11px] border-b border-border/70">
          <tr>
            <th scope="col" className="py-2.5 px-3 font-semibold">Tag</th>
            <th scope="col" className="py-2.5 px-3 font-semibold">Categoría</th>
            <th scope="col" className="py-2.5 px-3 font-semibold">Concepto</th>
            <th scope="col" className="py-2.5 px-3 text-right font-semibold">Monto</th>
            <th scope="col" className="py-2.5 px-3 text-center font-semibold">Estado</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/45">
          {egresos.map((item) => (
            <tr key={item.id} className="hover:bg-muted/30 transition">
              <td className="py-2.5 px-3 whitespace-nowrap">
                <StatusBadge tone={getTone(item.clasificacion)} size="xs" dot>
                  {item.badgeLabel}
                </StatusBadge>
              </td>
              <td className="py-2.5 px-3 whitespace-nowrap">
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: item.categoriaColor || 'var(--chart-fixed)' }}
                  />
                  <span className="font-medium text-foreground">{item.categoria}</span>
                </div>
              </td>
              <td className="py-2.5 px-3">
                <div className="font-semibold text-foreground text-xs">{item.concepto}</div>
                {item.subtexto && (
                  <div className="text-[11px] text-muted-foreground">{item.subtexto}</div>
                )}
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
  );
}
