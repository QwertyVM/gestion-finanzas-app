'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { Pencil } from 'lucide-react';
import { DetalleMontoEditForm } from './DetalleMontoEditForm';
import { StatusBadge } from '@/components/common/StatusBadge';

interface DetalleMontoHeroProps {
  monto: number;
  monedaSimbolo?: string;
  monedaOriginal?: string;
  montoOriginal?: number | null;
  tipoCambio?: number;
  editandoMonto: boolean;
  montoEditInput: string;
  savingMonto: boolean;
  modoEdicion: 'SOLES' | 'DOLARES';
  montoUsdEdit: string;
  tcEdit: string;
  permitirEditar?: boolean;
  onStartEditMonto: () => void;
  onCancelEditMonto: () => void;
  onChangeMontoInput: (val: string) => void;
  onChangeModoEdicion: (modo: 'SOLES' | 'DOLARES') => void;
  onChangeMontoUsd: (val: string) => void;
  onChangeTc: (val: string) => void;
  onGuardarMonto: () => void;
}

export function DetalleMontoHero({
  monto,
  monedaSimbolo = 'S/',
  monedaOriginal,
  montoOriginal,
  tipoCambio = 4.0,
  editandoMonto,
  montoEditInput,
  savingMonto,
  modoEdicion,
  montoUsdEdit,
  tcEdit,
  permitirEditar = true,
  onStartEditMonto,
  onCancelEditMonto,
  onChangeMontoInput,
  onChangeModoEdicion,
  onChangeMontoUsd,
  onChangeTc,
  onGuardarMonto,
}: DetalleMontoHeroProps) {
  const isUsd = monedaOriginal === 'USD' || (montoOriginal !== undefined && montoOriginal !== null);

  return (
    <div className="bg-surface-subtle border border-border/80 rounded-xl p-4 transition-all">
      {!editandoMonto ? (
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-2xl sm:text-3xl font-bold text-foreground money-value">
                {formatMoney(monto, monedaSimbolo)}
              </span>
              {isUsd && montoOriginal && (
                <StatusBadge tone="sky" size="xs">
                  ${montoOriginal.toFixed(2)} USD (TC S/ {tipoCambio.toFixed(2)})
                </StatusBadge>
              )}
            </div>
            <span className="text-[11px] text-muted-foreground mt-0.5 block">
              Monto programado para este mes
            </span>
          </div>

          {permitirEditar && (
            <button
              type="button"
              onClick={onStartEditMonto}
              className="btn-secondary px-2.5 py-1 text-xs"
              title="Modificar monto de este mes"
            >
              <Pencil className="w-3 h-3" />
              <span>Modificar</span>
            </button>
          )}
        </div>
      ) : (
        <DetalleMontoEditForm
          monedaSimbolo={monedaSimbolo}
          montoEditInput={montoEditInput}
          savingMonto={savingMonto}
          modoEdicion={modoEdicion}
          montoUsdEdit={montoUsdEdit}
          tcEdit={tcEdit}
          onCancelEditMonto={onCancelEditMonto}
          onChangeMontoInput={onChangeMontoInput}
          onChangeModoEdicion={onChangeModoEdicion}
          onChangeMontoUsd={onChangeMontoUsd}
          onChangeTc={onChangeTc}
          onGuardarMonto={onGuardarMonto}
        />
      )}
    </div>
  );
}
