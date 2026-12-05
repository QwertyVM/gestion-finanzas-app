'use client';

import React from 'react';
import {
  esMismoDiaCalendario,
  formatFechaRegistro,
  formatFechaRegistroCompleta,
  formatMoney,
  limpiarConceptoCuota,
} from '@/lib/utils';
import { CheckSquare, Square } from 'lucide-react';
import { CategoriaTagBadge } from '@/components/common/CategoriaTagBadge';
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
  const fechaRegistroCorta = formatFechaRegistro(gasto.fechaRegistro || gasto.fechaGasto) || '—';
  const fechaRegistroTooltip = formatFechaRegistroCompleta(gasto.fechaRegistro || gasto.fechaGasto);
  const fechaCompraCorta = formatFechaRegistro(gasto.fechaGasto);
  const mostrarFechaCompra =
    Boolean(gasto.fechaRegistro && gasto.fechaGasto) &&
    !esMismoDiaCalendario(gasto.fechaRegistro, gasto.fechaGasto);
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
            <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 shrink-0">
              💰 {gasto.ingresoConcepto}
            </span>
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

      {/* 3. Método de Pago */}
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

      {/* 4. Fecha de Registro */}
      <td
        className="py-2.5 px-3 text-muted-foreground whitespace-nowrap text-xs tabular-nums"
        title={fechaRegistroTooltip ? `Registrado el ${fechaRegistroTooltip}` : undefined}
      >
        <div className="font-medium text-foreground/85">{fechaRegistroCorta}</div>
        {mostrarFechaCompra && fechaCompraCorta && (
          <div className="text-[10px] text-muted-foreground/70">Compra: {fechaCompraCorta}</div>
        )}
      </td>

      {/* 5. Cuota */}
      <td className="py-2.5 px-3 whitespace-nowrap text-xs">
        {esCuota ? (
          <span className="text-indigo-600 dark:text-indigo-400 font-semibold font-mono bg-indigo-50 dark:bg-indigo-950/40 px-1.5 py-0.5 rounded text-[10px] border border-indigo-200/50">
            {gasto.cuotaActual}/{gasto.totalCuotas}
          </span>
        ) : (
          <span className="text-muted-foreground text-[11px]">Única</span>
        )}
      </td>

      {/* 6. Monto consolidado */}
      <td className="py-2.5 px-3 text-right whitespace-nowrap font-mono text-xs sm:text-sm tabular-nums">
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

      {/* 7. Estado */}
      <td className="py-2.5 px-3 text-center whitespace-nowrap">
        <span
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border ${
            isAdelantado
              ? 'bg-indigo-50/80 text-indigo-700 border-indigo-200/60 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/40'
              : isPagado
                ? 'bg-emerald-50/80 text-emerald-700 border-emerald-200/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/40'
                : 'bg-amber-50/80 text-amber-700 border-amber-200/60 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/40'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isAdelantado ? 'bg-indigo-500' : isPagado ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
          {isAdelantado ? 'Adelantado' : isPagado ? 'Pagado' : 'Pendiente'}
        </span>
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
