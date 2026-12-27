'use client';

import React from 'react';
import type { SaludFinancieraKPIs } from '@/lib/finanzas-service';
import { formatMoney } from '@/lib/utils';
import { Scale, PiggyBank, CreditCard, AlertTriangle } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge, type PastelTone } from '@/components/common/StatusBadge';

interface SaludFinancieraScorecardProps {
  salud?: SaludFinancieraKPIs;
  moneda: string;
}

const getBadgeTone = (estado: string): PastelTone => {
  switch (estado) {
    case 'OPTIMO':
    case 'FLEXIBLE':
    case 'SALUDABLE':
    case 'SUPERAVIT':
      return 'mint';
    case 'PRECAUCION':
    case 'MODERADO':
    case 'CUMPLIDO':
      return 'amber';
    default:
      return 'rose';
  }
};

export function SaludFinancieraScorecard({ salud, moneda }: SaludFinancieraScorecardProps) {
  if (!salud) return null;

  const { dti, rigidez, ahorro, dependenciaCredito } = salud;
  const esSaludGlobalOptima = dti.estado === 'OPTIMO' && rigidez.estado !== 'CRITICO';

  const ratios = [
    {
      key: 'dti',
      icon: <Scale className="w-3.5 h-3.5 text-primary" />,
      label: 'Endeudamiento (DTI)',
      title: 'Debt to Income: Porcentaje de tus ingresos destinado al pago de préstamos y cuotas',
      badge: dti.label,
      tone: getBadgeTone(dti.estado),
      porcentaje: dti.porcentaje,
      metaLabel: 'Límite: < 30%',
      barWidth: Math.min(100, (dti.porcentaje / 40) * 100),
      barColor: dti.porcentaje > 35 ? 'bg-pastel-rose-fg' : dti.porcentaje > 25 ? 'bg-pastel-amber-fg' : 'bg-pastel-mint-fg',
      footerLabel: 'Deudas del mes:',
      footerValue: formatMoney(dti.totalDeudas, moneda),
    },
    {
      key: 'rigidez',
      icon: <AlertTriangle className="w-3.5 h-3.5 text-pastel-amber-fg" />,
      label: 'Rigidez de Flujo',
      title: 'Porcentaje de tus ingresos atado a gastos fijos y deudas que no puedes cancelar de inmediato',
      badge: rigidez.label,
      tone: getBadgeTone(rigidez.estado),
      porcentaje: rigidez.porcentaje,
      metaLabel: 'Límite: < 65%',
      barWidth: Math.min(100, (rigidez.porcentaje / 80) * 100),
      barColor: rigidez.porcentaje > 75 ? 'bg-pastel-rose-fg' : rigidez.porcentaje > 65 ? 'bg-pastel-amber-fg' : 'bg-pastel-mint-fg',
      footerLabel: 'Comprometido:',
      footerValue: formatMoney(rigidez.totalComprometido, moneda),
    },
    {
      key: 'ahorro',
      icon: <PiggyBank className="w-3.5 h-3.5 text-pastel-mint-fg" />,
      label: 'Tasa de Ahorro',
      badge: ahorro.estado === 'SUPERAVIT' ? 'Superávit' : ahorro.estado === 'CUMPLIDO' ? 'Cumplido' : 'Déficit',
      tone: getBadgeTone(ahorro.estado),
      porcentaje: ahorro.tasaAhorro,
      metaLabel: `Meta: ${formatMoney(ahorro.metaAhorro, moneda)}`,
      barWidth: Math.min(100, Math.max(0, ahorro.tasaAhorro)),
      barColor: 'bg-pastel-mint-fg',
      footerLabel: 'Disponible neto:',
      footerValue: formatMoney(ahorro.disponibleNeto, moneda),
    },
    {
      key: 'tc',
      icon: <CreditCard className="w-3.5 h-3.5 text-pastel-indigo-fg" />,
      label: 'Uso de Tarjeta (TC)',
      badge: dependenciaCredito.label,
      tone: getBadgeTone(dependenciaCredito.estado),
      porcentaje: dependenciaCredito.porcentaje,
      metaLabel: 'del egreso total',
      barWidth: Math.min(100, dependenciaCredito.porcentaje),
      barColor: dependenciaCredito.porcentaje > 70 ? 'bg-pastel-amber-fg' : 'bg-pastel-indigo-fg',
      footerLabel: 'Efectivo/Débito:',
      footerValue: formatMoney(dependenciaCredito.totalDebitoEfectivo, moneda),
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Ratios Financieros Clave (Banca &amp; Consultoría)
          </h2>
          <StatusBadge
            tone={esSaludGlobalOptima ? 'mint' : 'amber'}
            size="xs"
            dot
            className="uppercase tracking-wider"
          >
            {esSaludGlobalOptima ? 'Salud Financiera Estable' : 'Monitoreo de Alerta'}
          </StatusBadge>
        </div>
        <span className="text-[11px] text-muted-foreground font-medium">Metas bancarias recomendadas</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {ratios.map((item) => (
          <SurfaceCard key={item.key} variant="interactive" padding="sm" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span
                className="text-xs text-muted-foreground font-medium flex items-center gap-1.5"
                title={item.title}
              >
                {item.icon}
                <span>{item.label}</span>
              </span>
              <StatusBadge tone={item.tone} size="xs">
                {item.badge}
              </StatusBadge>
            </div>

            <div className="space-y-1">
              <div className="flex items-baseline justify-between">
                <div className="text-2xl font-bold text-foreground money-value">
                  {item.porcentaje}%
                </div>
                <span className="text-[11px] text-muted-foreground font-medium">{item.metaLabel}</span>
              </div>
              <div className="h-1.5 w-full bg-muted/60 rounded-full overflow-hidden">
                <div
                  style={{ width: `${item.barWidth}%` }}
                  className={`h-full rounded-full transition-all ${item.barColor}`}
                />
              </div>
            </div>

            <div className="text-[11px] text-muted-foreground pt-1.5 border-t border-border/50 flex justify-between">
              <span>{item.footerLabel}</span>
              <span className="money-value font-semibold text-foreground">{item.footerValue}</span>
            </div>
          </SurfaceCard>
        ))}
      </div>
    </div>
  );
}
