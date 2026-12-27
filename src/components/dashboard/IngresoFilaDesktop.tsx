'use client';

import React, { useState } from 'react';
import { formatMoney } from '@/lib/utils';
import { Loader2, Pencil } from 'lucide-react';
import { StatusBadge, type PastelTone } from '@/components/common/StatusBadge';
import type { IngresoItem } from './IngresoCardMobile';
import { IngresoFilaAcciones } from './IngresoFilaAcciones';

interface IngresoFilaDesktopProps {
  ing: IngresoItem;
  moneda: string;
  mostrarDesgloseAsignado?: boolean;
  onToggleRecibido: (ingreso: IngresoItem) => void;
  onEliminarIngreso: (id: string) => void;
  onEditarSueldo?: (montoActual: number) => void;
  onEditarIngreso?: (ingreso: IngresoItem) => void;
}

const TIPO_CONFIG: Record<string, { label: string; tone: PastelTone }> = {
  SUELDO: { label: 'Sueldo', tone: 'mint' },
  GRATIFICACION: { label: 'Gratificación', tone: 'amber' },
  UTILIDADES: { label: 'Utilidades', tone: 'indigo' },
};

export function IngresoFilaDesktop({
  ing,
  moneda,
  mostrarDesgloseAsignado = false,
  onToggleRecibido,
  onEliminarIngreso,
  onEditarSueldo,
  onEditarIngreso,
}: IngresoFilaDesktopProps) {
  const [isToggling, setIsToggling] = useState(false);

  const handleToggle = async () => {
    try {
      setIsToggling(true);
      await onToggleRecibido(ing);
    } finally {
      setIsToggling(false);
    }
  };

  const fechaObj = new Date(ing.fechaEsperada);
  const fechaLabel = !isNaN(fechaObj.getTime())
    ? fechaObj.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })
    : 'Fin de mes';

  const tipoMeta = TIPO_CONFIG[ing.tipo] || { label: 'Extra', tone: 'neutral' as PastelTone };

  const gastos = ing.totalGastosAsignados || 0;
  const resto = ing.disponible != null ? ing.disponible : Number((ing.monto - gastos).toFixed(2));
  const pctGastado =
    ing.monto > 0
      ? Math.min(100, Math.round((Math.max(0, ing.monto - resto) / ing.monto) * 100))
      : 0;
  const pctLibre = ing.monto > 0 ? Math.max(0, 100 - pctGastado) : 0;
  const esDeficit = resto < 0;

  return (
    <tr className="hover:bg-muted/35 transition-colors text-sm">
      <td className="py-2.5 px-3">
        <div
          onClick={() => onEditarIngreso?.(ing)}
          className={`group/edit inline-flex items-center gap-1.5 font-medium text-foreground ${
            onEditarIngreso ? 'cursor-pointer hover:text-primary transition' : ''
          }`}
          title="Click para editar"
        >
          <span>{ing.concepto}</span>
          {onEditarIngreso && (
            <Pencil className="w-3 h-3 text-muted-foreground/40 group-hover/edit:text-primary opacity-0 group-hover/edit:opacity-100 transition-opacity" />
          )}
        </div>
        {ing.monedaOriginal === 'USD' && ing.montoOriginal && (
          <div className="text-[10px] text-muted-foreground money-value mt-0.5">
            ${ing.montoOriginal} USD (TC: {ing.tipoCambio})
          </div>
        )}
      </td>

      <td className="py-2.5 px-3 whitespace-nowrap">
        <StatusBadge tone={tipoMeta.tone} size="xs">
          {tipoMeta.label}
        </StatusBadge>
      </td>

      <td className="py-2.5 px-3 text-center text-muted-foreground whitespace-nowrap text-xs money-value">
        {fechaLabel}
      </td>

      <td className="py-2.5 px-3 text-center whitespace-nowrap">
        <button
          type="button"
          onClick={handleToggle}
          disabled={isToggling}
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition cursor-pointer hover:opacity-85 border disabled:opacity-50 ${
            ing.recibido
              ? 'bg-pastel-mint-bg text-pastel-mint-fg border-pastel-mint-border'
              : 'bg-pastel-amber-bg text-pastel-amber-fg border-pastel-amber-border'
          }`}
          title="Click para alternar estado"
        >
          {isToggling ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
          )}
          <span>{ing.recibido ? 'Recibido' : 'Por recibir'}</span>
        </button>
      </td>

      <td
        onClick={() => onEditarIngreso?.(ing)}
        className={`py-2.5 px-3 text-right money-value font-semibold text-foreground whitespace-nowrap ${
          onEditarIngreso ? 'cursor-pointer hover:text-primary transition' : ''
        }`}
        title="Click para editar monto"
      >
        {formatMoney(ing.monto, moneda)}
      </td>

      {mostrarDesgloseAsignado && (
        <td className="py-2 px-3 min-w-[190px]">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] money-value">
              <span className="text-muted-foreground">
                Usado: <strong className="text-foreground">{formatMoney(gastos, moneda)}</strong>
              </span>
              <span className={`font-semibold ${esDeficit ? 'text-pastel-rose-fg' : 'text-pastel-mint-fg'}`}>
                {esDeficit ? 'Sobregiro' : 'Libre'}: {formatMoney(resto, moneda)}
              </span>
            </div>
            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden flex border border-border/50">
              <div
                style={{
                  width: `${pctGastado}%`,
                  backgroundColor:
                    pctGastado > 90
                      ? 'var(--chart-expense)'
                      : pctGastado > 75
                        ? 'var(--chart-installment)'
                        : 'var(--chart-available)',
                }}
                className="h-full transition-all duration-300"
                title={`Gastos asignados: ${formatMoney(gastos, moneda)} (${pctGastado}%)`}
              />
              {!esDeficit && pctLibre > 0 && (
                <div
                  style={{
                    width: `${pctLibre}%`,
                    backgroundColor: 'var(--chart-income)',
                  }}
                  className="h-full transition-all duration-300"
                  title={`Disponible libre: ${formatMoney(resto, moneda)} (${pctLibre}%)`}
                />
              )}
            </div>
          </div>
        </td>
      )}

      <td className="py-2.5 px-3 text-right whitespace-nowrap">
        <IngresoFilaAcciones
          ing={ing}
          onToggleRecibido={onToggleRecibido}
          onEliminarIngreso={onEliminarIngreso}
          onEditarSueldo={onEditarSueldo}
          onEditarIngreso={onEditarIngreso}
        />
      </td>
    </tr>
  );
}
