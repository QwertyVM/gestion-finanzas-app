'use client';

import React from 'react';
import { PrestamosTabla } from './PrestamosTabla';

interface FijosPrestamosSectionProps {
  prestamos: any[];
  moneda: string;
  loadingAction: string | null;
  onEditarBase: (prestamo: any) => void;
  onEliminar: (id: string, concepto: string) => Promise<void>;
}

export function FijosPrestamosSection({
  prestamos,
  moneda,
  loadingAction,
  onEditarBase,
  onEliminar,
}: FijosPrestamosSectionProps) {
  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
          Préstamos Bancarios
        </h2>
        <p className="text-xs text-muted-foreground">
          Cuotas mensuales fijas, progreso de amortización y saldo pendiente por liquidar.
        </p>
      </div>

      <PrestamosTabla
        prestamos={prestamos}
        moneda={moneda}
        loadingAction={loadingAction}
        onEditarBase={onEditarBase}
        onEliminar={onEliminar}
      />
    </div>
  );
}
