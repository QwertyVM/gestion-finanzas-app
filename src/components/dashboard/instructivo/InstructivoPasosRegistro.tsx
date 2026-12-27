'use client';

import React from 'react';
import { PlusCircle, Layers, Tag, CheckCircle2, ArrowRight } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';

interface InstructivoPasosRegistroProps {
  onOpenRecordModal?: (tipo: 'INGRESO' | 'GASTO') => void;
}

export function InstructivoPasosRegistro({ onOpenRecordModal }: InstructivoPasosRegistroProps) {
  const pasos = [
    {
      numero: '1',
      titulo: 'Inicia el Registro',
      icono: PlusCircle,
      color: 'bg-pastel-sky-bg text-pastel-sky-fg border-pastel-sky-border',
      descripcion:
        'Haz clic en el botón "+ Gasto" superior o en el botón "+" de la sección que corresponda a tu compromiso.',
    },
    {
      numero: '2',
      titulo: 'Elige la Clasificación',
      icono: Layers,
      color: 'bg-pastel-amber-bg text-pastel-amber-fg border-pastel-amber-border',
      descripcion:
        'Elige si es Costo Fijo, Préstamo, Tarjeta de Crédito (cuotas) o Gasto Variable. Esto organiza tu flujo operativo.',
    },
    {
      numero: '3',
      titulo: 'Categoría 50/30/20 y #Minitag',
      icono: Tag,
      color: 'bg-pastel-mint-bg text-pastel-mint-fg border-pastel-mint-border',
      descripcion:
        'Asigna una de las 3 grandes categorías (Necesidad, Deseo o Ahorro) y añade un #minitag (ej. #Supermercado).',
    },
    {
      numero: '4',
      titulo: 'Monitorea el Pago',
      icono: CheckCircle2,
      color: 'bg-pastel-lavender-bg text-pastel-lavender-fg border-pastel-lavender-border',
      descripcion:
        'Márcalo como Pagado cuando lo liquides o déjalo en Pendiente para controlar lo que te falta pagar este mes.',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {pasos.map((paso) => {
          const Icon = paso.icono;
          return (
            <SurfaceCard
              key={paso.numero}
              variant="interactive"
              padding="sm"
              className="flex flex-col justify-between space-y-2.5"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`w-7 h-7 rounded-lg border flex items-center justify-center font-bold text-xs ${paso.color}`}
                  >
                    {paso.numero}
                  </span>
                  <Icon className="w-4 h-4 text-muted-foreground" />
                </div>
                <h4 className="text-xs font-semibold text-foreground tracking-tight">
                  {paso.titulo}
                </h4>
                <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                  {paso.descripcion}
                </p>
              </div>
            </SurfaceCard>
          );
        })}
      </div>

      {onOpenRecordModal && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-surface-subtle border border-border/70 text-xs">
          <p className="text-muted-foreground text-[11px]">
            <strong className="text-foreground font-semibold">Consejo:</strong> Si compras en
            cuotas con tarjeta, ingresa el monto total o de la cuota y el sistema calculará la serie
            mensual automáticamente.
          </p>
          <button
            type="button"
            onClick={() => onOpenRecordModal('GASTO')}
            className="btn-primary px-3 py-1.5 shrink-0"
          >
            <span>Registrar un Gasto Ahora</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
