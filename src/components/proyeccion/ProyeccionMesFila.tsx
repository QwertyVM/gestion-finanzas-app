'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { ArrowRight } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { TipoMesProyeccion } from '@/app/api/finanzas/anual/route';

export interface MesProyeccion {
  periodo: string;
  mesNombre: string;
  anio: number;
  mesNumero: number;
  tipoMes?: TipoMesProyeccion;
  ingresos: number;
  fijos: number;
  prestamos: number;
  gastos: number;
  totalEgresos: number;
  disponible: number;
  tasaAhorro?: number;
  esGrati: boolean;
  esUtilidad: boolean;
}

interface ProyeccionMesFilaProps {
  mes: MesProyeccion;
  mesActualPeriodo: string;
  moneda: string;
  onSelectMes: (periodo: string) => void;
}

export function ProyeccionMesFila({
  mes: m,
  mesActualPeriodo,
  moneda,
  onSelectMes,
}: ProyeccionMesFilaProps) {
  const positivo = m.disponible >= 0;
  const margen =
    m.tasaAhorro !== undefined
      ? m.tasaAhorro
      : m.ingresos > 0
        ? (m.disponible / m.ingresos) * 100
        : 0;
  const sinActividad =
    m.tipoMes === 'PASADO_SIN_ACTIVIDAD' || (m.ingresos === 0 && m.totalEgresos === 0);
  const esMesActual = m.tipoMes === 'ACTUAL' || m.periodo === mesActualPeriodo;
  const esHistorico = m.tipoMes === 'HISTORICO';
  const esProyectado = m.tipoMes === 'PROYECTADO';

  const margenTone = margen >= 20 ? 'mint' : margen > 0 ? 'amber' : 'rose';

  return (
    <tr
      onClick={() => {
        if (!sinActividad) onSelectMes(m.periodo);
      }}
      className={`transition ${
        sinActividad
          ? 'opacity-40 cursor-default select-none'
          : `hover:bg-muted/35 cursor-pointer ${esMesActual ? 'bg-primary-soft/35 font-medium' : ''}`
      }`}
    >
      <td className="py-3 px-3.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-semibold text-foreground text-sm">{m.mesNombre}</span>
          <span className="text-xs text-muted-foreground mr-1">{m.anio}</span>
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
          {m.esGrati && (
            <StatusBadge tone="amber" size="xs">
              Gratificación
            </StatusBadge>
          )}
          {m.esUtilidad && (
            <StatusBadge tone="mint" size="xs">
              Utilidades
            </StatusBadge>
          )}
        </div>
      </td>

      <td className="py-3 px-3.5 text-right money-value font-bold text-foreground text-sm whitespace-nowrap">
        {formatMoney(m.ingresos, moneda)}
      </td>

      <td className="py-3 px-3.5 text-right money-value font-semibold text-pastel-sky-fg text-sm whitespace-nowrap">
        {formatMoney(m.fijos, moneda)}
      </td>

      <td className="py-3 px-3.5 text-right money-value font-semibold text-pastel-lavender-fg text-sm whitespace-nowrap">
        {formatMoney(m.prestamos, moneda)}
      </td>

      <td className="py-3 px-3.5 text-right money-value font-semibold text-pastel-mint-fg text-sm whitespace-nowrap">
        {formatMoney(m.gastos, moneda)}
      </td>

      <td className="py-3 px-3.5 text-right money-value font-bold text-muted-foreground text-sm whitespace-nowrap">
        {formatMoney(m.totalEgresos, moneda)}
      </td>

      <td className="py-3 px-3.5 text-right money-value font-bold text-sm whitespace-nowrap">
        <span className={positivo ? 'text-foreground' : 'text-pastel-rose-fg'}>
          {formatMoney(m.disponible, moneda)}
        </span>
      </td>

      <td className="py-3 px-3.5 text-center whitespace-nowrap">
        {sinActividad ? (
          <span className="text-xs text-muted-foreground font-medium">—</span>
        ) : (
          <StatusBadge tone={margenTone} size="xs" className="money-value">
            {margen.toFixed(0)}%
          </StatusBadge>
        )}
      </td>

      <td
        className="py-3 px-3.5 text-center whitespace-nowrap"
        onClick={(e) => e.stopPropagation()}
      >
        {!sinActividad && (
          <button
            type="button"
            onClick={() => onSelectMes(m.periodo)}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
            title="Gestionar este mes"
            aria-label={`Gestionar ${m.mesNombre} ${m.anio}`}
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </td>
    </tr>
  );
}
