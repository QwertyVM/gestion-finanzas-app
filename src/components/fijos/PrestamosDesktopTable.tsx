'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { PrestamoFila } from './PrestamoFila';

export type PrestamoSortField = 'concepto' | 'cuota' | 'saldo';
export type SortOrder = 'asc' | 'desc';

interface PrestamosDesktopTableProps {
  sortedPrestamos: any[];
  totalCount: number;
  totalCuotasMes: number;
  totalCuotasUSD: number;
  totalSaldoPendiente: number;
  moneda: string;
  loadingAction: string | null;
  sortField: PrestamoSortField;
  sortOrder: SortOrder;
  onSort: (field: PrestamoSortField) => void;
  onEditarBase: (prestamo: any) => void;
  onEliminar: (id: string, concepto: string) => void;
}

export function PrestamosDesktopTable({
  sortedPrestamos,
  totalCount,
  totalCuotasMes,
  totalCuotasUSD,
  totalSaldoPendiente,
  moneda,
  loadingAction,
  sortField,
  sortOrder,
  onSort,
  onEditarBase,
  onEliminar,
}: PrestamosDesktopTableProps) {
  const renderSortIcon = (field: PrestamoSortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3 h-3 text-muted-foreground/50 ml-1 inline" />;
    }
    return sortOrder === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-primary ml-1 inline" />
    ) : (
      <ArrowDown className="w-3 h-3 text-primary ml-1 inline" />
    );
  };

  return (
    <div className="hidden md:block overflow-x-auto">
      <table className="w-full text-left text-sm border-collapse">
        <thead className="bg-surface-subtle/80 text-muted-foreground text-xs font-semibold border-b border-border/70 select-none">
          <tr>
            <th
              scope="col"
              onClick={() => onSort('concepto')}
              className="py-2.5 px-3 text-foreground font-semibold cursor-pointer hover:bg-muted/60 transition-colors"
            >
              <span>Banco & Concepto</span>
              {renderSortIcon('concepto')}
            </th>
            <th scope="col" className="py-2.5 px-3 text-foreground font-semibold">
              Amortización
            </th>
            <th scope="col" className="py-2.5 px-3 text-center text-foreground font-semibold">
              Tasa
            </th>
            <th
              scope="col"
              onClick={() => onSort('cuota')}
              className="py-2.5 px-3 text-right text-foreground font-semibold cursor-pointer hover:bg-muted/60 transition-colors"
            >
              <span>Cuota Mensual</span>
              {renderSortIcon('cuota')}
            </th>
            <th
              scope="col"
              onClick={() => onSort('saldo')}
              className="py-2.5 px-3 text-right text-foreground font-semibold cursor-pointer hover:bg-muted/60 transition-colors"
            >
              <span>Saldo Restante</span>
              {renderSortIcon('saldo')}
            </th>
            <th scope="col" className="py-2.5 px-3 text-right text-foreground font-semibold">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/45">
          {sortedPrestamos.map((p) => (
            <PrestamoFila
              key={p.id}
              p={p}
              moneda={moneda}
              isLoading={
                loadingAction === `cuota-${p.cuotaId}` ||
                loadingAction === `del-pres-${p.id}`
              }
              onEditarBase={onEditarBase}
              onEliminar={onEliminar}
            />
          ))}
        </tbody>
        <tfoot className="bg-surface-subtle/70 border-t border-border/70 text-xs">
          <tr>
            <td colSpan={3} className="py-2.5 px-3 text-muted-foreground text-xs font-medium">
              Total Préstamos ({totalCount} vigentes)
            </td>
            <td className="py-2.5 px-3 text-right money-value font-bold text-xs sm:text-sm text-foreground whitespace-nowrap">
              <div className="flex flex-col items-end">
                <span>{formatMoney(totalCuotasMes, moneda)}</span>
                {totalCuotasUSD > 0 && (
                  <span className="text-[11px] font-normal text-muted-foreground">
                    (incluye ${totalCuotasUSD.toFixed(2)} USD)
                  </span>
                )}
              </div>
            </td>
            <td className="py-2.5 px-3 text-right money-value font-bold text-xs sm:text-sm text-foreground whitespace-nowrap">
              {formatMoney(totalSaldoPendiente, moneda)}
            </td>
            <td className="py-2.5 px-3 text-right text-xs text-muted-foreground">
              Consolidado
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
