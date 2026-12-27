'use client';

import React from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { GastoMesFila } from './GastoMesFila';
import { GastosMesTableFooter } from './GastosMesTableFooter';

export type GastoSortField = 'concepto' | 'categoria' | 'fecha' | 'monto' | 'estado';
export type SortOrder = 'asc' | 'desc';

interface GastosMesDesktopTableProps {
  sortedGastos: any[];
  selectedGastoIds: string[];
  moneda: string;
  stats: { total: number; pagados: number; adelantados: number; pendientes: number };
  totalMonto: number;
  totalMontoUSD: number;
  sortField: GastoSortField;
  sortOrder: SortOrder;
  onSort: (field: GastoSortField) => void;
  onSelectRow: (gasto: any) => void;
  onToggleSelectGasto: (id: string, monto: number) => void;
  onCambiarEstadoItem: (id: string, nuevoEstado: string) => void;
  onClickTrash: (gasto: any) => void;
}

export function GastosMesDesktopTable({
  sortedGastos,
  selectedGastoIds,
  moneda,
  stats,
  totalMonto,
  totalMontoUSD,
  sortField,
  sortOrder,
  onSort,
  onSelectRow,
  onToggleSelectGasto,
  onCambiarEstadoItem,
  onClickTrash,
}: GastosMesDesktopTableProps) {
  const renderSortIcon = (field: GastoSortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3 h-3 opacity-40 ml-1 inline-block" />;
    }
    return sortOrder === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-primary ml-1 inline-block" />
    ) : (
      <ArrowDown className="w-3 h-3 text-primary ml-1 inline-block" />
    );
  };

  const thSortClass = (field: GastoSortField, align = '') =>
    `py-2.5 px-3 font-semibold cursor-pointer transition select-none ${align} ${
      sortField === field ? 'text-primary bg-primary-soft/50' : 'text-foreground hover:bg-muted/60'
    }`;

  return (
    <div className="hidden md:block overflow-x-auto">
      <table className="w-full text-left text-sm border-collapse">
        <thead className="bg-surface-subtle/80 text-muted-foreground text-xs font-semibold border-b border-border/70">
          <tr>
            <th scope="col" className="py-2.5 px-2.5 w-9 text-center">
              <span className="sr-only">Seleccionar</span>
            </th>
            <th scope="col" onClick={() => onSort('concepto')} className={thSortClass('concepto')}>
              <span>Concepto</span>
              {renderSortIcon('concepto')}
            </th>
            <th scope="col" onClick={() => onSort('categoria')} className={thSortClass('categoria')}>
              <span>Categoría</span>
              {renderSortIcon('categoria')}
            </th>
            <th scope="col" className="py-2.5 px-3 text-foreground font-semibold">Método</th>
            <th scope="col" onClick={() => onSort('fecha')} className={thSortClass('fecha')}>
              <span>Fecha compra</span>
              {renderSortIcon('fecha')}
            </th>
            <th scope="col" className="py-2.5 px-3 text-foreground font-semibold">Cuota</th>
            <th scope="col" onClick={() => onSort('monto')} className={thSortClass('monto', 'text-right')}>
              <span>Monto</span>
              {renderSortIcon('monto')}
            </th>
            <th scope="col" onClick={() => onSort('estado')} className={thSortClass('estado', 'text-center')}>
              <span>Estado</span>
              {renderSortIcon('estado')}
            </th>
            <th scope="col" className="py-2.5 px-3 text-right text-foreground font-semibold">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/45">
          {sortedGastos.map((gasto) => (
            <GastoMesFila
              key={gasto.id}
              gasto={gasto}
              isSelected={selectedGastoIds.includes(gasto.id)}
              moneda={moneda}
              onSelectRow={onSelectRow}
              onToggleSelectGasto={onToggleSelectGasto}
              onCambiarEstadoItem={onCambiarEstadoItem}
              onClickTrash={onClickTrash}
            />
          ))}
        </tbody>
        <GastosMesTableFooter
          stats={stats}
          totalMonto={totalMonto}
          totalMontoUSD={totalMontoUSD}
          moneda={moneda}
        />
      </table>
    </div>
  );
}
