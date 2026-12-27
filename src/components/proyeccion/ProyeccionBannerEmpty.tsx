'use client';

import React from 'react';
import Link from 'next/link';
import { Settings, Sparkles } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';

interface ProyeccionBannerEmptyProps {
  moneda: string;
}

export function ProyeccionBannerEmpty({ moneda }: ProyeccionBannerEmptyProps) {
  return (
    <EmptyState
      icon={<Sparkles className="w-5 h-5" />}
      tone="indigo"
      title={`Proyección anual inicializada en ${moneda} 0.00`}
      description="Configura tu sueldo base en tu perfil para proyectar tus ingresos y márgenes de ahorro."
      action={
        <Link href="/perfil" className="btn-primary px-3.5 py-2">
          <Settings className="w-3.5 h-3.5" />
          <span>Configurar en Mi Perfil</span>
        </Link>
      }
    />
  );
}
