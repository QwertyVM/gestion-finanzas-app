'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';

interface FijosTablaFooterProps {
  totalCount: number;
  totalMonto: number;
  totalMontoUSD: number;
  moneda: string;
}

export function FijosMobileSummary({
  totalCount,
  totalMonto,
  totalMontoUSD,
  moneda,
}: FijosTablaFooterProps) {
  return (
    <div className="p-3.5 bg-surface-subtle/70 border-t border-border/70 flex items-center justify-between text-xs">
      <div className="text-[11px] text-muted-foreground">
        <span>{totalCount} costos fijos base</span>
      </div>
      <div className="text-right">
        <span className="money-value font-bold text-xs text-foreground block">
          {formatMoney(totalMonto, moneda)}
        </span>
        {totalMontoUSD > 0 && (
          <span className="text-[10px] text-muted-foreground money-value block">
            (incluye ${totalMontoUSD.toFixed(2)} USD)
          </span>
        )}
      </div>
    </div>
  );
}

export function FijosTablaFooter({
  totalCount,
  totalMonto,
  totalMontoUSD,
  moneda,
}: FijosTablaFooterProps) {
  return (
    <tfoot className="bg-surface-subtle/70 border-t border-border/70 text-xs">
      <tr>
        <td colSpan={3} className="py-2.5 px-3 text-muted-foreground text-xs font-medium">
          <span>{totalCount} costos fijos base recurrentes</span>
        </td>
        <td className="py-2.5 px-3 text-right money-value font-bold text-xs sm:text-sm text-foreground whitespace-nowrap">
          <div className="flex flex-col items-end">
            <span>{formatMoney(totalMonto, moneda)}</span>
            {totalMontoUSD > 0 && (
              <span className="text-[11px] font-normal text-muted-foreground">
                (incluye ${totalMontoUSD.toFixed(2)} USD)
              </span>
            )}
          </div>
        </td>
        <td colSpan={2} className="py-2.5 px-3 text-right text-xs text-muted-foreground">
          Total mensual consolidado
        </td>
      </tr>
    </tfoot>
  );
}
