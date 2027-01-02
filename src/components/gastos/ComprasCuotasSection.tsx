'use client';

import React, { useState, useMemo } from 'react';
import { TableSkeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { Layers, Search, X, ArrowUpDown } from 'lucide-react';
import { ComprasCuotasMetrics } from './ComprasCuotasMetrics';
import { ComprasCuotasTable } from './ComprasCuotasTable';

interface ResumenCuotasBackend {
  totalCompras: number;
  totalFinanciado: number;
  saldoPendienteTotal: number;
  cuotaMensualSuma: number;
  totalCuotasRestantes: number;
}

interface ComprasCuotasSectionProps {
  comprasCuotas: any[];
  resumenCuotas?: ResumenCuotasBackend | null;
  loadingCuotas: boolean;
  moneda: string;
  compraDesplegada: string | null;
  onToggleDesplegar: (padreId: string) => void;
  deletingCompraId: string | null;
  onEliminarCompraCompleta: (compra: any) => void;
}

type SortCuotas = 'relevancia' | 'cuota_desc' | 'saldo_desc' | 'cuotas_restantes';

export function ComprasCuotasSection({
  comprasCuotas,
  resumenCuotas,
  loadingCuotas,
  moneda,
  compraDesplegada,
  onToggleDesplegar,
  deletingCompraId,
  onEliminarCompraCompleta,
}: ComprasCuotasSectionProps) {
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState<SortCuotas>('relevancia');

  const comprasFiltradas = useMemo(() => {
    let result = comprasCuotas;
    if (busqueda.trim()) {
      const term = busqueda.toLowerCase().trim();
      result = result.filter(
        (c) =>
          c.conceptoBase?.toLowerCase().includes(term) ||
          c.tarjetaNombre?.toLowerCase().includes(term) ||
          c.categoriaNombre?.toLowerCase().includes(term)
      );
    }

    return [...result].sort((a, b) => {
      if (orden === 'cuota_desc') return (b.montoCuota || 0) - (a.montoCuota || 0);
      if (orden === 'saldo_desc') return (b.saldoPendiente || 0) - (a.saldoPendiente || 0);
      if (orden === 'cuotas_restantes') return (a.pendientes || 0) - (b.pendientes || 0);
      return 0;
    });
  }, [comprasCuotas, busqueda, orden]);

  return (
    <div className="space-y-4">
      {resumenCuotas && resumenCuotas.totalCompras > 0 && (
        <ComprasCuotasMetrics
          totalCompras={resumenCuotas.totalCompras}
          totalFinanciado={resumenCuotas.totalFinanciado}
          saldoPendienteTotal={resumenCuotas.saldoPendienteTotal}
          cuotaMensualSuma={resumenCuotas.cuotaMensualSuma}
          totalCuotasRestantes={resumenCuotas.totalCuotasRestantes}
          moneda={moneda}
        />
      )}

      {comprasCuotas.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative w-full sm:max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              placeholder="Buscar compra o tarjeta..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-card border border-input text-xs focus:ring-2 focus:ring-ring outline-none text-foreground placeholder:text-muted-foreground transition"
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => setBusqueda('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5 cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="inline-flex items-center gap-1.5 bg-card px-2.5 py-1.5 rounded-xl border border-input text-xs self-start sm:self-auto">
            <ArrowUpDown className="w-3.5 h-3.5 text-muted-foreground" />
            <select
              value={orden}
              onChange={(e) => setOrden(e.target.value as SortCuotas)}
              className="bg-transparent text-xs text-foreground font-medium outline-none cursor-pointer"
            >
              <option value="relevancia">Más recientes</option>
              <option value="cuota_desc">Mayor cuota mensual</option>
              <option value="saldo_desc">Mayor saldo pendiente</option>
              <option value="cuotas_restantes">Próximas a terminar</option>
            </select>
          </div>
        </div>
      )}

      {loadingCuotas ? (
        <TableSkeleton rows={4} />
      ) : comprasCuotas.length === 0 ? (
        <EmptyState
          icon={<Layers className="w-5 h-5" />}
          tone="indigo"
          title="No tienes compras en cuotas registradas"
          description="Cuando registres una compra con tarjeta en 2 o más cuotas aparecerá consolidada aquí."
        />
      ) : comprasFiltradas.length === 0 ? (
        <EmptyState
          icon={<Search className="w-5 h-5" />}
          tone="neutral"
          title="Sin coincidencias"
          description={`No se encontraron compras que coincidan con "${busqueda}".`}
        />
      ) : (
        <ComprasCuotasTable
          compras={comprasFiltradas}
          moneda={moneda}
          compraDesplegada={compraDesplegada}
          deletingCompraId={deletingCompraId}
          onToggleDesplegar={onToggleDesplegar}
          onEliminarCompraCompleta={onEliminarCompraCompleta}
        />
      )}
    </div>
  );
}
