'use client';

import React from 'react';

interface TarjetaItem {
  id: string;
  nombre: string;
  banco?: string;
}

interface FijoPaymentMethodSelectorProps {
  metodoPago: 'EFECTIVO_DEBITO' | 'TRANSFERENCIA' | 'TARJETA_CREDITO';
  setMetodoPago: (m: 'EFECTIVO_DEBITO' | 'TRANSFERENCIA' | 'TARJETA_CREDITO') => void;
  tarjetaId: string;
  setTarjetaId: (id: string) => void;
  tarjetas: TarjetaItem[];
}

export function FijoPaymentMethodSelector({
  metodoPago,
  setMetodoPago,
  tarjetaId,
  setTarjetaId,
  tarjetas,
}: FijoPaymentMethodSelectorProps) {
  return (
    <>
      <div className="space-y-1.5 pt-1">
        <label className="font-semibold text-foreground">
          Forma de Pago:
        </label>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setMetodoPago('EFECTIVO_DEBITO')}
            className={`py-1.5 px-2 rounded-xl font-bold border transition text-center cursor-pointer text-xs ${
              metodoPago === 'EFECTIVO_DEBITO'
                ? 'bg-pastel-mint-bg text-pastel-mint-fg border-pastel-mint-border shadow-2xs'
                : 'bg-surface-subtle text-muted-foreground border-border/70 hover:bg-muted'
            }`}
          >
            💵 Efectivo
          </button>
          <button
            type="button"
            onClick={() => setMetodoPago('TRANSFERENCIA')}
            className={`py-1.5 px-2 rounded-xl font-bold border transition text-center cursor-pointer text-xs ${
              metodoPago === 'TRANSFERENCIA'
                ? 'bg-pastel-sky-bg text-pastel-sky-fg border-pastel-sky-border shadow-2xs'
                : 'bg-surface-subtle text-muted-foreground border-border/70 hover:bg-muted'
            }`}
          >
            🏦 Transferencia
          </button>
          <button
            type="button"
            onClick={() => {
              setMetodoPago('TARJETA_CREDITO');
              if (!tarjetaId && tarjetas.length > 0) {
                setTarjetaId(tarjetas[0].id);
              }
            }}
            className={`py-1.5 px-2 rounded-xl font-bold border transition text-center cursor-pointer text-xs ${
              metodoPago === 'TARJETA_CREDITO'
                ? 'bg-pastel-indigo-bg text-pastel-indigo-fg border-pastel-indigo-border shadow-2xs'
                : 'bg-surface-subtle text-muted-foreground border-border/70 hover:bg-muted'
            }`}
          >
            💳 Tarjeta
          </button>
        </div>
      </div>

      {metodoPago === 'TARJETA_CREDITO' && (
        <div className="space-y-1.5">
          <label className="font-semibold text-foreground">
            Tarjeta de Crédito:
          </label>
          <select
            value={tarjetaId}
            onChange={(e) => setTarjetaId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-input text-foreground text-xs font-semibold outline-none focus:ring-2 focus:ring-ring"
          >
            {tarjetas && tarjetas.length > 0 ? (
              tarjetas.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombre} ({t.banco || ''})
                </option>
              ))
            ) : (
              <option value="">No hay tarjetas registradas</option>
            )}
          </select>
        </div>
      )}
    </>
  );
}
