'use client';

import React from 'react';
import { formatMoney, limpiarConceptoCuota } from '@/lib/utils';
import { DetalleItemData } from '@/components/modals/ModalDetalleGasto';
import { StatusBadge } from '@/components/common/StatusBadge';
import { CuotaTarjetaAcciones } from './CuotaTarjetaAcciones';

interface CuotaTarjetaFilaProps {
  c: any;
  moneda: string;
  isLoading: boolean;
  onSelect: (item: DetalleItemData) => void;
  onToggleEstado: (gastoId: string, nuevoEstado: string) => void;
}

export function CuotaTarjetaFila({
  c,
  moneda,
  isLoading,
  onSelect,
  onToggleEstado,
}: CuotaTarjetaFilaProps) {
  const progreso = Math.round(((c.cuotaActual || 1) / (c.totalCuotas || 1)) * 100);
  const isPagado = c.estado === 'PAGADO';
  const isAdelantado = c.estado === 'ADELANTADO';

  const handleClick = () => {
    onSelect({
      id: c.id,
      dbId: c.id,
      tipo: 'TARJETA',
      clasificacion: 'CUOTA',
      concepto: c.concepto,
      categoria: c.categoria || 'Tarjeta',
      monto: c.monto,
      cuotaActual: c.cuotaActual,
      totalCuotas: c.totalCuotas,
      diaVencimiento: c.tarjetaDiaPago,
      estado: c.estado,
      fechaPagoReal: c.fechaPagoReal,
      monedaOriginal: c.monedaOriginal,
      montoOriginal: c.montoOriginal,
      tipoCambio: c.tipoCambio,
      tarjetaNombre: c.tarjetaNombre,
      tarjetaColor: c.tarjetaColor,
      tarjetaBanco: c.tarjetaBanco,
    });
  };

  return (
    <tr
      onClick={handleClick}
      className="hover:bg-muted/40 transition-colors cursor-pointer group"
    >
      {/* 1. Concepto */}
      <td className="py-2.5 px-3">
        <div className="font-medium text-foreground text-xs sm:text-sm truncate max-w-[200px]" title={c.concepto}>
          {limpiarConceptoCuota(c.concepto)}
        </div>
      </td>

      {/* 2. Tarjeta */}
      <td className="py-2.5 px-3 whitespace-nowrap">
        <span className="inline-flex items-center gap-1.5 text-xs text-foreground font-medium">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: c.tarjetaColor || '#6366f1' }}
          />
          {c.tarjetaNombre}
        </span>
      </td>

      {/* 3. Cuota */}
      <td className="py-2.5 px-3">
        <div className="w-32 space-y-1">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="font-semibold text-foreground">Cuota {c.cuotaActual} de {c.totalCuotas}</span>
            <span className="font-medium text-foreground">{progreso}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-pastel-indigo-fg h-full rounded-full transition-all"
              style={{ width: `${Math.min(progreso, 100)}%` }}
            />
          </div>
        </div>
      </td>

      {/* 4. Soles (S/) */}
      <td className="py-2.5 px-3 text-right money-value text-xs sm:text-sm whitespace-nowrap">
        {c.monedaOriginal === 'USD' ? (
          <span className="text-muted-foreground/70 font-normal text-xs" title={`Equivalente al TC ${c.tipoCambio || 4.0}`}>
            ≈ {formatMoney(c.monto, moneda)}
          </span>
        ) : (
          <span className="font-semibold text-foreground">
            {formatMoney(c.monto, moneda)}
          </span>
        )}
      </td>

      {/* 5. Dólares ($) */}
      <td className="py-2.5 px-3 text-right money-value text-xs sm:text-sm whitespace-nowrap">
        {c.monedaOriginal === 'USD' ? (
          <span className="font-semibold text-foreground">
            ${(c.montoOriginal != null ? c.montoOriginal : (c.monto / (c.tipoCambio || 4.0))).toFixed(2)}
          </span>
        ) : (
          <span className="text-muted-foreground/40 font-normal">—</span>
        )}
      </td>

      {/* 6. Estado */}
      <td className="py-2.5 px-3 text-center whitespace-nowrap">
        <StatusBadge
          tone={isAdelantado ? 'lavender' : isPagado ? 'mint' : 'amber'}
          size="xs"
          dot
        >
          {isAdelantado ? 'Adelantado' : isPagado ? 'Pagado' : 'Pendiente'}
        </StatusBadge>
      </td>

      {/* 6. Acciones */}
      <td className="py-2.5 px-3 text-right">
        <CuotaTarjetaAcciones
          id={c.id}
          estado={c.estado}
          isLoading={isLoading}
          onToggleEstado={onToggleEstado}
        />
      </td>
    </tr>
  );
}
