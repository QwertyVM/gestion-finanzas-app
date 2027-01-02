'use client';

import React from 'react';
import { formatMoney, formatPeriodoLabel } from '@/lib/utils';
import { FijoMetodoPagoSelector } from './FijoMetodoPagoSelector';
import { FijoAcciones } from './FijoAcciones';
import { CategoriaTagBadge } from '@/components/common/CategoriaTagBadge';
import { StatusBadge } from '@/components/common/StatusBadge';

interface FijoFilaProps {
  cf: any;
  tarjetas: any[];
  moneda: string;
  isLoading: boolean;
  onEditarBase: (cf: any) => void;
  onCambiarMetodoPago: (costoFijoId: string, nuevoMetodo: string, tarjetaId: string | null) => void;
  onEliminar: (id: string, concepto: string) => void;
}

export function FijoFila({
  cf,
  tarjetas,
  moneda,
  isLoading,
  onEditarBase,
  onCambiarMetodoPago,
  onEliminar,
}: FijoFilaProps) {
  const isUSD = cf.monedaOriginal === 'USD';
  const montoUSD = cf.montoOriginal != null ? cf.montoOriginal : cf.monto / (cf.tipoCambio || 4.0);
  const pesoPct = cf.porcentajeDelFijo ?? 0;

  return (
    <tr
      onClick={() => onEditarBase(cf)}
      className="hover:bg-muted/40 transition-colors cursor-pointer group"
      title="Clic para editar costo fijo base"
    >
      {/* 1. Concepto y Vigencia */}
      <td className="py-2.5 px-3">
        <div
          className="font-medium text-foreground text-xs sm:text-sm truncate max-w-[220px] md:max-w-xs group-hover:text-primary transition-colors"
          title={cf.concepto}
        >
          {cf.concepto}
        </div>
        <div className="text-[10px] text-muted-foreground mt-0.5">
          <StatusBadge tone="neutral" size="xs">
            {cf.mesFin ? `Hasta ${formatPeriodoLabel(cf.mesFin)}` : 'Recurrente indefinido'}
          </StatusBadge>
        </div>
      </td>

      {/* 2. Categoría y Tag */}
      <td className="py-2.5 px-3 whitespace-nowrap text-xs">
        <CategoriaTagBadge
          categoria={cf.categoria}
          tag={cf.tag}
          categoriaColor={cf.categoriaColor}
        />
      </td>

      {/* 3. Forma de Pago Base */}
      <td className="py-2.5 px-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
        <FijoMetodoPagoSelector
          costoFijoId={cf.id}
          metodoPago={cf.metodoPago}
          tarjetaId={cf.tarjetaId}
          tarjetas={tarjetas}
          disabled={isLoading}
          onCambiarMetodoPago={onCambiarMetodoPago}
        />
      </td>

      {/* 4. Monto Base */}
      <td className="py-2.5 px-3 text-right whitespace-nowrap money-value">
        {isUSD ? (
          <div>
            <div className="font-semibold text-foreground text-xs sm:text-sm flex items-center justify-end gap-1">
              <span>${montoUSD.toFixed(2)}</span>
              <StatusBadge tone="sky" size="xs">
                USD
              </StatusBadge>
            </div>
            <div
              className="text-[11px] text-muted-foreground font-normal"
              title={`TC: ${cf.tipoCambio || 4.0}`}
            >
              ≈ {formatMoney(cf.monto, moneda)}
            </div>
          </div>
        ) : (
          <div className="font-semibold text-foreground text-xs sm:text-sm">
            {formatMoney(cf.monto, moneda)}
          </div>
        )}
      </td>

      {/* 5. Peso sobre el total fijo */}
      <td className="py-2.5 px-3 whitespace-nowrap">
        <div className="w-20 space-y-1">
          <span className="text-[11px] money-value font-medium text-muted-foreground block text-right">
            {pesoPct}%
          </span>
          <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-pastel-sky-fg/80"
              style={{ width: `${Math.min(100, pesoPct)}%` }}
            />
          </div>
        </div>
      </td>

      {/* 6. Acciones */}
      <td className="py-2.5 px-3 text-right" onClick={(e) => e.stopPropagation()}>
        <FijoAcciones
          id={cf.id}
          concepto={cf.concepto}
          estado={cf.estado}
          isLoading={isLoading}
          onEditar={() => onEditarBase(cf)}
          onEliminar={onEliminar}
        />
      </td>
    </tr>
  );
}
