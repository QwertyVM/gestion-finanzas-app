'use client';

import React from 'react';
import { formatMoney, formatPeriodoLabel } from '@/lib/utils';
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
  const progreso =
    p.progresoPorcentaje ??
    Math.min(100, Math.round(((p.cuotasPagadas ?? p.cuotaActual ?? 1) / (p.cuotasTotales || 1)) * 100));
  const esCompletado = progreso >= 100;
  const isUSD = p.monedaOriginal === 'USD';
  const cuotaUSD = p.montoOriginal != null ? p.montoOriginal : p.montoCuota / (p.tipoCambio || 4.0);
  const cuotasPagadas = p.cuotasPagadas ?? Math.max(0, (p.cuotaActual || 1) - 1);
  const saldoPendiente =
    p.saldoPendiente ?? Math.max(0, ((p.cuotasTotales || 1) - cuotasPagadas) * (p.montoCuota || 0));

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
              Liquidado
            </StatusBadge>
          )}
        </div>
        <div className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1.5 flex-wrap">
          <span>Débito en cuenta {p.banco}</span>
          {p.periodoFin && (
            <>
              <span>·</span>
              <span className="capitalize">Fin {formatPeriodoLabel(p.periodoFin)}</span>
            </>
          )}
        </div>
      </td>

      {/* 2. Progreso de Amortización */}
      <td className="py-2.5 px-3">
        <div className="w-36 space-y-1">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="font-semibold text-foreground money-value">
              {cuotasPagadas}/{p.cuotasTotales} pagadas
            </span>
            <span className={`font-semibold money-value ${esCompletado ? 'text-pastel-mint-fg' : 'text-foreground'}`}>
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
        <span className="px-1.5 py-0.5 rounded-lg bg-muted/60 font-medium">
          {p.tasaInteresAnual}% TEA
        </span>
      </td>

      {/* 4. Cuota Mensual */}
      <td className="py-2.5 px-3 text-right money-value text-xs sm:text-sm whitespace-nowrap">
        {isUSD ? (
          <div>
            <div className="font-semibold text-foreground flex items-center justify-end gap-1">
              <span>${cuotaUSD.toFixed(2)}</span>
              <StatusBadge tone="sky" size="xs">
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

      {/* 5. Saldo Restante */}
      <td className="py-2.5 px-3 text-right money-value whitespace-nowrap">
        <div className="font-semibold text-foreground text-xs sm:text-sm">
          {formatMoney(saldoPendiente, moneda)}
        </div>
        {p.montoTotal > 0 && (
          <div className="text-[10px] text-muted-foreground">
            Orig: {formatMoney(p.montoTotal, moneda)}
          </div>
        )}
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
