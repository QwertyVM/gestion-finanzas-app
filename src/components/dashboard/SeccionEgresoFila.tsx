'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { GripVertical, CheckSquare, Square } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SeccionEgresoDetalleCell } from './SeccionEgresoDetalleCell';
import { SeccionEgresoAcciones } from './SeccionEgresoAcciones';

interface SeccionEgresoFilaProps {
  item: any;
  showCuotaColumn?: boolean;
  isSelected: boolean;
  dragOverId: string | null;
  draggedId: string | null;
  moneda: string;
  onSelectItem: (item: any) => void;
  onToggleSelectGasto: (id: string, monto: number) => void;
  onToggleEstadoItem: (item: any, nuevoEstado: string) => void;
  ingresosMes?: any[];
  onAsignarIngreso?: (item: any, ingresoId: string | null) => Promise<void> | void;
  onDragStart: (id: string, e: React.DragEvent) => void;
  onDragOver: (id: string, e: React.DragEvent) => void;
  onDragLeave: (id: string) => void;
  onDragEnd: () => void;
  onDrop: (targetId: string, e: React.DragEvent) => void;
}

export function SeccionEgresoFila({
  item,
  showCuotaColumn = false,
  isSelected,
  dragOverId,
  draggedId,
  moneda,
  onSelectItem,
  onToggleSelectGasto,
  onToggleEstadoItem,
  ingresosMes,
  onAsignarIngreso,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDragEnd,
  onDrop,
}: SeccionEgresoFilaProps) {
  const isPagado = item.estado === 'PAGADO';
  const isAdelantado = item.estado === 'ADELANTADO';
  const esPrestamo = item.tipo === 'PRESTAMO' || item.clasificacion === 'PRESTAMO';
  const cuotaTotal = item.totalCuotas || item.cuotasTotales || 1;

  const subtextoLimpio = showCuotaColumn
    ? esPrestamo
      ? item.banco ||
        item.subtexto?.replace(/Cuota\s+\d+\/\d+\s*·?\s*/i, '').replace(/\s*\([^)]*\)/, '') ||
        ''
      : item.tarjetaNombre || item.subtexto?.replace(/·?\s*Cuota\s+\d+\/\d+/i, '') || ''
    : item.subtexto;

  return (
    <tr
      draggable
      onDragStart={(e) => onDragStart(item.id, e)}
      onDragOver={(e) => onDragOver(item.id, e)}
      onDragLeave={() => onDragLeave(item.id)}
      onDragEnd={onDragEnd}
      onDrop={(e) => onDrop(item.id, e)}
      onClick={() => onSelectItem(item)}
      className={`group transition-colors cursor-pointer hover:bg-muted/35 ${
        isSelected ? 'bg-primary-soft/35' : ''
      } ${dragOverId === item.id ? 'border-t-2 border-t-primary bg-primary/10' : ''} ${
        draggedId === item.id ? 'opacity-40' : ''
      }`}
    >
      <td
        className="py-2.5 pl-4 pr-1 text-center cursor-grab active:cursor-grabbing text-muted-foreground/30 group-hover:text-muted-foreground transition-colors"
        onClick={(e) => e.stopPropagation()}
        title="Arrastrar para ordenar"
      >
        <GripVertical className="w-3.5 h-3.5 mx-auto" />
      </td>

      <td className="py-2.5 px-1 text-center" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={() => onToggleSelectGasto(item.id, item.monto)}
          className="text-muted-foreground/60 hover:text-foreground transition p-0.5 inline-flex cursor-pointer"
          aria-label={isSelected ? `Deseleccionar ${item.concepto}` : `Seleccionar ${item.concepto}`}
        >
          {isSelected ? (
            <CheckSquare className="w-3.5 h-3.5 text-primary" />
          ) : (
            <Square className="w-3.5 h-3.5" />
          )}
        </button>
      </td>

      <SeccionEgresoDetalleCell
        item={item}
        subtextoLimpio={subtextoLimpio}
        ingresosMes={ingresosMes}
        onAsignarIngreso={onAsignarIngreso}
      />

      {showCuotaColumn && (
        <td className="py-2.5 px-2 text-center whitespace-nowrap">
          {item.cuotaActual ? (
            <StatusBadge
              tone={esPrestamo ? 'lavender' : 'indigo'}
              size="sm"
              className="money-value rounded-md"
            >
              Cuota {item.cuotaActual} de {cuotaTotal}
            </StatusBadge>
          ) : (
            <span className="text-muted-foreground/40 text-xs">—</span>
          )}
        </td>
      )}

      <td className="py-2.5 px-2 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={() => onToggleEstadoItem(item, isPagado ? 'PENDIENTE' : 'PAGADO')}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap border transition-all active:scale-95 cursor-pointer hover:opacity-85 ${
            isAdelantado
              ? 'bg-pastel-lavender-bg text-pastel-lavender-fg border-pastel-lavender-border'
              : isPagado
                ? 'bg-pastel-mint-bg text-pastel-mint-fg border-pastel-mint-border'
                : 'bg-pastel-amber-bg text-pastel-amber-fg border-pastel-amber-border'
          }`}
          title={isPagado ? 'Click para marcar como Pendiente' : 'Click para marcar como Pagado'}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-current" />
          <span>{isAdelantado ? 'Adelantado' : isPagado ? 'Pagado' : 'Pendiente'}</span>
        </button>
      </td>

      <td className="py-2.5 px-3 text-right whitespace-nowrap money-value">
        {item.monedaOriginal === 'USD' ? (
          <span
            className="text-muted-foreground font-normal text-xs inline-flex items-center gap-0.5 justify-end"
            title={`Equivalente al TC ${item.tipoCambio || 4.0}`}
          >
            <span className="text-[10px] text-muted-foreground/60">≈</span>
            {formatMoney(item.monto, moneda)}
          </span>
        ) : (
          <span className="font-bold text-foreground text-xs sm:text-sm">
            {formatMoney(item.monto, moneda)}
          </span>
        )}
      </td>

      <td className="py-2.5 px-3 text-right whitespace-nowrap money-value">
        {item.monedaOriginal === 'USD' ? (
          <span className="font-bold text-foreground text-xs sm:text-sm">
            {formatMoney(
              item.montoOriginal != null
                ? item.montoOriginal
                : item.monto / (item.tipoCambio || 4.0),
              '$'
            )}
          </span>
        ) : (
          <span className="text-muted-foreground/30 font-normal text-xs">—</span>
        )}
      </td>

      <SeccionEgresoAcciones
        item={item}
        isPagado={isPagado}
        isAdelantado={isAdelantado}
        onToggleEstadoItem={onToggleEstadoItem}
      />
    </tr>
  );
}
