'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';

interface GastosMesTableFooterProps {
  stats: { total: number; pagados: number; adelantados: number; pendientes: number };
  totalMonto: number;
  totalMontoUSD: number;
  moneda: string;
}

export function GastosMesMobileSummary({
  stats,
  totalMonto,
  moneda,
}: Omit<GastosMesTableFooterProps, 'totalMontoUSD'>) {
  return (
    <div className="p-3.5 bg-surface-subtle/70 border-t border-border/70 flex items-center justify-between text-xs">
      <div className="text-[11px] text-muted-foreground">
        <span>{stats.total} gastos</span>
        <span className="mx-1 opacity-40">·</span>
        <span className="text-pastel-mint-fg font-semibold">{stats.pagados} pag.</span>
        <span className="mx-1 opacity-40">·</span>
        <span className="text-pastel-amber-fg font-semibold">{stats.pendientes} pend.</span>
      </div>
      <div className="money-value font-bold text-xs text-foreground">
        {formatMoney(totalMonto, moneda)}
      </div>
    </div>
  );
}

export function GastosMesTableFooter({
  stats,
  totalMonto,
  totalMontoUSD,
  moneda,
}: GastosMesTableFooterProps) {
  return (
    <tfoot className="bg-surface-subtle/70 border-t border-border/70 text-xs">
      <tr>
        <td colSpan={6} className="py-2.5 px-3 text-muted-foreground text-xs">
          <span>{stats.total} gastos</span>
          <span className="mx-1.5 opacity-40">·</span>
          <span className="text-pastel-mint-fg font-semibold">{stats.pagados} pagados</span>
          {stats.adelantados > 0 && (
            <>
              <span className="mx-1.5 opacity-40">·</span>
              <span className="text-pastel-lavender-fg font-semibold">
                {stats.adelantados} adelantados
              </span>
            </>
          )}
          <span className="mx-1.5 opacity-40">·</span>
          <span className="text-pastel-amber-fg font-semibold">{stats.pendientes} pendientes</span>
        </td>
        <td className="py-2.5 px-3 text-right money-value font-bold text-xs sm:text-sm text-foreground whitespace-nowrap">
          {formatMoney(totalMonto, moneda)}
          {totalMontoUSD > 0 && (
            <span className="block text-[10px] text-muted-foreground font-normal">
              (incluye ${totalMontoUSD.toFixed(2)} USD)
            </span>
          )}
        </td>
        <td colSpan={2} />
      </tr>
    </tfoot>
  );
}
