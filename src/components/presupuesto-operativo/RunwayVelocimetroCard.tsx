'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { Coffee, CalendarDays, Clock, Zap, Calendar } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { SemanaRunwayItem } from '@/lib/finanzas-service';
import { RunwaySemanasGrid } from './RunwaySemanasGrid';

interface RunwayVelocimetroCardProps {
  nombreMesDestino: string;
  diasTotales: number;
  semanasTotales?: number;
  semanasCompletas?: number;
  diasRemanentes?: number;
  textoPeriodo?: string;
  limiteDiario: number;
  limiteSemanal: number;
  desgloseSemanas: SemanaRunwayItem[];
  moneda: string;
  diaPagoSueldo?: number;
  nombreSobre?: string;
  montoAsignado?: number;
  porcentajeAsignado?: number;
  onCambiarDiaPago?: (dia: number) => void;
}

export function RunwayVelocimetroCard({
  nombreMesDestino,
  diasTotales,
  semanasCompletas,
  diasRemanentes,
  textoPeriodo,
  limiteDiario,
  limiteSemanal,
  desgloseSemanas,
  moneda,
  diaPagoSueldo = 30,
  nombreSobre = 'Bolsillo Personal & Ocio Flexible',
  montoAsignado = 0,
  porcentajeAsignado = 0,
  onCambiarDiaPago,
}: RunwayVelocimetroCardProps) {
  const detallePeriodo =
    textoPeriodo ||
    (semanasCompletas !== undefined
      ? `${semanasCompletas} semanas y ${diasRemanentes || 0} días (${diasTotales} días)`
      : `${diasTotales} días en total`);

  return (
    <SurfaceCard padding="md" className="space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-border/60">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-pastel-lavender-bg text-pastel-lavender-fg border border-pastel-lavender-border flex items-center justify-center shrink-0">
            <Coffee className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                Runway &amp; Ritmo de Ocio ({nombreMesDestino})
              </h3>
              <StatusBadge tone="lavender" size="sm" className="money-value">
                <span>{nombreSobre}:</span>
                <strong className="font-bold">{formatMoney(montoAsignado, moneda)}</strong>
                <span>({porcentajeAsignado}%)</span>
              </StatusBadge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Velocidad máxima de gasto personal para subsistir hasta el próximo día de pago.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
          {onCambiarDiaPago && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-surface-subtle px-2.5 py-1 rounded-xl border border-border/70">
              <Calendar className="w-3.5 h-3.5 text-pastel-lavender-fg" />
              <span>Día de cobro:</span>
              <select
                value={diaPagoSueldo}
                onChange={(e) => onCambiarDiaPago(Number(e.target.value))}
                className="bg-transparent font-bold text-foreground focus:outline-hidden cursor-pointer"
              >
                {[20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31].map((d) => (
                  <option key={d} value={d} className="bg-popover text-popover-foreground">
                    Día {d}
                  </option>
                ))}
              </select>
            </div>
          )}

          <StatusBadge tone="neutral" size="sm" className="money-value">
            {detallePeriodo}
          </StatusBadge>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-2xl bg-pastel-lavender-bg/70 border border-pastel-lavender-border flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-xs font-semibold uppercase text-pastel-lavender-fg flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>Tope Diario de Ocio</span>
            </span>
            <div className="text-2xl sm:text-3xl font-bold money-value text-pastel-lavender-fg">
              {formatMoney(limiteDiario, moneda)}
              <span className="text-xs font-normal text-muted-foreground"> / día</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Café diario, meriendas fuera o compras de impulso sin culpa.
            </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-pastel-lavender-bg border border-pastel-lavender-border text-pastel-lavender-fg flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5" />
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-surface-subtle border border-border/70 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-xs font-semibold uppercase text-muted-foreground flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-pastel-indigo-fg" />
              <span>Tope Semanal de Ocio</span>
            </span>
            <div className="text-2xl sm:text-3xl font-bold money-value text-foreground">
              {formatMoney(limiteSemanal, moneda)}
              <span className="text-xs font-normal text-muted-foreground"> / sem</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Para salidas de fin de semana, cenas, cine o entretenimiento.
            </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-pastel-indigo-bg border border-pastel-indigo-border text-pastel-indigo-fg flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
        </div>
      </div>

      <RunwaySemanasGrid desgloseSemanas={desgloseSemanas} moneda={moneda} />

      <div className="pt-2 border-t border-border/60 text-xs text-muted-foreground flex items-center justify-between flex-wrap gap-2">
        <span>
          Presupuesto de{' '}
          <strong className="text-foreground money-value">
            {formatMoney(montoAsignado, moneda)}
          </strong>{' '}
          asignado exclusivamente para ocio en {nombreMesDestino}.
        </span>
        <StatusBadge tone="lavender" size="xs" className="money-value">
          {semanasCompletas !== undefined
            ? `${semanasCompletas} sem. + ${diasRemanentes || 0}d`
            : `${diasTotales}d`}{' '}
          de cobertura
        </StatusBadge>
      </div>
    </SurfaceCard>
  );
}
