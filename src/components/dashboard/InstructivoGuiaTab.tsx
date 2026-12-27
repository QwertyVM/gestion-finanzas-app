'use client';

import React, { useState } from 'react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { SegmentedTabs } from '@/components/common/SegmentedTabs';
import { InstructivoEjemplosCategorias } from './instructivo/InstructivoEjemplosCategorias';
import { InstructivoPasosRegistro } from './instructivo/InstructivoPasosRegistro';
import { InstructivoMinitagsTip } from './instructivo/InstructivoMinitagsTip';

interface InstructivoGuiaTabProps {
  onOpenRecordModal?: (tipo: 'INGRESO' | 'GASTO') => void;
}

export function InstructivoGuiaTab({ onOpenRecordModal }: InstructivoGuiaTabProps) {
  const [subTab, setSubTab] = useState<'EJEMPLOS' | 'PASOS'>('EJEMPLOS');

  return (
    <SurfaceCard padding="md" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border/60">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Guía Práctica: Registro y Metodología 50/30/20
          </h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Aprende a clasificar gastos, cuotas y estructurar tus finanzas personales.
          </p>
        </div>

        <SegmentedTabs
          size="sm"
          value={subTab}
          onChange={setSubTab}
          ariaLabel="Secciones de la guía práctica"
          items={[
            { id: 'EJEMPLOS', label: 'Ejemplos 50/30/20' },
            { id: 'PASOS', label: 'Cómo Registrar' },
          ]}
        />
      </div>

      {subTab === 'EJEMPLOS' ? (
        <InstructivoEjemplosCategorias />
      ) : (
        <InstructivoPasosRegistro onOpenRecordModal={onOpenRecordModal} />
      )}

      <InstructivoMinitagsTip />
    </SurfaceCard>
  );
}
