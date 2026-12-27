'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { CheckCircle2, Trash2, Edit2 } from 'lucide-react';
import { StatusBadge, type PastelTone } from '@/components/common/StatusBadge';

export interface IngresoItem {
  id: string;
  concepto: string;
  monto: number;
  tipo: string;
  fechaEsperada: string;
  recibido: boolean;
  monedaOriginal?: string | null;
  montoOriginal?: number | null;
  tipoCambio?: number | null;
  totalGastosAsignados?: number;
  disponible?: number;
  gastosAsignadosCount?: number;
}

interface IngresoCardMobileProps {
  ingreso: IngresoItem;
  moneda: string;
  onToggleRecibido: (ingreso: IngresoItem) => void;
  onEliminarIngreso: (id: string) => void;
  onEditarSueldo?: (montoActual: number) => void;
  onEditarIngreso?: (ingreso: IngresoItem) => void;
}

const TIPO_CONFIG: Record<string, { label: string; tone: PastelTone }> = {
  SUELDO: { label: 'Sueldo Planilla', tone: 'mint' },
  GRATIFICACION: { label: 'Gratificación', tone: 'amber' },
  UTILIDADES: { label: 'Utilidades', tone: 'indigo' },
};

export function IngresoCardMobile({
  ingreso,
  moneda,
  onToggleRecibido,
  onEliminarIngreso,
  onEditarSueldo,
  onEditarIngreso,
}: IngresoCardMobileProps) {
  const fechaObj = new Date(ingreso.fechaEsperada);
  const fechaLabel = !isNaN(fechaObj.getTime())
    ? fechaObj.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })
    : 'Fin de mes';

  const tipoMeta = TIPO_CONFIG[ingreso.tipo] || { label: 'Ingreso Extra', tone: 'neutral' as PastelTone };
  const resto =
    ingreso.disponible ?? ingreso.monto - (ingreso.totalGastosAsignados || 0);

  return (
    <div className="p-3.5 border-b border-border/50 last:border-b-0 space-y-2.5">
      <div className="flex items-start justify-between gap-3">
        <div
          onClick={() => onEditarIngreso?.(ingreso)}
          className={`min-w-0 flex-1 ${onEditarIngreso ? 'cursor-pointer' : ''}`}
        >
          <h4 className="font-semibold text-xs text-foreground truncate">{ingreso.concepto}</h4>
          <div className="flex items-center gap-2 mt-1">
            <StatusBadge tone={tipoMeta.tone} size="xs">
              {tipoMeta.label}
            </StatusBadge>
            <span className="text-[11px] text-muted-foreground money-value">{fechaLabel}</span>
          </div>
          {ingreso.monedaOriginal === 'USD' && ingreso.montoOriginal && (
            <div className="text-[10px] text-muted-foreground money-value mt-0.5">
              ${ingreso.montoOriginal} USD (TC: {ingreso.tipoCambio})
            </div>
          )}
        </div>

        <div
          onClick={() => onEditarIngreso?.(ingreso)}
          className={`text-right shrink-0 ${onEditarIngreso ? 'cursor-pointer' : ''}`}
        >
          <span className="money-value font-bold text-xs text-foreground block">
            {formatMoney(ingreso.monto, moneda)}
          </span>
          {Boolean(ingreso.totalGastosAsignados && ingreso.totalGastosAsignados > 0) && (
            <div className="flex flex-col items-end gap-0.5 mt-0.5 money-value text-[10px]">
              <span className="text-pastel-amber-fg font-medium">
                Gastos: {formatMoney(ingreso.totalGastosAsignados!, moneda)}
              </span>
              <span
                className={`font-bold ${
                  resto >= 0 ? 'text-pastel-mint-fg' : 'text-pastel-rose-fg'
                }`}
              >
                Resto: {formatMoney(resto, moneda)}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between pt-1.5 border-t border-border/50">
        <button
          type="button"
          onClick={() => onToggleRecibido(ingreso)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer border ${
            ingreso.recibido
              ? 'bg-pastel-mint-bg text-pastel-mint-fg border-pastel-mint-border'
              : 'bg-pastel-amber-bg text-pastel-amber-fg border-pastel-amber-border'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{ingreso.recibido ? 'Recibido' : 'Por recibir'}</span>
        </button>

        <div className="flex items-center gap-1">
          {(onEditarIngreso || (ingreso.tipo === 'SUELDO' && onEditarSueldo)) && (
            <button
              type="button"
              onClick={() =>
                onEditarIngreso ? onEditarIngreso(ingreso) : onEditarSueldo?.(ingreso.monto)
              }
              className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-muted transition cursor-pointer"
              title="Modificar ingreso"
              aria-label="Modificar ingreso"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          )}

          {ingreso.tipo !== 'SUELDO' && (
            <button
              type="button"
              onClick={() => onEliminarIngreso(ingreso.id)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-pastel-rose-fg hover:bg-pastel-rose-bg transition cursor-pointer"
              title="Eliminar ingreso"
              aria-label="Eliminar ingreso"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
