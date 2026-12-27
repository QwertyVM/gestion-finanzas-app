'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PrestamoAcciones } from './PrestamoAcciones';

interface PrestamoFilaProps {
  p: any;
  moneda: string;
  isLoading: boolean;
  onEditarBase: (prestamo: any) => void;
  onEliminar: (id: string, concepto: string) => void;
}

export function PrestamoFila({
  p,
  moneda,
  isLoading,
  onEditarBase,
  onEliminar,
}: PrestamoFilaProps) {
  const progreso = Math.round(((p.cuotaActual || 1) / (p.cuotasTotales || 1)) * 100);
  const esCompletado = progreso >= 100;
  const isUSD = p.monedaOriginal === 'USD';
  const cuotaUSD = p.montoOriginal != null ? p.montoOriginal : (p.montoCuota / (p.tipoCambio || 4.0));

  return (
    <tr
      onClick={() => onEditarBase(p)}
      className="hover:bg-muted/40 transition-colors cursor-pointer group"
      title="Clic para editar condiciones base del préstamo"
    >
      {/* 1. Concepto y Banco */}
      <td className="py-2.5 px-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          <StatusBadge tone="lavender" size="xs">
            {p.banco}
          </StatusBadge>
          <span
            className="font-medium text-foreground text-xs sm:text-sm truncate max-w-[200px] group-hover:text-primary transition-colors"
            title={p.concepto}
          >
            {p.concepto}
          </span>
          {esCompletado && (
            <StatusBadge tone="mint" size="xs">
              Pagado 100%
            </StatusBadge>
          )}
        </div>
        <div className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1.5 flex-wrap">
          <span>Día de pago {p.diaPago}</span>
          <span>·</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-muted/60 text-muted-foreground font-medium">
            Débito en cuenta {p.banco}
          </span>
        </div>
      </td>

      {/* 2. Progreso de Amortización */}
      <td className="py-2.5 px-3">
        <div className="w-32 space-y-1">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="font-semibold text-foreground">
              Cuota {p.cuotaActual} de {p.cuotasTotales}
            </span>
            <span className={`font-semibold ${esCompletado ? 'text-pastel-mint-fg' : 'text-foreground'}`}>
              {progreso}%
            </span>
          </div>
          <div className="w-full bg-muted/80 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                esCompletado ? 'bg-pastel-mint-fg' : 'bg-pastel-lavender-fg'
              }`}
              style={{ width: `${Math.min(progreso, 100)}%` }}
            />
          </div>
        </div>
      </td>

      {/* 3. TEA % */}
      <td className="py-2.5 px-3 text-center text-muted-foreground whitespace-nowrap text-xs money-value">
        <span className="px-1.5 py-0.5 rounded bg-muted/50 font-medium">
          {p.tasaInteresAnual}% TEA
        </span>
      </td>

      {/* 4. Cuota Base Unificada (Soles / USD) */}
      <td className="py-2.5 px-3 text-right money-value text-xs sm:text-sm whitespace-nowrap">
        {isUSD ? (
          <div>
            <div className="font-semibold text-foreground flex items-center justify-end gap-1">
              <span>${cuotaUSD.toFixed(2)}</span>
              <StatusBadge tone="mint" size="xs">
                USD
              </StatusBadge>
            </div>
            <div className="text-[11px] text-muted-foreground font-normal">
              ≈ {formatMoney(p.montoCuota, moneda)}
            </div>
          </div>
        ) : (
          <div className="font-semibold text-foreground">
            {formatMoney(p.montoCuota, moneda)}
          </div>
        )}
      </td>

      {/* 5. Total Préstamo */}
      <td className="py-2.5 px-3 text-right money-value text-muted-foreground text-xs whitespace-nowrap">
        {p.montoTotal ? formatMoney(p.montoTotal, moneda) : '—'}
      </td>

      {/* 6. Acciones */}
      <td className="py-2.5 px-3 text-right" onClick={(e) => e.stopPropagation()}>
        <PrestamoAcciones
          prestamoId={p.id}
          conceptoCompleto={`${p.banco} - ${p.concepto}`}
          isLoading={isLoading}
          onEditarBase={() => onEditarBase(p)}
          onEliminar={onEliminar}
        />
      </td>
    </tr>
  );
}
