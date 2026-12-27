'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { ArrowRight } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { MesProyeccion } from './ProyeccionMesFila';

interface ProyeccionMesCardMobileProps {
  mes: MesProyeccion;
  moneda: string;
  esMesActual: boolean;
  onSelectMes: (periodo: string) => void;
}

export function ProyeccionMesCardMobile({
  mes,
  moneda,
  esMesActual,
  onSelectMes,
}: ProyeccionMesCardMobileProps) {
  const positivo = mes.disponible >= 0;
  const margen =
    mes.tasaAhorro !== undefined
      ? mes.tasaAhorro
      : mes.ingresos > 0
        ? (mes.disponible / mes.ingresos) * 100
        : 0;
  const sinActividad =
    mes.tipoMes === 'PASADO_SIN_ACTIVIDAD' || (mes.ingresos === 0 && mes.totalEgresos === 0);
  const esHistorico = mes.tipoMes === 'HISTORICO';
  const esProyectado = mes.tipoMes === 'PROYECTADO';

  const margenTone = margen >= 20 ? 'mint' : margen > 0 ? 'amber' : 'rose';

  return (
    <div
      onClick={() => {
        if (!sinActividad) onSelectMes(mes.periodo);
      }}
      className={`p-4 border-b border-border/50 last:border-b-0 space-y-3 transition ${
        sinActividad
          ? 'opacity-40 cursor-default select-none'
          : `hover:bg-muted/25 cursor-pointer ${esMesActual ? 'bg-primary-soft/35' : ''}`
      }`}
    >
      {/* Cabecera del mes */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <h3 className="font-semibold text-sm text-foreground">{mes.mesNombre}</h3>
            <span className="text-xs text-muted-foreground mr-1">{mes.anio}</span>
            {esMesActual && (
              <StatusBadge tone="indigo" size="xs">
                Actual
              </StatusBadge>
            )}
            {!esMesActual && esHistorico && (
              <StatusBadge tone="neutral" size="xs">
                Cerrado
              </StatusBadge>
            )}
            {esProyectado && (
              <StatusBadge tone="sky" size="xs">
                Esperado
              </StatusBadge>
            )}
            {mes.esGrati && (
              <StatusBadge tone="amber" size="xs">
                Gratificación
              </StatusBadge>
            )}
            {mes.esUtilidad && (
              <StatusBadge tone="mint" size="xs">
                Utilidades
              </StatusBadge>
            )}
          </div>
        </div>

        {!sinActividad && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="text-[11px] font-medium">Ver mes</span>
            <ArrowRight className="w-3.5 h-3.5 text-foreground" />
          </div>
        )}
      </div>

      {/* Saldo Disponible y Ahorro */}
      <div className="flex items-baseline justify-between p-2.5 rounded-xl bg-surface-subtle border border-border/70">
        <div>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider block font-medium">
            Dinero Libre
          </span>
          <span
            className={`money-value font-bold text-base ${
              positivo ? 'text-foreground' : 'text-pastel-rose-fg'
            }`}
          >
            {formatMoney(mes.disponible, moneda)}
          </span>
        </div>

        {sinActividad ? (
          <StatusBadge tone="neutral" size="xs">
            Sin actividad
          </StatusBadge>
        ) : (
          <StatusBadge tone={margenTone} size="xs" className="money-value">
            {margen.toFixed(0)}% Ahorro
          </StatusBadge>
        )}
      </div>

      {/* Desglose de flujo */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="p-2.5 rounded-xl bg-surface-subtle/70 border border-border/60">
          <span className="text-[10px] text-muted-foreground block">Ingresos</span>
          <span className="money-value font-bold text-xs text-foreground">
            {formatMoney(mes.ingresos, moneda)}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-surface-subtle/70 border border-border/60">
          <span className="text-[10px] text-muted-foreground block">Egresos Totales</span>
          <span className="money-value font-bold text-xs text-foreground">
            {formatMoney(mes.totalEgresos, moneda)}
          </span>
        </div>
      </div>

      {/* Subtotales en chip */}
      <div className="flex items-center justify-between text-[11px] text-muted-foreground px-1">
        <span>
          Fijos: <strong className="text-pastel-sky-fg money-value font-semibold">{formatMoney(mes.fijos, moneda)}</strong>
        </span>
        <span>
          Créditos: <strong className="text-pastel-lavender-fg money-value font-semibold">{formatMoney(mes.prestamos, moneda)}</strong>
        </span>
        <span>
          Tarj/Var: <strong className="text-pastel-mint-fg money-value font-semibold">{formatMoney(mes.gastos, moneda)}</strong>
        </span>
      </div>
    </div>
  );
}
