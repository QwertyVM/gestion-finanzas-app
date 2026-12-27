'use client';

import React from 'react';
import Link from 'next/link';
import { Calculator, Landmark, ArrowRight } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';

export function SimuladorEmptyState() {
  return (
    <EmptyState
      icon={<Calculator className="w-5 h-5" />}
      tone="lavender"
      title="Sin préstamos activos registrados"
      description="Tu cuenta actualmente no tiene créditos o préstamos bancarios registrados. Al crear un préstamo en Fijos y Préstamos, podrás calcular aquí el ahorro en intereses y reducción de plazo."
      action={
        <Link href="/fijos-y-prestamos" className="btn-primary px-4 py-2">
          <Landmark className="w-3.5 h-3.5" />
          <span>Ir a Fijos y Préstamos</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      }
    />
  );
}
