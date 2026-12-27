'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { StatusBadge, type PastelTone } from '@/components/common/StatusBadge';

export interface LoanItem {
  id: string;
  banco: string;
  concepto: string;
  cuotaActual: number;
  cuotasTotales: number;
  progreso: number;
  montoCuota: number;
  saldoAprox: number;
  estado: string;
  diaPago: number;
  monedaOriginal?: string;
  montoOriginal?: number | null;
}

interface ExecutiveLoansTableProps {
  prestamosActivos: LoanItem[];
  moneda: string;
  onRowClick: () => void;
  getStatusTone: (estado: string) => PastelTone;
  getStatusLabel: (estado: string) => string;
}

export function ExecutiveLoansTable({
  prestamosActivos,
  moneda,
  onRowClick,
  getStatusTone,
  getStatusLabel,
}: ExecutiveLoansTableProps) {
  return (
    <div className="hidden md:block overflow-x-auto">
      <table className="w-full text-left text-xs border-collapse">
        <thead className="bg-surface-subtle/80 text-muted-foreground text-[11px] border-b border-border/70">
          <tr>
            <th scope="col" className="py-2.5 px-3 font-semibold">Banco / Concepto</th>
            <th scope="col" className="py-2.5 px-3 font-semibold">Cuota</th>
            <th scope="col" className="py-2.5 px-3 text-center font-semibold">Día Pago</th>
            <th scope="col" className="py-2.5 px-3 text-right font-semibold">Cuota Mensual</th>
            <th scope="col" className="py-2.5 px-3 text-right font-semibold">Saldo Restante</th>
            <th scope="col" className="py-2.5 px-3 text-center font-semibold">Estado</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/45">
          {prestamosActivos.map((p) => (
            <tr
              key={p.id}
              onClick={onRowClick}
              className="hover:bg-muted/35 transition cursor-pointer"
              title="Ver detalle en Fijos y Préstamos"
            >
              <td className="py-2.5 px-3">
                <div className="font-medium text-foreground text-xs">{p.concepto}</div>
                <div className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                  <span>{p.banco}</span>
                  {p.monedaOriginal === 'USD' && p.montoOriginal && (
                    <span className="text-[10px] text-muted-foreground">
                      · ${p.montoOriginal.toFixed(2)} USD
                    </span>
                  )}
                </div>
              </td>
              <td className="py-2.5 px-3 min-w-[140px]">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      Cuota {p.cuotaActual} de {p.cuotasTotales}
                    </span>
                    <span className="money-value">{p.progreso}%</span>
                  </div>
                  <div className="w-full h-1 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-pastel-lavender-fg rounded-full transition-all"
                      style={{ width: `${p.progreso}%` }}
                    />
                  </div>
                </div>
              </td>
              <td className="py-2.5 px-3 text-center text-muted-foreground whitespace-nowrap">
                Día {p.diaPago}
              </td>
              <td className="py-2.5 px-3 text-right money-value font-medium text-foreground whitespace-nowrap">
                {formatMoney(p.montoCuota, moneda)}
              </td>
              <td className="py-2.5 px-3 text-right money-value font-medium text-foreground whitespace-nowrap">
                ~ {formatMoney(p.saldoAprox, moneda)}
              </td>
              <td className="py-2.5 px-3 text-center whitespace-nowrap">
                <StatusBadge tone={getStatusTone(p.estado)} size="xs" dot>
                  {getStatusLabel(p.estado)}
                </StatusBadge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
