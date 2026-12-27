'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { DetalleItemData } from '@/components/modals/ModalDetalleGasto';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Check } from 'lucide-react';

interface CuotaTarjetaCardMobileProps {
  c: any;
  moneda: string;
  isLoading: boolean;
  onSelect: (item: DetalleItemData) => void;
  onToggleEstado: (gastoId: string, nuevoEstado: string) => void;
}

export function CuotaTarjetaCardMobile({
  c,
  moneda,
  isLoading,
  onSelect,
  onToggleEstado,
}: CuotaTarjetaCardMobileProps) {
  const isPagado = c.estado === 'PAGADO';
  const isAdelantado = c.estado === 'ADELANTADO';

  return (
    <div
      onClick={() =>
        onSelect({
          id: c.id,
          dbId: c.id,
          tipo: 'TARJETA',
          concepto: c.concepto,
          categoria: c.categoria,
          monto: c.monto,
          monedaOriginal: c.monedaOriginal,
          montoOriginal: c.montoOriginal,
          tipoCambio: c.tipoCambio,
          fechaGasto: c.fechaGasto,
          periodoPago: c.periodoPago,
          cuotaActual: c.cuotaActual,
          totalCuotas: c.totalCuotas,
          estado: c.estado,
          subtexto: `${c.tarjetaNombre} · Cuota ${c.cuotaActual}/${c.totalCuotas}`,
        })
      }
      className="p-3.5 border-b border-border/40 last:border-b-0 space-y-2.5 hover:bg-muted/20 transition cursor-pointer"
    >
      {/* Fila 1: Tarjeta + Concepto + Monto */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 mb-1">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: c.tarjetaColor || '#6366f1' }}
            />
            <span className="text-[11px] font-semibold text-foreground truncate">
              {c.tarjetaNombre}
            </span>
            <span className="text-[10px] text-muted-foreground font-mono">
              ({c.tarjetaBanco || 'Tarjeta'})
            </span>
          </div>
          <h4 className="font-semibold text-xs text-foreground truncate">{c.concepto}</h4>
          <div className="text-[11px] text-muted-foreground mt-0.5 truncate">
            {c.categoria || 'Sin categoría'}
          </div>
        </div>

        <div className="text-right shrink-0">
          <span className="money-value font-bold text-xs text-foreground block">
            {formatMoney(c.monto, moneda)}
          </span>
          <StatusBadge tone="indigo" size="xs" className="mt-0.5 money-value">
            Cuota {c.cuotaActual}/{c.totalCuotas}
          </StatusBadge>
        </div>
      </div>

      {/* Fila 2: Estado Badge + Acciones */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/35" onClick={(e) => e.stopPropagation()}>
        <StatusBadge
          tone={isAdelantado ? 'lavender' : isPagado ? 'mint' : 'amber'}
          size="xs"
          dot
        >
          {isAdelantado ? 'Adelantado' : isPagado ? 'Pagado' : 'Pendiente'}
        </StatusBadge>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => onToggleEstado(c.id, isAdelantado ? 'PENDIENTE' : 'ADELANTADO')}
            className={`h-7 px-2 rounded-lg text-[11px] transition font-medium cursor-pointer ${
              isAdelantado
                ? 'bg-pastel-lavender-bg text-pastel-lavender-fg font-semibold'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
            }`}
          >
            {isAdelantado ? 'Adelantado' : 'Adelantar'}
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => onToggleEstado(c.id, isPagado ? 'PENDIENTE' : 'PAGADO')}
            className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold transition inline-flex items-center gap-1 cursor-pointer ${
              isPagado
                ? 'bg-pastel-mint-bg text-pastel-mint-fg border border-pastel-mint-border'
                : 'bg-primary text-primary-foreground hover:opacity-95 shadow-2xs'
            }`}
          >
            {isPagado && <Check className="w-3 h-3 stroke-[2.5]" />}
            <span>{isPagado ? 'Pagado' : 'Pagar'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
