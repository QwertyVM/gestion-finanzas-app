'use client';

import React from 'react';
import {
  formatFechaLarga,
  formatFechaRegistro,
  formatMoney,
  limpiarConceptoCuota,
} from '@/lib/utils';
import { Trash2, X } from 'lucide-react';
import { CategoriaTagBadge } from '@/components/common/CategoriaTagBadge';

interface GastosSiguienteFilaDesktopProps {
  gasto: any;
  tarjeta: any;
  moneda: string;
  isConfirming: boolean;
  onSelectRow: (gasto: any, tarjeta: any) => void;
  onRequestDelete: (id: string | null) => void;
  onConfirmDelete: (gasto: any) => void;
}

export function GastosSiguienteFilaDesktop({
  gasto: g,
  tarjeta: t,
  moneda,
  isConfirming,
  onSelectRow,
  onRequestDelete,
  onConfirmDelete,
}: GastosSiguienteFilaDesktopProps) {
  return (
    <tr
      onClick={() => onSelectRow(g, t)}
      className="hover:bg-muted/35 transition-colors cursor-pointer text-sm"
    >
      <td className="py-3 px-3.5 font-semibold text-foreground">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: t.color }} />
          <span>{t.nombre}</span>
        </div>
      </td>
      <td className="py-3 px-3.5 font-medium text-foreground">
        {limpiarConceptoCuota(g.concepto)}
      </td>
      <td className="py-3 px-3.5 whitespace-nowrap">
        <CategoriaTagBadge
          categoria={g.categoria}
          tag={g.tag}
          categoriaColor={g.categoriaColor}
        />
      </td>
      <td
        className="py-3 px-3.5 text-center text-muted-foreground whitespace-nowrap text-xs money-value"
        title={
          formatFechaLarga(g.fechaGasto || g.fechaRegistro)
            ? `Compra del ${formatFechaLarga(g.fechaGasto || g.fechaRegistro)}`
            : undefined
        }
      >
        {formatFechaRegistro(g.fechaGasto || g.fechaRegistro) || '—'}
      </td>
      <td className="py-3 px-3.5 text-center whitespace-nowrap text-muted-foreground text-xs">
        {g.totalCuotas > 1 ? `Cuota ${g.cuotaActual}/${g.totalCuotas}` : '1 cuota'}
      </td>
      <td className="py-3 px-3.5 text-right money-value whitespace-nowrap">
        {g.monedaOriginal === 'USD' ? (
          <span
            className="text-muted-foreground/70 font-normal text-xs"
            title={`Equivalente al TC ${g.tipoCambio || 4.0}`}
          >
            ≈ {formatMoney(g.monto, moneda)}
          </span>
        ) : (
          <span className="font-semibold text-foreground">{formatMoney(g.monto, moneda)}</span>
        )}
      </td>
      <td className="py-3 px-3.5 text-right money-value whitespace-nowrap">
        {g.monedaOriginal === 'USD' ? (
          <span className="font-semibold text-foreground">
            $
            {(g.montoOriginal != null ? g.montoOriginal : g.monto / (g.tipoCambio || 4.0)).toFixed(
              2
            )}
          </span>
        ) : (
          <span className="text-muted-foreground/40 font-normal">—</span>
        )}
      </td>
      <td
        className="py-3 px-3.5 text-center whitespace-nowrap"
        onClick={(e) => e.stopPropagation()}
      >
        {isConfirming ? (
          <div className="inline-flex items-center gap-1.5 bg-pastel-rose-bg border border-pastel-rose-border rounded-lg px-2 py-1 text-xs animate-in fade-in">
            <span className="font-semibold text-pastel-rose-fg text-[11px]">¿Borrar?</span>
            <button
              type="button"
              onClick={() => {
                onRequestDelete(null);
                onConfirmDelete(g);
              }}
              className="px-1.5 py-0.5 rounded bg-destructive text-destructive-foreground font-bold text-[11px] hover:opacity-90 transition cursor-pointer"
            >
              Sí
            </button>
            <button
              type="button"
              onClick={() => onRequestDelete(null)}
              className="p-0.5 text-muted-foreground hover:text-foreground rounded transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onRequestDelete(g.id)}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-pastel-rose-fg hover:bg-pastel-rose-bg transition cursor-pointer"
            title="Eliminar gasto"
            aria-label={`Eliminar ${g.concepto}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </td>
    </tr>
  );
}
