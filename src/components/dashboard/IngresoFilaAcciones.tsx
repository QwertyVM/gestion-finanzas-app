'use client';

import React, { useState } from 'react';
import { CheckCircle2, Trash2, Edit2 } from 'lucide-react';
import type { IngresoItem } from './IngresoCardMobile';

interface IngresoFilaAccionesProps {
  ing: IngresoItem;
  onToggleRecibido: (ingreso: IngresoItem) => void;
  onEliminarIngreso: (id: string) => void;
  onEditarSueldo?: (montoActual: number) => void;
  onEditarIngreso?: (ingreso: IngresoItem) => void;
}

export function IngresoFilaAcciones({
  ing,
  onToggleRecibido,
  onEliminarIngreso,
  onEditarSueldo,
  onEditarIngreso,
}: IngresoFilaAccionesProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="flex items-center justify-end gap-1">
      <button
        type="button"
        onClick={() => onToggleRecibido(ing)}
        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer"
        title={ing.recibido ? 'Marcar como por recibir' : 'Marcar como recibido'}
      >
        <CheckCircle2
          className={`w-3.5 h-3.5 ${ing.recibido ? 'text-pastel-mint-fg' : 'text-muted-foreground'}`}
        />
      </button>

      {(onEditarIngreso || (ing.tipo === 'SUELDO' && onEditarSueldo)) && (
        <button
          type="button"
          onClick={() => (onEditarIngreso ? onEditarIngreso(ing) : onEditarSueldo?.(ing.monto))}
          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary transition cursor-pointer"
          title="Modificar ingreso"
        >
          <Edit2 className="w-3.5 h-3.5" />
        </button>
      )}

      {ing.tipo !== 'SUELDO' &&
        (confirmDelete ? (
          <div className="inline-flex items-center gap-1 bg-pastel-rose-bg border border-pastel-rose-border px-1.5 py-0.5 rounded-lg text-[10px] animate-in fade-in">
            <span className="text-pastel-rose-fg font-semibold">¿Borrar?</span>
            <button
              type="button"
              onClick={() => {
                setConfirmDelete(false);
                onEliminarIngreso(ing.id);
              }}
              className="px-1.5 py-px bg-destructive text-destructive-foreground rounded font-bold transition hover:opacity-90 cursor-pointer"
            >
              Sí
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-1 text-muted-foreground hover:text-foreground transition cursor-pointer"
            >
              No
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="p-1.5 rounded-lg hover:bg-pastel-rose-bg text-muted-foreground hover:text-pastel-rose-fg transition cursor-pointer"
            title="Eliminar ingreso"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        ))}
    </div>
  );
}
