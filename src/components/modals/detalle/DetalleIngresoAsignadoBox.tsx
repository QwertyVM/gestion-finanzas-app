'use client';

import React, { useState, useEffect } from 'react';
import { Wallet, Pencil, Check, X } from 'lucide-react';
import { formatMoney } from '@/lib/utils';
import type { DetalleItemData } from './types';

interface DetalleIngresoAsignadoBoxProps {
  item: DetalleItemData;
  ingresosMes?: Array<{
    id: string;
    concepto: string;
    tipo: string;
    monto: number;
    disponible?: number;
  }>;
  onCambiarIngresoAsignado?: (item: DetalleItemData, ingresoId: string | null) => Promise<void>;
  monedaSimbolo?: string;
}

export function DetalleIngresoAsignadoBox({
  item,
  ingresosMes = [],
  onCambiarIngresoAsignado,
  monedaSimbolo = 'S/',
}: DetalleIngresoAsignadoBoxProps) {
  const [editando, setEditando] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(item.ingresoId || '');

  useEffect(() => {
    setSelectedId(item.ingresoId || '');
  }, [item.ingresoId]);

  // Si no hay ingresos en el mes
  if (!ingresosMes || ingresosMes.length === 0) {
    return null;
  }

  // Si solo hay 1 ingreso en el mes
  if (ingresosMes.length === 1) {
    const unicoIngreso = ingresosMes[0];
    return (
      <div className="p-3 rounded-xl bg-pastel-amber-bg/45 border border-pastel-amber-border space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-pastel-amber-fg flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5" />
            <span>Ingreso que cubre este gasto</span>
          </span>
          <span className="text-[10px] bg-pastel-amber-bg border border-pastel-amber-border text-pastel-amber-fg px-2 py-0.5 rounded-full font-medium">
            1 fuente en este mes
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-semibold text-foreground flex items-center gap-1.5">
            {unicoIngreso.concepto}
          </span>
          <span className="text-[11px] money-value text-muted-foreground">
            {formatMoney(unicoIngreso.monto, monedaSimbolo)}
          </span>
        </div>
        <p className="text-[11px] text-muted-foreground pt-0.5 leading-relaxed">
          Este mes solo tiene 1 ingreso registrado. Para asignar gastos a fuentes diferenciadas (ej. <strong>Gratificación</strong> o <strong>Bono</strong>), registra otro ingreso con <strong>&quot;+ Ingreso&quot;</strong> o navega a <strong>Diciembre</strong>.
        </p>
      </div>
    );
  }

  const ingresoAsignado = ingresosMes.find((i) => i.id === item.ingresoId);

  const handleGuardar = async (nuevoId: string) => {
    if (!onCambiarIngresoAsignado) return;
    try {
      setSaving(true);
      await onCambiarIngresoAsignado(item, nuevoId || null);
      setSelectedId(nuevoId);
      setEditando(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-3 rounded-xl bg-pastel-amber-bg/45 border border-pastel-amber-border space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-pastel-amber-fg flex items-center gap-1.5">
          <Wallet className="w-3.5 h-3.5" />
          <span>Ingreso que cubre este gasto</span>
        </span>
        {onCambiarIngresoAsignado && !editando && (
          <button
            type="button"
            onClick={() => {
              setSelectedId(item.ingresoId || '');
              setEditando(true);
            }}
            className="text-[11px] font-semibold text-pastel-amber-fg hover:underline flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          >
            <Pencil className="w-3 h-3" />
            <span>Cambiar</span>
          </button>
        )}
      </div>

      {!editando ? (
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-foreground">
            {ingresoAsignado ? (
              <span className="inline-flex items-center gap-1.5 text-pastel-amber-fg">
                {ingresoAsignado.concepto}
              </span>
            ) : (
              <span className="text-muted-foreground font-normal">
                Por defecto (Sueldo / General)
              </span>
            )}
          </span>
          {ingresoAsignado && (
            <span className="text-[10px] money-value text-muted-foreground">
              Total fuente: {formatMoney(ingresoAsignado.monto, monedaSimbolo)}
            </span>
          )}
        </div>
      ) : (
        <div className="space-y-1.5 pt-1">
          <div className="grid grid-cols-1 gap-1">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleGuardar('')}
              className={`px-2.5 py-1.5 rounded-lg text-xs border text-left flex items-center justify-between transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                !selectedId
                  ? 'bg-pastel-indigo-bg text-pastel-indigo-fg border-pastel-indigo-border font-semibold'
                  : 'bg-card text-muted-foreground border-border hover:text-foreground'
              }`}
            >
              <span>Por defecto (Sueldo / General)</span>
              {!selectedId && <Check className="w-3.5 h-3.5" />}
            </button>

            {ingresosMes.map((ing) => {
              const isSel = selectedId === ing.id;
              return (
                <button
                  key={ing.id}
                  type="button"
                  disabled={saving}
                  onClick={() => handleGuardar(ing.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs border text-left flex items-center justify-between transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isSel
                      ? 'bg-pastel-amber-bg text-pastel-amber-fg border-pastel-amber-border font-semibold'
                      : 'bg-card text-foreground border-border hover:bg-surface-subtle'
                  }`}
                >
                  <div className="truncate">
                    <span className="font-medium block truncate">{ing.concepto}</span>
                    <span className="text-[10px] money-value opacity-85">
                      Monto: {formatMoney(ing.monto, monedaSimbolo)}
                    </span>
                  </div>
                  {isSel && <Check className="w-3.5 h-3.5 shrink-0 ml-1.5" />}
                </button>
              );
            })}
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => setEditando(false)}
              className="btn-secondary px-2.5 py-1 text-[11px]"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
