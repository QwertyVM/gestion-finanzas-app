'use client';

import React from 'react';
import { formatFechaLarga, formatFechaRegistro, formatMoney, limpiarConceptoCuota } from '@/lib/utils';
import { Trash2 } from 'lucide-react';
import { CategoriaTagBadge } from '@/components/common/CategoriaTagBadge';
import { StatusBadge } from '@/components/common/StatusBadge';

interface GastoSiguienteCardMobileProps {
  gasto: any;
  tarjeta: any;
  moneda: string;
  onSelectRow: (gasto: any, tarjeta: any) => void;
  onClickTrash: (gasto: any) => void;
}

export function GastoSiguienteCardMobile({
  gasto,
  tarjeta,
  moneda,
  onSelectRow,
  onClickTrash,
}: GastoSiguienteCardMobileProps) {
  const fechaCompraCorta = formatFechaRegistro(gasto.fechaGasto || gasto.fechaRegistro) || '—';
  const fechaCompraTooltip = formatFechaLarga(gasto.fechaGasto || gasto.fechaRegistro);
  const esCuota = (gasto.totalCuotas || 1) > 1;

  return (
    <div
      onClick={() => onSelectRow(gasto, tarjeta)}
      className="p-3.5 border-b border-border/45 last:border-b-0 space-y-2 hover:bg-muted/25 transition cursor-pointer"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 mb-1">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: tarjeta.color || '#6366f1' }}
            />
            <span className="text-[11px] font-semibold text-foreground truncate">
              {tarjeta.nombre}
            </span>
          </div>

          <h4 className="font-semibold text-xs text-foreground truncate">{limpiarConceptoCuota(gasto.concepto)}</h4>

          <div className="mt-1">
            <CategoriaTagBadge
              categoria={gasto.categoria}
              tag={gasto.tag}
              categoriaColor={gasto.categoriaColor}
            />
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-1">
            <span
              className="money-value"
              title={fechaCompraTooltip ? `Compra del ${fechaCompraTooltip}` : undefined}
            >
              {fechaCompraCorta}
            </span>
            {esCuota && (
              <>
                <span className="opacity-40">·</span>
                <StatusBadge tone="indigo" size="xs" className="money-value">
                  Cuota {gasto.cuotaActual}/{gasto.totalCuotas}
                </StatusBadge>
              </>
            )}
          </div>
        </div>

        <div className="text-right shrink-0">
          <span className="money-value font-bold text-xs text-foreground block">
            {formatMoney(gasto.monto, moneda)}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClickTrash(gasto);
            }}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-pastel-rose-fg hover:bg-pastel-rose-bg transition mt-1.5 inline-flex cursor-pointer"
            title="Eliminar gasto"
            aria-label={`Eliminar ${gasto.concepto}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
