'use client';

import React from 'react';
import { Minus, Plus, Repeat, Landmark, X } from 'lucide-react';
import type { TipoRecordModal } from '@/context/FinanzasContext';

interface RecordTypeSelectorProps {
  tipoActivo: TipoRecordModal;
  onTipoChange: (tipo: TipoRecordModal) => void;
  onClose: () => void;
}

export function RecordTypeSelector({
  tipoActivo,
  onTipoChange,
  onClose,
}: RecordTypeSelectorProps) {
  const tabs: Array<{
    id: TipoRecordModal;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    iconTone: string;
    activeTone: string;
  }> = [
    {
      id: 'GASTO',
      label: 'Gasto',
      icon: Minus,
      iconTone: 'text-pastel-rose-fg',
      activeTone: 'bg-pastel-rose-bg text-pastel-rose-fg border-pastel-rose-border shadow-2xs',
    },
    {
      id: 'INGRESO',
      label: 'Ingreso',
      icon: Plus,
      iconTone: 'text-pastel-mint-fg',
      activeTone: 'bg-pastel-mint-bg text-pastel-mint-fg border-pastel-mint-border shadow-2xs',
    },
    {
      id: 'FIJO',
      label: 'Fijo',
      icon: Repeat,
      iconTone: 'text-pastel-sky-fg',
      activeTone: 'bg-pastel-sky-bg text-pastel-sky-fg border-pastel-sky-border shadow-2xs',
    },
    {
      id: 'PRESTAMO',
      label: 'Préstamo',
      icon: Landmark,
      iconTone: 'text-pastel-lavender-fg',
      activeTone: 'bg-pastel-lavender-bg text-pastel-lavender-fg border-pastel-lavender-border shadow-2xs',
    },
  ];

  return (
    <div className="px-4 sm:px-6 pt-3 pb-3 border-b border-border/70 bg-surface-subtle/40 flex items-center justify-between gap-3 shrink-0">
      <div className="flex-1 max-w-md">
        <div className="grid grid-cols-4 p-1 bg-surface-subtle rounded-xl border border-border/70 gap-1">
          {tabs.map(({ id, label, icon: Icon, iconTone, activeTone }) => {
            const active = tipoActivo === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTipoChange(id)}
                className={`flex items-center justify-center gap-1 sm:gap-1.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  active
                    ? activeTone
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-card/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${iconTone}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        title="Cerrar (Esc)"
        aria-label="Cerrar"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}
