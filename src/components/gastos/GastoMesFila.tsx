'use client';

import React from 'react';
import {
  formatFechaLarga,
  formatFechaRegistro,
  formatMoney,
  limpiarConceptoCuota,
} from '@/lib/utils';
import { CheckSquare, Square } from 'lucide-react';
import { CategoriaTagBadge } from '@/components/common/CategoriaTagBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { GastoMesAcciones } from './GastoMesAcciones';

interface GastoMesFilaProps {
  gasto: any;
  isSelected: boolean;
  moneda: string;
  onSelectRow: (gasto: any) => void;
  onToggleSelectGasto: (id: string, monto: number) => void;
  onCambiarEstadoItem: (id: string, nuevoEstado: string) => void;
  onClickTrash: (gasto: any) => void;
}

export function GastoMesFila({
  gasto,
  isSelected,
  moneda,
  onSelectRow,
  onToggleSelectGasto,
  onCambiarEstadoItem,
  onClickTrash,
}: GastoMesFilaProps) {
  const fechaCompraCorta = formatFechaRegistro(gasto.fechaGasto || gasto.fechaRegistro) || '—';
  const fechaCompraTooltip = formatFechaLarga(gasto.fechaGasto || gasto.fechaRegistro);
  const esCuota = (gasto.totalCuotas || 1) > 1;
  const isPagado = gasto.estado === 'PAGADO';
  const isAdelantado = gasto.estado === 'ADELANTADO';

  return (
    <tr
      onClick={() => onSelectRow(gasto)}
      className={`hover:bg-muted/40 transition-colors cursor-pointer group ${
        isSelected ? 'bg-muted/50' : ''
      }`}
    >
      {/* 1. Seleccionar Checkbox */}
      <td className="py-2.5 px-2.5 text-center w-9" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={() => onToggleSelectGasto(gasto.id, gasto.monto)}
          className="text-muted-foreground hover:text-foreground transition p-0.5 inline-flex"
          aria-label={isSelected ? `Deseleccionar ${gasto.concepto}` : `Seleccionar ${gasto.concepto}`}
        >
          {isSelected ? (
            <CheckSquare className="w-3.5 h-3.5 text-foreground" />
          ) : (
            <Square className="w-3.5 h-3.5" />
          )}
        </button>
      </td>

      {/* 2. Concepto */}
      <td className="py-2.5 px-3">
        <div className="font-medium text-foreground text-xs sm:text-sm truncate max-w-[200px] md:max-w-xs" title={gasto.concepto}>
          {limpiarConceptoCuota(gasto.concepto)}
        </div>
        {gasto.ingresoConcepto && (
          <div className="mt-1">
            <StatusBadge tone="amber" size="xs">
              💰 {gasto.ingresoConcepto}
            </StatusBadge>
          </div>
        )}
      </td>

      {/* 3. Categoría (50/30/20) & Subcategoría */}
      <td className="py-2.5 px-3 whitespace-nowrap">
        <CategoriaTagBadge
          categoria={gasto.categoria}
          tag={gasto.tag}
          categoriaColor={gasto.categoriaColor}
        />
      </td>

      {/* 4. Método de Pago */}
      <td className="py-2.5 px-3 whitespace-nowrap text-xs">
        {gasto.metodoPago === 'TARJETA_CREDITO' ? (
          <span className="font-medium text-foreground flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: gasto.tarjetaColor || '#6366f1' }}
            />
            <span className="truncate max-w-[120px]">{gasto.tarjetaNombre || 'Tarjeta'}</span>
          </span>
        ) : gasto.metodoPago === 'TRANSFERENCIA' ? (
          <span className="text-muted-foreground">Transferencia</span>
        ) : (
          <span className="text-muted-foreground">Efectivo / Débito</span>
        )}
      </td>

      {/* 5. Fecha de Compra */}
      <td
        className="py-2.5 px-3 text-muted-foreground whitespace-nowrap text-xs money-value"
        title={fechaCompraTooltip ? `Compra del ${fechaCompraTooltip}` : undefined}
      >
        <span className="font-medium text-foreground/85">{fechaCompraCorta}</span>
      </td>

      {/* 6. Cuota */}
      <td className="py-2.5 px-3 whitespace-nowrap text-xs">
        {esCuota ? (
          <StatusBadge tone="indigo" size="xs" className="money-value">
            {gasto.cuotaActual}/{gasto.totalCuotas}
          </StatusBadge>
        ) : (
          <span className="text-muted-foreground text-[11px]">Única</span>
        )}
      </td>

      {/* 7. Monto consolidado */}
      <td className="py-2.5 px-3 text-right whitespace-nowrap money-value text-xs sm:text-sm">
        {gasto.monedaOriginal === 'USD' ? (
          <div>
            <div className="font-semibold text-foreground">
              ${(gasto.montoOriginal != null ? gasto.montoOriginal : (gasto.monto / (gasto.tipoCambio || 4.0))).toFixed(2)} USD
            </div>
            <div className="text-[10px] text-muted-foreground/80 font-normal">
              ≈ {formatMoney(gasto.monto, moneda)}
            </div>
          </div>
        ) : (
          <span className="font-semibold text-foreground">
            {formatMoney(gasto.monto, moneda)}
          </span>
        )}
      </td>

      {/* 8. Estado */}
      <td className="py-2.5 px-3 text-center whitespace-nowrap">
        <StatusBadge
          tone={isAdelantado ? 'lavender' : isPagado ? 'mint' : 'amber'}
          size="xs"
          dot
        >
          {isAdelantado ? 'Adelantado' : isPagado ? 'Pagado' : 'Pendiente'}
        </StatusBadge>
      </td>

      {/* 9. Acciones */}
      <GastoMesAcciones
        gasto={gasto}
        isPagado={isPagado}
        isAdelantado={isAdelantado}
        onCambiarEstadoItem={onCambiarEstadoItem}
        onClickTrash={onClickTrash}
      />
    </tr>
  );
}
