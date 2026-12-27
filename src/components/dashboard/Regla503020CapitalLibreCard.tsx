'use client';

import React from 'react';
import Link from 'next/link';
import { formatMoney } from '@/lib/utils';
import { Sparkles, Shield, PiggyBank, Smile, ArrowRight, Gauge } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';

interface DistribucionRecomendada {
  deuda: number;
  ahorroEmergencia: number;
  estiloVida: number;
}

interface CapitalLibreData {
  monto: number;
  porcentaje: number;
  sugerencia: string;
  distribucionRecomendada: DistribucionRecomendada;
}

interface Regla503020CapitalLibreCardProps {
  capitalLibre: CapitalLibreData;
  moneda: string;
  esModeloAdaptativoDeuda?: boolean;
  onAsignarMeta?: (tipo: 'DEUDA' | 'EMERGENCIA' | 'ESTILO_VIDA' | 'LIBRE', monto: number) => void;
}

export function Regla503020CapitalLibreCard({
  capitalLibre,
  moneda,
  esModeloAdaptativoDeuda = false,
  onAsignarMeta,
}: Regla503020CapitalLibreCardProps) {
  if (!capitalLibre || capitalLibre.monto <= 0) return null;

  const { monto, porcentaje, sugerencia, distribucionRecomendada } = capitalLibre;

  return (
    <SurfaceCard padding="sm" className="border-pastel-amber-border bg-pastel-amber-bg/45 space-y-3">
      {/* Cabecera del Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-pastel-amber-border/70">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-pastel-amber-bg text-pastel-amber-fg border border-pastel-amber-border flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs font-bold uppercase tracking-wider text-pastel-amber-fg">
                Capital Libre Disponible
              </h3>
              <StatusBadge tone="amber" size="xs">
                Por Asignar
              </StatusBadge>
              {esModeloAdaptativoDeuda && (
                <StatusBadge tone="lavender" size="xs">
                  Prioridad: Desendeudamiento
                </StatusBadge>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Liquidez libre calculada sin inflar la cubeta de ahorro. Tú decides a qué rubro destinarla.
            </p>
          </div>
        </div>

        <div className="text-right self-end sm:self-auto">
          <div className="text-xl sm:text-2xl font-bold money-value text-foreground">
            {formatMoney(monto, moneda)}
          </div>
          <span className="text-[11px] font-semibold text-pastel-amber-fg">
            {porcentaje}% del ingreso neto
          </span>
        </div>
      </div>

      {/* Sugerencia Consultora */}
      <p className="text-xs text-muted-foreground leading-relaxed">
        <strong className="text-foreground font-semibold">Consejo Consultor: </strong>
        {sugerencia}
      </p>

      {/* Botones de Redistribución Rápida */}
      {onAsignarMeta && (
        <div className="pt-1 flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-semibold text-foreground mr-1">
            Redistribuir con 1 clic:
          </span>

          {distribucionRecomendada.deuda > 0 && (
            <button
              type="button"
              onClick={() => onAsignarMeta('DEUDA', distribucionRecomendada.deuda)}
              className="btn-secondary px-2.5 py-1.5 text-pastel-lavender-fg border-pastel-lavender-border bg-card"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Amortizar Deuda ({formatMoney(distribucionRecomendada.deuda, moneda)})</span>
            </button>
          )}

          {distribucionRecomendada.ahorroEmergencia > 0 && (
            <button
              type="button"
              onClick={() => onAsignarMeta('EMERGENCIA', distribucionRecomendada.ahorroEmergencia)}
              className="btn-secondary px-2.5 py-1.5 text-pastel-mint-fg border-pastel-mint-border bg-card"
            >
              <PiggyBank className="w-3.5 h-3.5" />
              <span>Fondo Tranquilidad ({formatMoney(distribucionRecomendada.ahorroEmergencia, moneda)})</span>
            </button>
          )}

          {distribucionRecomendada.estiloVida > 0 && (
            <button
              type="button"
              onClick={() => onAsignarMeta('ESTILO_VIDA', distribucionRecomendada.estiloVida)}
              className="btn-secondary px-2.5 py-1.5 text-pastel-sky-fg border-pastel-sky-border bg-card"
            >
              <Smile className="w-3.5 h-3.5" />
              <span>Estilo de Vida ({formatMoney(distribucionRecomendada.estiloVida, moneda)})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onAsignarMeta('LIBRE', monto)}
            className="btn-primary px-2.5 py-1.5 ml-auto"
          >
            <span>Personalizar</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Puente Operativo: Dinero para Vivir el Próximo Mes */}
      <div className="pt-2 border-t border-pastel-amber-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <span className="text-xs text-foreground/85">
          ¿Este dinero es lo que necesitas para subsistir el próximo mes (comidas, gasolina)?
        </span>
        <Link
          href="/presupuesto-operativo"
          className="btn-primary px-3 py-1.5 shrink-0 self-start sm:self-auto"
        >
          <Gauge className="w-3.5 h-3.5" />
          <span>Planificar Dinero para Vivir</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </SurfaceCard>
  );
}
