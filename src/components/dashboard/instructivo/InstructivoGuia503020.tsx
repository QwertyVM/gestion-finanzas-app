'use client';

import React, { useState, useEffect } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SegmentedTabs } from '@/components/common/SegmentedTabs';
import { InstructivoPasosRegistro } from './InstructivoPasosRegistro';
import { InstructivoEjemplosCategorias } from './InstructivoEjemplosCategorias';
import { InstructivoMinitagsTip } from './InstructivoMinitagsTip';

interface InstructivoGuia503020Props {
  onOpenRecordModal?: (tipo: 'INGRESO' | 'GASTO') => void;
}

export function InstructivoGuia503020({ onOpenRecordModal }: InstructivoGuia503020Props) {
  const [abierto, setAbierto] = useState<boolean>(true);
  const [tabActiva, setTabActiva] = useState<'EJEMPLOS' | 'PASOS'>('EJEMPLOS');

  useEffect(() => {
    try {
      const guardado = localStorage.getItem('finanzas_instructivo_abierto');
      if (guardado !== null) {
        setAbierto(guardado === 'true');
      }
    } catch {
      // Ignorar errores de localStorage
    }
  }, []);

  const toggleAbierto = () => {
    const nuevoEstado = !abierto;
    setAbierto(nuevoEstado);
    try {
      localStorage.setItem('finanzas_instructivo_abierto', String(nuevoEstado));
    } catch {
      // Silencioso
    }
  };

  if (!abierto) {
    return (
      <SurfaceCard
        padding="sm"
        className="flex items-center justify-between gap-3 text-xs"
      >
        <div className="flex items-center gap-2 text-muted-foreground">
          <div className="w-7 h-7 rounded-lg bg-pastel-indigo-bg text-pastel-indigo-fg border border-pastel-indigo-border flex items-center justify-center shrink-0">
            <BookOpen className="w-3.5 h-3.5" />
          </div>
          <span className="font-medium text-foreground">
            Instructivo de Registro &amp; Modelo 50/30/20
          </span>
          <span className="hidden sm:inline text-muted-foreground/60">·</span>
          <span className="hidden sm:inline text-muted-foreground text-[11px]">
            Aprende a clasificar gastos, cuotas y usar #minitags
          </span>
        </div>

        <button
          type="button"
          onClick={toggleAbierto}
          className="btn-secondary px-2.5 py-1.5 shrink-0"
        >
          <span>Ver guía</span>
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </SurfaceCard>
    );
  }

  return (
    <SurfaceCard padding="md" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border/60">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-pastel-indigo-bg text-pastel-indigo-fg border border-pastel-indigo-border flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                Instructivo: Registro de Gastos y Modelo 50/30/20
              </h3>
              <StatusBadge tone="indigo" size="xs">
                Guía Rápida
              </StatusBadge>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Descubre cómo estructurar tus egresos para mantener equilibrio financiero.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <SegmentedTabs
            size="sm"
            value={tabActiva}
            onChange={setTabActiva}
            ariaLabel="Secciones del instructivo"
            items={[
              { id: 'EJEMPLOS', label: 'Ejemplos 50/30/20' },
              { id: 'PASOS', label: 'Cómo Registrar' },
            ]}
          />

          <button
            type="button"
            onClick={toggleAbierto}
            className="p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
            title="Ocultar guía"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
        </div>
      </div>

      {tabActiva === 'EJEMPLOS' ? (
        <InstructivoEjemplosCategorias />
      ) : (
        <InstructivoPasosRegistro onOpenRecordModal={onOpenRecordModal} />
      )}

      <InstructivoMinitagsTip />
    </SurfaceCard>
  );
}
