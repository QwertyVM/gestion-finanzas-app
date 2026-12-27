'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { CreditCard, Wallet, ArrowUpRight } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { EmptyState } from '@/components/common/EmptyState';

export interface MetodoPagoStats {
  metodo: string;
  label: string;
  total: number;
  porcentaje: number;
  conteo: number;
  color: string;
}

export interface TarjetaStats {
  id: string;
  nombre: string;
  banco: string;
  color: string;
  total: number;
  porcentaje: number;
}

interface ExecutiveTagsPaymentMethodsProps {
  metodosPago: MetodoPagoStats[];
  tarjetas: TarjetaStats[];
  moneda: string;
  selectedTarjetaId?: string | null;
  onSelectTarjeta?: (tarjetaId: string | null) => void;
}

export function ExecutiveTagsPaymentMethods({
  metodosPago,
  tarjetas,
  moneda,
  selectedTarjetaId,
  onSelectTarjeta,
}: ExecutiveTagsPaymentMethodsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* CANALES / MÉTODOS DE PAGO */}
      <SurfaceCard padding="md" className="lg:col-span-6 space-y-4">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 text-primary" />
            <span>Egresos por Medio de Pago</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Tarjeta de Crédito vs Efectivo / Débito vs Transferencias.
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          {metodosPago.map((mp) => (
            <div key={mp.metodo} className="p-3 rounded-xl bg-surface-subtle border border-border/70 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: mp.color || 'var(--chart-fixed)' }} />
                  <span className="text-xs font-semibold text-foreground">{mp.label}</span>
                </div>
                <div className="text-xs money-value font-bold text-foreground">
                  {formatMoney(mp.total, moneda)}{' '}
                  <span className="text-muted-foreground font-normal text-[11px]">({mp.porcentaje}%)</span>
                </div>
              </div>
              <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ backgroundColor: mp.color || 'var(--chart-fixed)', width: `${mp.porcentaje}%` }}
                />
              </div>
              <div className="text-[10px] text-muted-foreground text-right money-value">
                {mp.conteo} transacciones
              </div>
            </div>
          ))}
        </div>
      </SurfaceCard>

      {/* TARJETAS DE CRÉDITO ACTIVAS */}
      <SurfaceCard padding="md" className="lg:col-span-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-primary" />
              <span>Consumo por Tarjeta de Crédito</span>
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Haz clic en cualquier tarjeta para filtrar sus gastos abajo.
            </p>
          </div>
          {selectedTarjetaId && onSelectTarjeta && (
            <button
              type="button"
              onClick={() => onSelectTarjeta(null)}
              className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
            >
              Ver todas
            </button>
          )}
        </div>

        {tarjetas.length === 0 ? (
          <EmptyState
            icon={<CreditCard className="w-5 h-5" />}
            tone="indigo"
            title="Sin consumos con tarjeta"
            description="No hay gastos con tarjeta de crédito en este periodo."
          />
        ) : (
          <div className="space-y-2.5 pt-1">
            {tarjetas.map((t) => {
              const estaSeleccionada = selectedTarjetaId === t.id;
              return (
                <div
                  key={t.id}
                  onClick={() => onSelectTarjeta?.(estaSeleccionada ? null : t.id)}
                  className={`p-3.5 rounded-xl border transition cursor-pointer active:scale-[0.99] space-y-2 ${
                    estaSeleccionada
                      ? 'bg-primary-soft/50 border-primary ring-2 ring-primary/25 shadow-xs'
                      : 'bg-surface-subtle hover:bg-muted/60 border-border/70'
                  }`}
                  title="Haz clic para filtrar los gastos de esta tarjeta"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3.5 h-3.5 rounded-md shrink-0 shadow-2xs"
                        style={{ backgroundColor: t.color || 'var(--chart-fixed)' }}
                      />
                      <div>
                        <div className="text-xs font-bold text-foreground flex items-center gap-1.5">
                          <span>{t.nombre}</span>
                          <ArrowUpRight className="w-3 h-3 text-muted-foreground/60" />
                        </div>
                        <div className="text-[10px] text-muted-foreground font-medium">{t.banco}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs money-value font-bold text-foreground">
                        {formatMoney(t.total, moneda)}
                      </div>
                      <div className="text-[10px] text-muted-foreground money-value">
                        {t.porcentaje}% de los egresos
                      </div>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ backgroundColor: t.color || 'var(--chart-fixed)', width: `${t.porcentaje}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SurfaceCard>
    </div>
  );
}
