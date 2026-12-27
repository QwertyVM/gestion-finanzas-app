'use client';

import React from 'react';
import Link from 'next/link';
import { formatPeriodoLabel } from '@/lib/utils';
import {
  ChevronLeft,
  ChevronRight,
  BarChart3,
  Tag,
  Layers,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge, type PastelTone } from '@/components/common/StatusBadge';
import { SegmentedTabs, type SegmentedTabItem } from '@/components/common/SegmentedTabs';
import type { TabView } from './hooks/useExecutiveData';

const COMPROMISO_TONES: Record<string, PastelTone> = {
  BAJO: 'mint',
  MODERADO: 'sky',
  ALTO: 'amber',
  CRITICO: 'rose',
};

interface ExecutiveDashboardHeaderProps {
  periodo: string;
  irMesAnterior: () => void;
  irMesSiguiente: () => void;
  puedeIrMesAnterior: boolean;
  prefetchMesAnterior: () => void;
  prefetchMesSiguiente: () => void;
  esMesEspecial: boolean;
  labelEspecial: string;
  tabActiva: TabView;
  onTabChange: (tab: TabView) => void;
  totalCategorias: number;
  nivelCompromiso?: string;
  porcentajeComprometido?: number;
}

export function ExecutiveDashboardHeader({
  periodo,
  irMesAnterior,
  irMesSiguiente,
  puedeIrMesAnterior,
  prefetchMesAnterior,
  prefetchMesSiguiente,
  esMesEspecial,
  labelEspecial,
  tabActiva,
  onTabChange,
  totalCategorias,
  nivelCompromiso,
  porcentajeComprometido,
}: ExecutiveDashboardHeaderProps) {
  const tabs: SegmentedTabItem<TabView>[] = [
    { id: 'general', label: 'Visión General', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    {
      id: 'categorias',
      label: 'Categorías',
      icon: <Tag className="w-3.5 h-3.5" />,
      badge: (
        <span className="px-1.5 py-px rounded-full text-[10px] font-semibold bg-muted text-foreground">
          {totalCategorias}
        </span>
      ),
    },
    {
      id: 'tags',
      label: 'Tags & Clasificación',
      icon: <Layers className="w-3.5 h-3.5" />,
      badge: (
        <span className="flex items-center -space-x-1 ml-0.5">
          <span className="w-1.5 h-1.5 rounded-full bg-pastel-sky-fg" />
          <span className="w-1.5 h-1.5 rounded-full bg-pastel-lavender-fg" />
          <span className="w-1.5 h-1.5 rounded-full bg-pastel-indigo-fg" />
          <span className="w-1.5 h-1.5 rounded-full bg-pastel-mint-fg" />
        </span>
      ),
    },
  ];

  const badges = (
    <>
      <StatusBadge tone="neutral" size="sm" className="capitalize">
        {formatPeriodoLabel(periodo)}
      </StatusBadge>
      {nivelCompromiso && (
        <StatusBadge
          tone={COMPROMISO_TONES[nivelCompromiso] || 'sky'}
          size="xs"
          dot
          className="uppercase tracking-wider"
          title={`Nivel de compromiso: ${porcentajeComprometido}% de egresos fijos y deudas`}
        >
          Compromiso {nivelCompromiso}
        </StatusBadge>
      )}
      {esMesEspecial && labelEspecial && (
        <StatusBadge tone="amber" size="xs">
          <Sparkles className="w-3 h-3" />
          <span>{labelEspecial}</span>
        </StatusBadge>
      )}
    </>
  );

  const actions = (
    <>
      <div className="md:hidden inline-flex items-center gap-1 bg-muted/60 p-1 rounded-xl text-xs font-medium border border-border/60">
        <button
          type="button"
          onClick={irMesAnterior}
          onMouseEnter={prefetchMesAnterior}
          disabled={!puedeIrMesAnterior}
          className={`p-1.5 rounded-lg transition ${
            puedeIrMesAnterior
              ? 'hover:text-foreground text-muted-foreground cursor-pointer'
              : 'text-muted-foreground/30 cursor-not-allowed opacity-40'
          }`}
          title={puedeIrMesAnterior ? 'Mes anterior' : 'Primer mes con registros'}
          aria-label="Mes anterior"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <span className="capitalize px-2 text-foreground font-semibold">
          {formatPeriodoLabel(periodo)}
        </span>
        <button
          type="button"
          onClick={irMesSiguiente}
          onMouseEnter={prefetchMesSiguiente}
          className="p-1.5 hover:text-foreground text-muted-foreground rounded-lg transition cursor-pointer"
          title="Mes siguiente"
          aria-label="Mes siguiente"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <Link href="/finanzas-mes" className="hidden md:inline-flex btn-primary px-3.5 py-2">
        <span>Ver finanzas del mes</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </>
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="Dashboard Financiero"
        description="Inteligencia visual, análisis por categorías, tags y compromisos del mes."
        badge={badges}
        actions={actions}
      />
      <SegmentedTabs items={tabs} value={tabActiva} onChange={onTabChange} />
    </div>
  );
}
