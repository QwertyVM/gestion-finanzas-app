'use client';

import React, { useState, useMemo } from 'react';
import type { CategoriaAnalisisItem } from '@/lib/finanzas-service';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { TableShell } from '@/components/common/TableShell';
import {
  ExecutiveCategoriasMatrixDesktopRow,
  ExecutiveCategoriasMatrixMobileItem,
} from './ExecutiveCategoriasMatrixRow';

interface ExecutiveCategoriasMatrixProps {
  categorias: CategoriaAnalisisItem[];
  selectedCategoriaId: string | null;
  onSelectCategoria: (id: string | null) => void;
  moneda: string;
}

type SortCol =
  | 'nombre'
  | 'fijo'
  | 'prestamos'
  | 'cuotas'
  | 'variables'
  | 'totalMonto'
  | 'porcentaje'
  | 'porcentajePagado';

const COLUMNS: Array<{ id: SortCol; label: string; align: 'left' | 'right' | 'center' }> = [
  { id: 'nombre', label: 'Categoría', align: 'left' },
  { id: 'fijo', label: 'Fijos', align: 'right' },
  { id: 'prestamos', label: 'Préstamos', align: 'right' },
  { id: 'cuotas', label: 'Cuotas', align: 'right' },
  { id: 'variables', label: 'Variables', align: 'right' },
  { id: 'totalMonto', label: 'Total Mes', align: 'right' },
  { id: 'porcentaje', label: '% Mes', align: 'right' },
  { id: 'porcentajePagado', label: '% Pagado', align: 'center' },
];

export function ExecutiveCategoriasMatrix({
  categorias,
  selectedCategoriaId,
  onSelectCategoria,
  moneda,
}: ExecutiveCategoriasMatrixProps) {
  const [sortCol, setSortCol] = useState<SortCol>('totalMonto');
  const [sortAsc, setSortAsc] = useState(false);

  const handleSort = (col: SortCol) => {
    if (sortCol === col) {
      setSortAsc((prev) => !prev);
    } else {
      setSortCol(col);
      setSortAsc(col === 'nombre');
    }
  };

  const categoriasOrdenadas = useMemo(() => {
    const getNumeric = (c: CategoriaAnalisisItem, col: Exclude<SortCol, 'nombre'>) => {
      if (col === 'fijo') return c.desgloseClasificacion.fijo;
      if (col === 'prestamos') return c.desgloseClasificacion.prestamos;
      if (col === 'cuotas') return c.desgloseClasificacion.cuotas;
      if (col === 'variables') return c.desgloseClasificacion.variables;
      return c[col];
    };

    return [...categorias].sort((a, b) => {
      if (sortCol === 'nombre') {
        return sortAsc
          ? a.nombre.localeCompare(b.nombre, 'es')
          : b.nombre.localeCompare(a.nombre, 'es');
      }
      const diff = getNumeric(a, sortCol) - getNumeric(b, sortCol);
      return sortAsc ? diff : -diff;
    });
  }, [categorias, sortCol, sortAsc]);

  const renderSortIcon = (col: SortCol) => {
    if (sortCol !== col) {
      return (
        <ArrowUpDown className="w-3 h-3 text-muted-foreground/40 opacity-0 group-hover/col:opacity-100 transition-opacity" />
      );
    }
    return sortAsc ? (
      <ArrowUp className="w-3 h-3 text-primary" />
    ) : (
      <ArrowDown className="w-3 h-3 text-primary" />
    );
  };

  return (
    <TableShell
      header={
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Matriz Comparativa de Categorías
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Haz clic en las cabeceras para ordenar por cualquier columna.
            </p>
          </div>
          <span className="text-[11px] text-muted-foreground font-medium hidden sm:inline">
            {categorias.length} categorías registradas
          </span>
        </div>
      }
    >
      <div className="md:hidden divide-y divide-border/50 p-2">
        {categoriasOrdenadas.map((c) => (
          <ExecutiveCategoriasMatrixMobileItem
            key={`mob-cat-${c.id}`}
            categoria={c}
            isSelected={c.id === selectedCategoriaId}
            moneda={moneda}
            onSelect={onSelectCategoria}
          />
        ))}
      </div>

      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead className="bg-muted/35 text-muted-foreground text-xs font-semibold border-b border-border/70 select-none">
            <tr>
              {COLUMNS.map((col) => (
                <th
                  key={col.id}
                  scope="col"
                  onClick={() => handleSort(col.id)}
                  className={`py-2.5 px-3 font-semibold cursor-pointer group/col hover:text-foreground ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                  }`}
                >
                  <div
                    className={`flex items-center gap-1.5 ${
                      col.align === 'right'
                        ? 'justify-end'
                        : col.align === 'center'
                          ? 'justify-center'
                          : 'justify-start'
                    }`}
                  >
                    <span>{col.label}</span>
                    {renderSortIcon(col.id)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/45">
            {categoriasOrdenadas.map((c) => (
              <ExecutiveCategoriasMatrixDesktopRow
                key={c.id}
                categoria={c}
                isSelected={c.id === selectedCategoriaId}
                moneda={moneda}
                onSelect={onSelectCategoria}
              />
            ))}
          </tbody>
        </table>
      </div>
    </TableShell>
  );
}
