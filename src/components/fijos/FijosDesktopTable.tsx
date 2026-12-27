'use client';

import React from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { FijoFila } from './FijoFila';
import { FijosTablaFooter } from './FijosTablaFooter';

export type FijoSortField = 'concepto' | 'dia' | 'monto';
export type SortOrder = 'asc' | 'desc';

interface FijosDesktopTableProps {
  sortedFijos: any[];
  totalCount: number;
  totalMonto: number;
  totalMontoUSD: number;
  tarjetas: any[];
  moneda: string;
  loadingAction: string | null;
  sortField: FijoSortField;
  sortOrder: SortOrder;
  onSort: (field: FijoSortField) => void;
  onCambiarMetodoPago: (costoFijoId: string, nuevoMetodo: string, tarjetaId: string | null) => void;
  onEditarBase: (cf: any) => void;
  onEliminar: (id: string, concepto: string) => void;
}

export function FijosDesktopTable({
  sortedFijos,
  totalCount,
  totalMonto,
  totalMontoUSD,
  tarjetas,
  moneda,
  loadingAction,
  sortField,
  sortOrder,
  onSort,
  onCambiarMetodoPago,
  onEditarBase,
  onEliminar,
}: FijosDesktopTableProps) {
  const renderSortIcon = (field: FijoSortField) => {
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
              <span>Concepto</span>
              {renderSortIcon('concepto')}
            </th>
            <th scope="col" className="py-2.5 px-3 text-foreground font-semibold">
              Categoría
            </th>
            <th
              scope="col"
              onClick={() => onSort('dia')}
              className="py-2.5 px-3 text-foreground font-semibold cursor-pointer hover:bg-muted/60 transition-colors"
            >
              <span>Vencimiento</span>
              {renderSortIcon('dia')}
            </th>
            <th
              scope="col"
              onClick={() => onSort('monto')}
              className="py-2.5 px-3 text-right text-foreground font-semibold cursor-pointer hover:bg-muted/60 transition-colors"
            >
              <span>Monto Base</span>
              {renderSortIcon('monto')}
            </th>
            <th scope="col" className="py-2.5 px-3 text-foreground font-semibold">
              Forma de Pago Base
            </th>
            <th scope="col" className="py-2.5 px-3 text-right text-foreground font-semibold">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/45">
          {sortedFijos.map((cf) => (
            <FijoFila
              key={cf.id}
              cf={cf}
              tarjetas={tarjetas}
              moneda={moneda}
              isLoading={loadingAction === `fijo-${cf.id}`}
              onEditarBase={onEditarBase}
              onCambiarMetodoPago={onCambiarMetodoPago}
              onEliminar={onEliminar}
            />
          ))}
        </tbody>
        <FijosTablaFooter
          totalCount={totalCount}
          totalMonto={totalMonto}
          totalMontoUSD={totalMontoUSD}
          moneda={moneda}
        />
      </table>
    </div>
  );
}
