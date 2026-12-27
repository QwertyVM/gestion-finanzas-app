'use client';

import React from 'react';
import {
  formatFechaLarga,
  formatFechaRegistro,
  formatFechaRegistroCompleta,
  limpiarConceptoCuota,
} from '@/lib/utils';
import { CalendarDays, Wallet } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SelectorIngresoPill } from './SelectorIngresoPill';

interface SeccionEgresoDetalleCellProps {
  item: any;
  subtextoLimpio?: string | null;
  ingresosMes?: any[];
  onAsignarIngreso?: (item: any, ingresoId: string | null) => Promise<void> | void;
}

export function SeccionEgresoDetalleCell({
  item,
  subtextoLimpio,
  ingresosMes,
  onAsignarIngreso,
}: SeccionEgresoDetalleCellProps) {
  const cleanTag = item.tag ? item.tag.replace(/^#+/, '').trim() : null;
  const cat = item.categoria || '';
  const dotColorClass = cat.includes('50')
    ? 'bg-pastel-sky-fg'
    : cat.includes('30')
      ? 'bg-pastel-mint-fg'
      : cat.includes('20')
        ? 'bg-pastel-lavender-fg'
        : 'bg-primary';

  const subtextoFiltrado = subtextoLimpio
    ? subtextoLimpio.replace(/·?\s*Fin de mes/i, '').replace(/^[·\s]+|[·\s]+$/g, '').trim()
    : null;
  const esFechaCompra = Boolean(item.fechaGasto);
  const fechaMostrada = formatFechaRegistro(item.fechaGasto || item.fechaRegistro);
  const fechaTooltip = esFechaCompra
    ? `Compra del ${formatFechaLarga(item.fechaGasto)}`
    : item.fechaRegistro
      ? `Registrado el ${formatFechaRegistroCompleta(item.fechaRegistro)}`
      : undefined;

  return (
    <td className="py-2.5 px-3 min-w-0">
      <div className="flex items-center gap-2 min-w-0 flex-wrap">
        <span
          className="text-sm font-semibold text-foreground truncate max-w-[220px] md:max-w-xs"
          title={item.concepto}
        >
          {limpiarConceptoCuota(item.concepto)}
        </span>
        {cleanTag && (
          <StatusBadge tone="neutral" size="xs" className="rounded-md font-medium">
            #{cleanTag}
          </StatusBadge>
        )}
        {item.esSinIntereses && (
          <StatusBadge tone="mint" size="xs" className="rounded-md">
            0% Interés
          </StatusBadge>
        )}
        {item.tarjetaNombre && (
          <StatusBadge tone="neutral" size="xs" className="hidden lg:inline-flex rounded-md">
            {item.tarjetaNombre}
          </StatusBadge>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-[11px] text-muted-foreground">
        {cat && (
          <div className="inline-flex items-center gap-1.5 shrink-0">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColorClass}`} />
            <span className="font-medium text-foreground/80">{cat}</span>
          </div>
        )}

        {subtextoFiltrado && (
          <>
            <span className="text-muted-foreground/40">•</span>
            <span className="truncate">{subtextoFiltrado}</span>
          </>
        )}

        {fechaMostrada && (
          <>
            <span className="text-muted-foreground/40">•</span>
            <span
              className="inline-flex items-center gap-1 text-muted-foreground shrink-0 money-value"
              title={fechaTooltip}
            >
              <CalendarDays className="w-3 h-3 text-muted-foreground/70 shrink-0" />
              <span>{esFechaCompra ? fechaMostrada : `Reg. ${fechaMostrada}`}</span>
            </span>
          </>
        )}

        {ingresosMes && ingresosMes.length > 1 ? (
          <>
            <span className="text-muted-foreground/40">•</span>
            <SelectorIngresoPill
              ingresoId={item.ingresoId}
              ingresos={ingresosMes}
              onAsignar={(nuevoId) => onAsignarIngreso?.(item, nuevoId)}
            />
          </>
        ) : item.ingresoConcepto ? (
          <>
            <span className="text-muted-foreground/40">•</span>
            <span className="inline-flex items-center gap-1 bg-surface-subtle border border-border/70 text-foreground text-[11px] font-medium px-2 py-0.5 rounded-lg shrink-0">
              <Wallet className="w-3 h-3 text-primary" />
              <span>{item.ingresoConcepto}</span>
            </span>
          </>
        ) : null}
      </div>
    </td>
  );
}
