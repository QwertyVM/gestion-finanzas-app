'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Landmark } from 'lucide-react';
import { formatMoney } from '@/lib/utils';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge, type PastelTone } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { ExecutiveLoansTable, type LoanItem } from './ExecutiveLoansTable';

interface ExecutiveLoansSectionProps {
  prestamosActivos: LoanItem[];
  moneda: string;
}

const getStatusTone = (estado: string): PastelTone => {
  if (estado === 'PAGADO') return 'mint';
  if (estado === 'ADELANTADO') return 'indigo';
  return 'amber';
};

const getStatusLabel = (estado: string) => {
  if (estado === 'PAGADO') return 'Pagado';
  if (estado === 'ADELANTADO') return 'Adelantado';
  return 'Pendiente';
};

export function ExecutiveLoansSection({ prestamosActivos, moneda }: ExecutiveLoansSectionProps) {
  const router = useRouter();
  const handleNavigate = () => router.push('/fijos-y-prestamos');

  return (
    <SurfaceCard padding="md" className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Créditos &amp; Préstamos Activos
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Seguimiento de amortización de cuotas y saldo restante.
          </p>
        </div>
        <Link href="/fijos-y-prestamos" className="btn-secondary px-3 py-1.5 shrink-0">
          <span>Gestionar</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {prestamosActivos.length === 0 ? (
        <EmptyState
          icon={<Landmark className="w-5 h-5" />}
          tone="lavender"
          title="Sin préstamos activos"
          description="No tienes préstamos bancarios registrados en este periodo."
        />
      ) : (
        <>
          {/* Móvil: Tarjetas táctiles de préstamos */}
          <div className="md:hidden divide-y divide-border/50">
            {prestamosActivos.map((p) => (
              <div
                key={`mob-p-${p.id}`}
                onClick={handleNavigate}
                className="p-3.5 space-y-2.5 cursor-pointer hover:bg-muted/30 transition rounded-xl"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                      <StatusBadge tone="lavender" size="xs">
                        {p.banco}
                      </StatusBadge>
                      <span className="text-[10px] text-muted-foreground money-value">
                        Día {p.diaPago}
                      </span>
                      {p.monedaOriginal === 'USD' && p.montoOriginal && (
                        <StatusBadge tone="amber" size="xs">
                          ${p.montoOriginal.toFixed(2)} USD
                        </StatusBadge>
                      )}
                    </div>
                    <h4 className="font-semibold text-xs text-foreground truncate">{p.concepto}</h4>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="money-value font-bold text-xs text-foreground block">
                      {formatMoney(p.montoCuota, moneda)}
                    </span>
                    <span className="text-[10px] text-muted-foreground block">cuota</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>
                      Cuota {p.cuotaActual}/{p.cuotasTotales} ({p.progreso}%)
                    </span>
                    <span className="money-value">Saldo: ~ {formatMoney(p.saldoAprox, moneda)}</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-pastel-lavender-fg rounded-full transition-all"
                      style={{ width: `${p.progreso}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <ExecutiveLoansTable
            prestamosActivos={prestamosActivos}
            moneda={moneda}
            onRowClick={handleNavigate}
            getStatusTone={getStatusTone}
            getStatusLabel={getStatusLabel}
          />
        </>
      )}
    </SurfaceCard>
  );
}
