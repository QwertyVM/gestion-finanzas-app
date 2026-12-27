'use client';

import React from 'react';
import { formatPeriodoLabel } from '@/lib/utils';

interface PerfilVigenciaFieldProps {
  modoVigencia: 'ACTUAL' | 'PROXIMO' | 'PERSONALIZADO';
  periodoPersonalizado: string;
  periodoActual: string;
  onModoVigenciaChange: (val: 'ACTUAL' | 'PROXIMO' | 'PERSONALIZADO') => void;
  onPeriodoPersonalizadoChange?: (val: string) => void;
}

export function PerfilVigenciaField({
  modoVigencia,
  periodoPersonalizado,
  periodoActual,
  onModoVigenciaChange,
  onPeriodoPersonalizadoChange,
}: PerfilVigenciaFieldProps) {
  const [y, m] = (periodoActual || '2026-11').split('-').map(Number);
  const nextDate = new Date(y, m, 1);
  const proximoPeriodo = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}`;

  return (
    <div className="pt-1 space-y-1.5">
      <label className="text-[11px] font-medium text-muted-foreground block">
        ¿A partir de qué mes aplica el cambio?
      </label>
      <select
        value={modoVigencia}
        onChange={(e) => onModoVigenciaChange(e.target.value as 'ACTUAL' | 'PROXIMO' | 'PERSONALIZADO')}
        className="w-full px-2.5 py-1.5 rounded-lg border border-input bg-surface-subtle/60 text-foreground text-xs font-medium focus:ring-2 focus:ring-ring focus:outline-none"
      >
        <option value="ACTUAL">A partir del mes actual ({formatPeriodoLabel(periodoActual)})</option>
        <option value="PROXIMO">A partir del próximo mes ({formatPeriodoLabel(proximoPeriodo)})</option>
        <option value="PERSONALIZADO">Personalizado (elegir mes)</option>
      </select>

      {modoVigencia === 'PERSONALIZADO' && onPeriodoPersonalizadoChange && (
        <input
          type="month"
          value={periodoPersonalizado}
          onChange={(e) => onPeriodoPersonalizadoChange(e.target.value)}
          className="w-full px-2.5 py-1.5 rounded-lg border border-input bg-surface-subtle/60 text-foreground text-xs font-medium focus:ring-2 focus:ring-ring focus:outline-none"
        />
      )}
    </div>
  );
}
