'use client';

import React, { useState } from 'react';
import {
  formatFechaLarga,
  formatFechaRegistro,
  formatMoney,
  limpiarConceptoCuota,
} from '@/lib/utils';
import { CheckSquare, Square, Check, Trash2 } from 'lucide-react';
import { CategoriaTagBadge } from '@/components/common/CategoriaTagBadge';
import { StatusBadge } from '@/components/common/StatusBadge';

interface GastoMesCardMobileProps {
  gasto: any;
  isSelected: boolean;
  moneda: string;
  onSelectRow: (gasto: any) => void;
  onToggleSelectGasto: (id: string, monto: number) => void;
  onCambiarEstadoItem: (id: string, nuevoEstado: string) => void;
  onClickTrash: (gasto: any) => void;
}

export function GastoMesCardMobile({
  gasto,
  isSelected,
  moneda,
  onSelectRow,
  onToggleSelectGasto,
  onCambiarEstadoItem,
  onClickTrash,
}: GastoMesCardMobileProps) {
  const fechaCompraCorta = formatFechaRegistro(gasto.fechaGasto || gasto.fechaRegistro) || '—';
  const fechaCompraTooltip = formatFechaLarga(gasto.fechaGasto || gasto.fechaRegistro);
  const esCuota = (gasto.totalCuotas || 1) > 1;
  const isPagado = gasto.estado === 'PAGADO';
  const isAdelantado = gasto.estado === 'ADELANTADO';
  const [confirmando, setConfirmando] = useState(false);

  return (
    <div
      onClick={() => onSelectRow(gasto)}
      className={`p-3.5 transition-colors cursor-pointer border-b border-border/50 last:border-b-0 space-y-2.5 ${
        isSelected ? 'bg-primary-soft/40' : 'hover:bg-muted/25'
      }`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSelectGasto(gasto.id, gasto.monto);
            }}
            className="text-muted-foreground hover:text-foreground transition p-1 -m-1 inline-flex shrink-0 mt-0.5 cursor-pointer"
            aria-label={isSelected ? `Deseleccionar ${gasto.concepto}` : `Seleccionar ${gasto.concepto}`}
          >
            {isSelected ? <CheckSquare className="w-4 h-4 text-primary" /> : <Square className="w-4 h-4" />}
          </button>

          <div className="min-w-0 flex-1">
            <h4 className="font-semibold text-foreground text-xs leading-snug line-clamp-1" title={gasto.concepto}>
              {limpiarConceptoCuota(gasto.concepto)}
            </h4>
            <div className="mt-1">
              <CategoriaTagBadge
                categoria={gasto.categoria}
                tag={gasto.tag}
                categoriaColor={gasto.categoriaColor}
              />
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-1 flex-wrap">
              <span
                className="money-value"
                title={fechaCompraTooltip ? `Compra del ${fechaCompraTooltip}` : undefined}
              >
                {fechaCompraCorta}
              </span>
              {gasto.ingresoConcepto && (
                <>
                  <span className="opacity-40">·</span>
                  <StatusBadge tone="amber" size="xs">
                    {gasto.ingresoConcepto}
                  </StatusBadge>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <span className="money-value font-bold text-foreground text-xs block">
            {formatMoney(gasto.monto, moneda)}
          </span>
          {esCuota && (
            <StatusBadge tone="indigo" size="xs" className="mt-0.5 money-value">
              Cuota {gasto.cuotaActual}/{gasto.totalCuotas}
            </StatusBadge>
          )}
        </div>
      </div>

      <div
        className="flex items-center justify-between gap-2 pt-1.5 border-t border-border/40"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge
            tone={isAdelantado ? 'lavender' : isPagado ? 'mint' : 'amber'}
            size="xs"
            dot
          >
            {isAdelantado ? 'Adelantado' : isPagado ? 'Pagado' : 'Pendiente'}
          </StatusBadge>

          {gasto.metodoPago === 'TARJETA_CREDITO' ? (
            <span className="text-[11px] font-medium text-foreground flex items-center gap-1">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: gasto.tarjetaColor || '#6366f1' }}
              />
              <span className="truncate max-w-[100px]">{gasto.tarjetaNombre || 'Tarjeta'}</span>
            </span>
          ) : (
            <span className="text-[11px] text-muted-foreground">
              {gasto.metodoPago === 'TRANSFERENCIA' ? 'Transferencia' : 'Efectivo / Débito'}
            </span>
          )}
        </div>

        {confirmando ? (
          <div className="inline-flex items-center gap-1.5 bg-pastel-rose-bg border border-pastel-rose-border rounded-xl px-2 py-1 text-xs animate-in fade-in">
            <span className="font-semibold text-pastel-rose-fg">¿Borrar?</span>
            <button
              type="button"
              onClick={() => {
                setConfirmando(false);
                onClickTrash(gasto);
              }}
              className="px-2 py-0.5 rounded-lg bg-destructive text-destructive-foreground font-bold hover:opacity-90 transition cursor-pointer"
            >
              Sí
            </button>
            <button
              type="button"
              onClick={() => setConfirmando(false)}
              className="p-1 text-muted-foreground hover:text-foreground rounded transition cursor-pointer"
            >
              No
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                onCambiarEstadoItem(gasto.id, isAdelantado ? 'PENDIENTE' : 'ADELANTADO')
              }
              className={`min-h-[34px] px-2.5 rounded-xl text-xs transition font-medium cursor-pointer ${
                isAdelantado
                  ? 'bg-pastel-lavender-bg text-pastel-lavender-fg font-semibold'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
              }`}
            >
              {isAdelantado ? 'Adelantado' : 'Adelantar'}
            </button>

            <button
              type="button"
              onClick={() => onCambiarEstadoItem(gasto.id, isPagado ? 'PENDIENTE' : 'PAGADO')}
              className={`min-h-[34px] px-3 rounded-xl text-xs font-semibold transition inline-flex items-center gap-1 cursor-pointer ${
                isPagado
                  ? 'bg-pastel-mint-bg text-pastel-mint-fg border border-pastel-mint-border'
                  : 'bg-primary text-primary-foreground hover:opacity-95 shadow-2xs'
              }`}
            >
              {isPagado && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
              <span>{isPagado ? 'Pagado' : 'Pagar'}</span>
            </button>

            <button
              type="button"
              onClick={() => (esCuota ? onClickTrash(gasto) : setConfirmando(true))}
              className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-xl text-muted-foreground hover:text-pastel-rose-fg hover:bg-pastel-rose-bg transition cursor-pointer"
              title="Eliminar gasto"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
