'use client';

import React from 'react';
import { HeroPeriodoNav } from './HeroPeriodoNav';
import { Plus, Calendar, Sparkles } from 'lucide-react';
import { formatPeriodoLabel } from '@/lib/utils';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';

interface FinanzasMesHeaderProps {
  periodo: string;
  irMesAnterior: () => void;
  irMesSiguiente: () => void;
  puedeIrMesAnterior?: boolean;
  esMesEspecial: boolean;
  labelEspecial?: string;
  openRecordModal: (tipo: 'INGRESO' | 'GASTO') => void;
}

export function FinanzasMesHeader({
  periodo,
  irMesAnterior,
  irMesSiguiente,
  puedeIrMesAnterior = true,
  esMesEspecial,
  labelEspecial,
  openRecordModal,
}: FinanzasMesHeaderProps) {
  const mesLabel = formatPeriodoLabel(periodo);

  return (
    <SurfaceCard
      padding="md"
      className="flex flex-col md:flex-row items-center justify-between gap-4"
    >
      <div className="w-full md:w-auto flex flex-col md:flex-row items-center md:items-start gap-3">
        <div className="md:hidden w-full flex justify-center">
          <HeroPeriodoNav
            periodo={periodo}
            irMesAnterior={irMesAnterior}
            irMesSiguiente={irMesSiguiente}
            puedeIrMesAnterior={puedeIrMesAnterior}
            esMesEspecial={esMesEspecial}
            labelEspecial={labelEspecial}
          />
        </div>

        <div className="hidden md:flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-pastel-indigo-bg text-pastel-indigo-fg border border-pastel-indigo-border flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-semibold text-foreground tracking-tight capitalize">
                Finanzas de {mesLabel}
              </h1>
              {esMesEspecial && labelEspecial && (
                <StatusBadge tone="amber" size="xs">
                  <Sparkles className="w-3 h-3" />
                  <span>{labelEspecial}</span>
                </StatusBadge>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Control mensual de compromisos, compras e ingresos asignados
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 w-full md:w-auto">
        <button
          type="button"
          onClick={() => openRecordModal('GASTO')}
          className="btn-primary h-9 px-4 flex-1 md:flex-none"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Registrar Gasto</span>
          <kbd className="hidden lg:inline-block ml-1 px-1.5 py-px text-[10px] bg-white/20 dark:bg-black/20 rounded font-mono font-normal">
            N
          </kbd>
        </button>

        <button
          type="button"
          onClick={() => openRecordModal('INGRESO')}
          className="btn-secondary h-9 px-3.5 flex-1 md:flex-none"
        >
          <Plus className="w-3.5 h-3.5 text-muted-foreground" />
          <span>Ingreso</span>
        </button>
      </div>
    </SurfaceCard>
  );
}
