'use client';

import React from 'react';
import {
  formatFechaLarga,
  formatFechaRegistro,
  formatFechaRegistroCompleta,
  formatMoney,
  limpiarConceptoCuota,
} from '@/lib/utils';
import { CalendarDays, CheckSquare, Square, Wallet } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SelectorIngresoPill } from './SelectorIngresoPill';
import { SeccionEgresoMobileActions } from './SeccionEgresoMobileActions';

interface SeccionEgresoCardMobileProps {
  item: any;
  isSelected: boolean;
  moneda: string;
  ingresosMes?: any[];
  onAsignarIngreso?: (item: any, ingresoId: string | null) => Promise<void> | void;
  onSelectItem: (item: any) => void;
  onToggleSelectGasto: (id: string, monto: number) => void;
  onToggleEstadoItem: (item: any, nuevoEstado: string) => void;
}

export function SeccionEgresoCardMobile({
  item,
  isSelected,
  moneda,
  ingresosMes,
  onAsignarIngreso,
  onSelectItem,
  onToggleSelectGasto,
  onToggleEstadoItem,
}: SeccionEgresoCardMobileProps) {
  const isPagado = item.estado === 'PAGADO';
  const isAdelantado = item.estado === 'ADELANTADO';
  const esPrestamo = item.tipo === 'PRESTAMO' || item.clasificacion === 'PRESTAMO';
  const subtextoMobile = item.cuotaActual
    ? esPrestamo
      ? item.banco ||
        item.subtexto?.replace(/Cuota\s+\d+\/\d+\s*·?\s*/i, '').replace(/\s*\([^)]*\)/, '') ||
        ''
      : item.tarjetaNombre || item.subtexto?.replace(/·?\s*Cuota\s+\d+\/\d+/i, '') || ''
    : item.subtexto;

  const subtextoFiltradoMobile = subtextoMobile
    ? subtextoMobile.replace(/·?\s*Fin de mes/i, '').replace(/^[·\s]+|[·\s]+$/g, '').trim()
    : null;
  const esFechaCompra = Boolean(item.fechaGasto);
  const fechaMostrada = formatFechaRegistro(item.fechaGasto || item.fechaRegistro);
  const fechaTooltip = esFechaCompra
    ? `Compra del ${formatFechaLarga(item.fechaGasto)}`
    : item.fechaRegistro
      ? `Registrado el ${formatFechaRegistroCompleta(item.fechaRegistro)}`
      : undefined;
  const cleanTag = item.tag ? item.tag.replace(/^#+/, '').trim() : null;
  const cat = item.categoria || '';
  const dotColorClass = cat.includes('50')
    ? 'bg-pastel-sky-fg'
    : cat.includes('30')
      ? 'bg-pastel-mint-fg'
      : cat.includes('20')
        ? 'bg-pastel-lavender-fg'
        : 'bg-primary';

  return (
    <div
      onClick={() => onSelectItem(item)}
      className={`flex flex-col gap-3 p-4 border-b border-border/70 transition-colors cursor-pointer hover:bg-muted/30 ${
        isSelected ? 'bg-primary-soft/40' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSelectGasto(item.id, item.monto);
            }}
            className="text-muted-foreground hover:text-foreground transition p-1 -m-1 inline-flex shrink-0 mt-0.5 cursor-pointer"
            aria-label={isSelected ? `Deseleccionar ${item.concepto}` : `Seleccionar ${item.concepto}`}
          >
            {isSelected ? (
              <CheckSquare className="w-4 h-4 text-primary" />
            ) : (
              <Square className="w-4 h-4" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h4 className="font-semibold text-foreground text-sm leading-snug line-clamp-1" title={item.concepto}>
                {limpiarConceptoCuota(item.concepto)}
              </h4>
              {cleanTag && (
                <StatusBadge tone="neutral" size="xs">
                  #{cleanTag}
                </StatusBadge>
              )}
              {item.esSinIntereses && (
                <StatusBadge tone="mint" size="xs">
                  0% Interés
                </StatusBadge>
              )}
              {item.tarjetaNombre && (
                <StatusBadge tone="neutral" size="xs">
                  {item.tarjetaNombre}
                </StatusBadge>
              )}
            </div>

            <div className="flex items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground mt-1 flex-wrap">
              {cat && (
                <div className="inline-flex items-center gap-1 shrink-0">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColorClass}`} />
                  <span className="font-medium text-foreground/80">{cat}</span>
                </div>
              )}

              {item.cuotaActual ? (
                <>
                  <span className="text-muted-foreground/40">•</span>
                  <StatusBadge tone={esPrestamo ? 'lavender' : 'indigo'} size="xs" className="money-value">
                    Cuota {item.cuotaActual}/{item.totalCuotas || item.cuotasTotales}
                  </StatusBadge>
                </>
              ) : null}

              {subtextoFiltradoMobile && (
                <>
                  <span className="text-muted-foreground/40">•</span>
                  <span className="truncate">{subtextoFiltradoMobile}</span>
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
                  <span className="inline-flex items-center gap-1 bg-surface-subtle border border-border/70 text-foreground text-[11px] font-medium px-2 py-0.5 rounded-full shrink-0">
                    <Wallet className="w-3 h-3 text-primary" />
                    <span>{item.ingresoConcepto}</span>
                  </span>
                </>
              ) : null}
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <span className="money-value font-bold text-foreground text-sm block">
            {formatMoney(item.monto, moneda)}
          </span>
          {item.monedaOriginal === 'USD' && item.montoOriginal && (
            <span className="text-[10px] text-muted-foreground money-value block">
              {formatMoney(item.montoOriginal, '$')} USD
            </span>
          )}
        </div>
      </div>

      <SeccionEgresoMobileActions
        item={item}
        isPagado={isPagado}
        isAdelantado={isAdelantado}
        onToggleEstadoItem={onToggleEstadoItem}
      />
    </div>
  );
}
