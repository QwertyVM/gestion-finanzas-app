'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { DetalleItemData } from '@/components/modals/ModalDetalleGasto';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Pencil, Trash2 } from 'lucide-react';

interface PrestamoCardMobileProps {
  p: any;
  moneda: string;
  isLoading: boolean;
  onSelect: (item: DetalleItemData) => void;
  onToggleEstado?: (cuotaId: string, nuevoEstado: string) => void;
  onEditarBase: (prestamo: any) => void;
  onEliminar: (id: string, concepto: string) => void;
}

export function PrestamoCardMobile({
  p,
  moneda,
  isLoading,
  onSelect,
  onEditarBase,
  onEliminar,
}: PrestamoCardMobileProps) {
  const progreso = Math.round(((p.cuotaActual || 1) / (p.cuotasTotales || 1)) * 100);
  const esCompletado = progreso >= 100;
  const isUSD = p.monedaOriginal === 'USD';
  const cuotaUSD = p.montoOriginal != null ? p.montoOriginal : (p.montoCuota / (p.tipoCambio || 4.0));

  return (
    <div
      onClick={() =>
        onSelect({
          id: `prestamo-${p.cuotaId}`,
          dbId: p.cuotaId,
          prestamoId: p.id,
          tipo: 'PRESTAMO',
          concepto: `${p.banco} - ${p.concepto}`,
          categoria: 'Préstamo',
          monto: p.montoCuota,
          monedaOriginal: p.monedaOriginal,
          montoOriginal: p.montoOriginal,
          tipoCambio: p.tipoCambio,
          cuotaActual: p.cuotaActual,
          cuotasTotales: p.cuotasTotales,
          diaVencimiento: p.diaPago,
          estado: 'PENDIENTE',
          subtexto: `Cuota ${p.cuotaActual}/${p.cuotasTotales} (${p.banco})`,
        })
      }
      className="p-3.5 border-b border-border/40 last:border-b-0 space-y-2.5 hover:bg-muted/20 transition cursor-pointer"
    >
      {/* Fila 1: Banco + Concepto + Cuota */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
            <StatusBadge tone="lavender" size="xs">
              {p.banco}
            </StatusBadge>
            <span className="text-[11px] text-muted-foreground money-value">
              {p.tasaInteresAnual}% TEA
            </span>
            <span className="text-[10px] text-muted-foreground">
              · Día {p.diaPago}
            </span>
          </div>
          <h4 className="font-semibold text-xs text-foreground truncate">{p.concepto}</h4>
        </div>

        <div className="text-right shrink-0">
          {isUSD ? (
            <div>
              <span className="money-value font-bold text-xs sm:text-sm text-foreground flex items-center justify-end gap-1">
                ${cuotaUSD.toFixed(2)}
                <StatusBadge tone="mint" size="xs">
                  USD
                </StatusBadge>
              </span>
              <span className="text-[10px] text-muted-foreground block money-value">
                ≈ {formatMoney(p.montoCuota, moneda)}
              </span>
            </div>
          ) : (
            <div>
              <span className="money-value font-bold text-xs sm:text-sm text-foreground block">
                {formatMoney(p.montoCuota, moneda)}
              </span>
              <span className="text-[10px] text-muted-foreground block">cuota base</span>
            </div>
          )}
        </div>
      </div>

      {/* Fila 2: Progreso de amortización */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>
            Cuota {p.cuotaActual} de {p.cuotasTotales}
          </span>
          <span className={`font-semibold ${esCompletado ? 'text-pastel-mint-fg' : 'text-foreground'}`}>
            {esCompletado ? '100% Amortizado' : `${progreso}% amortizado`}
          </span>
        </div>
        <div className="w-full bg-muted/80 rounded-full h-1.5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              esCompletado ? 'bg-pastel-mint-fg' : 'bg-pastel-lavender-fg'
            }`}
            style={{ width: `${Math.min(progreso, 100)}%` }}
          />
        </div>
      </div>

      {/* Fila 3: Acciones Base */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/35" onClick={(e) => e.stopPropagation()}>
        <span className="text-[10px] text-muted-foreground money-value">
          Total: {p.montoTotal ? formatMoney(p.montoTotal, moneda) : '—'}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onEditarBase(p)}
            className="btn-secondary px-2.5 py-1"
            title="Editar condiciones del préstamo"
          >
            <Pencil className="w-3 h-3" />
            <span>Editar</span>
          </button>

          <button
            type="button"
            onClick={() => onEliminar(p.id, p.concepto)}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-pastel-rose-fg hover:bg-pastel-rose-bg transition cursor-pointer"
            title="Eliminar préstamo base"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
