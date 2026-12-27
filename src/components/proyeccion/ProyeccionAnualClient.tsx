'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFinanzas } from '@/context/FinanzasContext';
import { Skeleton } from '@/components/common/Skeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { SegmentedTabs } from '@/components/common/SegmentedTabs';
import { TableShell } from '@/components/common/TableShell';
import { MesProyeccion } from './ProyeccionMesFila';
import { ProyeccionMesCardMobile } from './ProyeccionMesCardMobile';
import { ProyeccionKpisResumen } from './ProyeccionKpisResumen';
import { ProyeccionTablaDesktop } from './ProyeccionTablaDesktop';
import { ProyeccionBannerEmpty } from './ProyeccionBannerEmpty';
import { getCurrentPeriodo, NOMBRES_MESES } from '@/lib/utils';
import type { TotalesProyeccion } from '@/app/api/finanzas/anual/route';

const YEARS = [
  { id: '2026', label: '2026' },
  { id: '2027', label: '2027' },
];

export function ProyeccionAnualClient() {
  const router = useRouter();
  const { setPeriodo, resumen } = useFinanzas();
  const [datosAnio, setDatosAnio] = useState<MesProyeccion[]>([]);
  const [totalesActual, setTotalesActual] = useState<TotalesProyeccion | undefined>(undefined);
  const [totalesProyectado, setTotalesProyectado] = useState<TotalesProyeccion | undefined>(
    undefined
  );
  const [loading, setLoading] = useState(true);

  const realCurrentPeriodo = getCurrentPeriodo();
  const initialYear = realCurrentPeriodo ? parseInt(realCurrentPeriodo.split('-')[0], 10) : 2026;
  const [anioSeleccionado, setAnioSeleccionado] = useState(initialYear || 2026);
  const moneda = resumen?.config?.monedaSimbolo || 'S/';

  useEffect(() => {
    async function loadAnio() {
      setLoading(true);
      try {
        const res = await fetch(`/api/finanzas/anual?anio=${anioSeleccionado}`);
        if (!res.ok) throw new Error('Error al cargar datos anuales');
        const data = await res.json();

        if (Array.isArray(data)) {
          setDatosAnio(data);
        } else {
          setDatosAnio(data.meses || []);
          setTotalesActual(data.totalesActual);
          setTotalesProyectado(data.totalesProyectado);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadAnio();
  }, [anioSeleccionado]);

  const fallbackTotales = useMemo(() => {
    const meses = datosAnio.filter(
      (m) => m.tipoMes !== 'PASADO_SIN_ACTIVIDAD' && (m.ingresos > 0 || m.totalEgresos > 0)
    );
    const totalIngresos = meses.reduce((acc, m) => acc + (m.ingresos || 0), 0);
    const totalFijos = meses.reduce((acc, m) => acc + (m.fijos || 0), 0);
    const totalPrestamos = meses.reduce((acc, m) => acc + (m.prestamos || 0), 0);
    const totalGastos = meses.reduce((acc, m) => acc + (m.gastos || 0), 0);
    const totalEgresos = meses.reduce((acc, m) => acc + (m.totalEgresos || 0), 0);
    const totalDisponible = meses.reduce((acc, m) => acc + (m.disponible || 0), 0);
    return {
      totalIngresos,
      totalFijos,
      totalPrestamos,
      totalGastos,
      totalEgresos,
      totalDisponible,
      tasaAhorroPromedio: totalIngresos > 0 ? (totalDisponible / totalIngresos) * 100 : 0,
      cantidadMeses: meses.length,
    };
  }, [datosAnio]);

  const totProyectadoFinal = totalesProyectado || fallbackTotales;
  const mesActualIdx = parseInt(realCurrentPeriodo.split('-')[1], 10) - 1;
  const mesActualNombre = NOMBRES_MESES[mesActualIdx] || 'Noviembre';

  const handleSelectMes = (mesPeriodo: string) => {
    setPeriodo(mesPeriodo);
    router.push('/');
  };

  const estaEnCero =
    !loading && totProyectadoFinal.totalIngresos === 0 && totProyectadoFinal.totalEgresos === 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Proyección Anual & Flujo de Caja"
        description="Previsión de liquidez y compromisos futuros vs real ejecutado a la fecha."
        actions={
          <SegmentedTabs
            items={YEARS}
            value={String(anioSeleccionado)}
            onChange={(val) => setAnioSeleccionado(Number(val))}
          />
        }
      />

      {!loading && !estaEnCero && (
        <ProyeccionKpisResumen
          anio={anioSeleccionado}
          totalesActual={totalesActual}
          totalesProyectado={totProyectadoFinal}
          mesActualNombre={mesActualNombre}
          moneda={moneda}
        />
      )}

      {estaEnCero && <ProyeccionBannerEmpty moneda={moneda} />}

      {loading ? (
        <TableShell className="p-4 space-y-3">
          <div className="flex justify-between pb-3 border-b border-border/60">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-20" />
          </div>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex justify-between items-center py-2.5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </TableShell>
      ) : (
        <TableShell>
          <div className="md:hidden divide-y divide-border/50">
            {datosAnio.map((m) => (
              <ProyeccionMesCardMobile
                key={m.periodo}
                mes={m}
                moneda={moneda}
                esMesActual={m.periodo === realCurrentPeriodo}
                onSelectMes={handleSelectMes}
              />
            ))}
          </div>

          <ProyeccionTablaDesktop
            datosAnio={datosAnio}
            realCurrentPeriodo={realCurrentPeriodo}
            moneda={moneda}
            onSelectMes={handleSelectMes}
            anio={anioSeleccionado}
            totalesActual={totalesActual}
            totalesProyectado={totProyectadoFinal}
            mesActualNombre={mesActualNombre}
          />
        </TableShell>
      )}
    </div>
  );
}
