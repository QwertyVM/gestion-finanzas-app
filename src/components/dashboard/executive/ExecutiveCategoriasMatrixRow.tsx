'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import type { CategoriaAnalisisItem } from '@/lib/finanzas-service';
import { StatusBadge } from '@/components/common/StatusBadge';

interface ExecutiveCategoriasMatrixRowProps {
  categoria: CategoriaAnalisisItem;
  isSelected: boolean;
  moneda: string;
  onSelect: (id: string | null) => void;
}

export function ExecutiveCategoriasMatrixMobileItem({
  categoria: c,
  isSelected,
  moneda,
  onSelect,
}: ExecutiveCategoriasMatrixRowProps) {
  return (
    <div
      onClick={() => onSelect(isSelected ? null : c.id)}
      className={`p-3.5 space-y-2 transition cursor-pointer rounded-xl ${
        isSelected ? 'bg-primary-soft/70 ring-1 ring-primary/30' : 'hover:bg-muted/30'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: c.color }}
          />
          <span className="font-semibold text-foreground text-xs truncate">{c.nombre}</span>
        </div>
        <div className="text-right shrink-0">
          <span className="money-value font-bold text-xs text-foreground block">
            {formatMoney(c.totalMonto, moneda)}
          </span>
          <span className="text-[10px] text-muted-foreground block money-value">
            {c.porcentaje}% del mes
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1.5 border-t border-border/40 gap-2">
        <div className="flex items-center gap-2 text-[10px] flex-wrap">
          {c.desgloseClasificacion.fijo > 0 && (
            <span>Fijos: {formatMoney(c.desgloseClasificacion.fijo, moneda)}</span>
          )}
          {c.desgloseClasificacion.cuotas > 0 && (
            <span>Cuotas: {formatMoney(c.desgloseClasificacion.cuotas, moneda)}</span>
          )}
          {c.desgloseClasificacion.variables > 0 && (
            <span>Var: {formatMoney(c.desgloseClasificacion.variables, moneda)}</span>
          )}
        </div>
        <StatusBadge tone="mint" size="xs" className="money-value shrink-0">
          {c.porcentajePagado}% pag.
        </StatusBadge>
      </div>
    </div>
  );
}

export function ExecutiveCategoriasMatrixDesktopRow({
  categoria: c,
  isSelected,
  moneda,
  onSelect,
}: ExecutiveCategoriasMatrixRowProps) {
  return (
    <tr
      onClick={() => onSelect(isSelected ? null : c.id)}
      className={`transition-colors cursor-pointer text-sm ${
        isSelected ? 'bg-primary-soft/60 font-medium' : 'hover:bg-muted/35'
      }`}
    >
      <td className="py-2.5 px-3.5">
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: c.color }}
          />
          <span className="font-semibold text-foreground text-xs sm:text-sm">{c.nombre}</span>
        </div>
      </td>
      <td className="py-2.5 px-3 text-right money-value text-muted-foreground text-xs">
        {c.desgloseClasificacion.fijo > 0 ? formatMoney(c.desgloseClasificacion.fijo, moneda) : '—'}
      </td>
      <td className="py-2.5 px-3 text-right money-value text-muted-foreground text-xs">
        {c.desgloseClasificacion.prestamos > 0
          ? formatMoney(c.desgloseClasificacion.prestamos, moneda)
          : '—'}
      </td>
      <td className="py-2.5 px-3 text-right money-value text-muted-foreground text-xs">
        {c.desgloseClasificacion.cuotas > 0
          ? formatMoney(c.desgloseClasificacion.cuotas, moneda)
          : '—'}
      </td>
      <td className="py-2.5 px-3 text-right money-value text-muted-foreground text-xs">
        {c.desgloseClasificacion.variables > 0
          ? formatMoney(c.desgloseClasificacion.variables, moneda)
          : '—'}
      </td>
      <td className="py-2.5 px-3 text-right money-value font-bold text-foreground">
        {formatMoney(c.totalMonto, moneda)}
      </td>
      <td className="py-2.5 px-3 text-right money-value font-medium text-foreground text-xs">
        {c.porcentaje}%
      </td>
      <td className="py-2.5 px-3.5 text-center">
        <StatusBadge tone="mint" size="xs" className="money-value">
          {c.porcentajePagado}%
        </StatusBadge>
      </td>
    </tr>
  );
}
