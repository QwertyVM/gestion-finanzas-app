'use client';

import React from 'react';
import { MonthYearPicker } from '@/components/common/MonthYearPicker';
import { FijoCurrencyAmountInput } from './FijoCurrencyAmountInput';
import { FijoPaymentMethodSelector } from './FijoPaymentMethodSelector';

interface TarjetaItem {
  id: string;
  nombre: string;
  banco?: string;
  diaCorte?: number;
}

interface FijoFormFieldsProps {
  concepto: string;
  setConcepto: (v: string) => void;
  moneda: 'PEN' | 'USD';
  setMoneda: (m: 'PEN' | 'USD') => void;
  monto: string;
  setMonto: (v: string) => void;
  montoUSD: string;
  setMontoUSD: (v: string) => void;
  tc: string;
  setTc: (v: string) => void;
  configTc: number;
  mesInicio: string;
  setMesInicio: (v: string) => void;
  mesFin: string;
  setMesFin: (v: string) => void;
  diaVencimiento?: number;
  setDiaVencimiento?: (v: number) => void;
  metodoPago: 'EFECTIVO_DEBITO' | 'TRANSFERENCIA' | 'TARJETA_CREDITO';
  setMetodoPago: (m: 'EFECTIVO_DEBITO' | 'TRANSFERENCIA' | 'TARJETA_CREDITO') => void;
  tarjetaId: string;
  setTarjetaId: (id: string) => void;
  tarjetas: TarjetaItem[];
  categoriaId?: string;
  setCategoriaId?: (v: string) => void;
  tag?: string;
  setTag?: (v: string) => void;
  categorias?: Array<{ id: string; nombre: string }>;
}

export function FijoFormFields({
  concepto,
  setConcepto,
  moneda,
  setMoneda,
  monto,
  setMonto,
  montoUSD,
  setMontoUSD,
  tc,
  setTc,
  configTc,
  mesInicio,
  setMesInicio,
  mesFin,
  setMesFin,
  diaVencimiento = 30,
  setDiaVencimiento,
  metodoPago,
  setMetodoPago,
  tarjetaId,
  setTarjetaId,
  tarjetas,
  categoriaId,
  setCategoriaId,
  tag,
  setTag,
  categorias,
}: FijoFormFieldsProps) {
  return (
    <>
      <div className="space-y-1.5">
        <label className="font-semibold text-foreground">
          Concepto (ej. Alquiler, Internet, Gimnasio):
        </label>
        <input
          type="text"
          required
          placeholder="Ej: Internet Fibra Óptica"
          value={concepto}
          onChange={(e) => setConcepto(e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-input outline-none focus:ring-2 focus:ring-ring text-foreground"
        />
      </div>

      <FijoCurrencyAmountInput
        moneda={moneda}
        setMoneda={setMoneda}
        monto={monto}
        setMonto={setMonto}
        montoUSD={montoUSD}
        setMontoUSD={setMontoUSD}
        tc={tc}
        setTc={setTc}
        configTc={configTc}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <label className="font-semibold text-foreground">
            Día de Vencimiento:
          </label>
          <input
            type="number"
            min={1}
            max={31}
            value={diaVencimiento}
            onChange={(e) => setDiaVencimiento ? setDiaVencimiento(Math.min(31, Math.max(1, parseInt(e.target.value) || 1))) : undefined}
            placeholder="Ej: 15"
            className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-input outline-none focus:ring-2 focus:ring-ring text-foreground text-xs money-value font-medium"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-semibold text-foreground">
            Mes de Inicio:
          </label>
          <MonthYearPicker
            value={mesInicio}
            onChange={setMesInicio}
            accentColor="sky"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-semibold text-foreground">
            Mes de Fin (opcional):
          </label>
          <MonthYearPicker
            value={mesFin}
            onChange={setMesFin}
            accentColor="sky"
            optional
          />
        </div>
      </div>

      {categorias && setCategoriaId && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="font-semibold text-foreground">
              Categoría (50/30/20):
            </label>
            <select
              value={categoriaId || ''}
              onChange={(e) => setCategoriaId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-input outline-none focus:ring-2 focus:ring-ring text-foreground text-xs"
            >
              <option value="">Selecciona categoría</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-foreground">
              Minitag (opcional):
            </label>
            <input
              type="text"
              placeholder="Ej: Vivienda, Servicios..."
              value={tag || ''}
              onChange={(e) => setTag ? setTag(e.target.value) : undefined}
              className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-input outline-none focus:ring-2 focus:ring-ring text-foreground text-xs"
            />
          </div>
        </div>
      )}

      <FijoPaymentMethodSelector
        metodoPago={metodoPago}
        setMetodoPago={setMetodoPago}
        tarjetaId={tarjetaId}
        setTarjetaId={setTarjetaId}
        tarjetas={tarjetas}
      />
    </>
  );
}
