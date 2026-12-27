'use client';

import { useState, useMemo } from 'react';
import { Home, Landmark, Layers, ShoppingBag } from 'lucide-react';
import type { EgresoItemConClasificacion } from './useEgresosDragDrop';

export type FiltroEstado = 'PENDIENTE' | 'ADELANTADO' | 'PAGADO' | 'TODOS';
export type FiltroEgreso = 'TODOS' | 'FIJOS' | 'PRESTAMOS' | 'CUOTAS' | 'VARIABLES';

interface UseEgresosFiltrosProps {
  listaActivaEgresos: EgresoItemConClasificacion[];
  sueldoPrincipal?: any;
}

export function useEgresosFiltros({
  listaActivaEgresos,
  sueldoPrincipal,
}: UseEgresosFiltrosProps) {
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>('PENDIENTE');
  const [filtroEgreso, setFiltroEgreso] = useState<FiltroEgreso>('TODOS');
  const [filtroFuenteIngreso, setFiltroFuenteIngreso] = useState<string>('TODOS');
  const [busquedaTexto, setBusquedaTexto] = useState<string>('');
  const [seccionesColapsadas, setSeccionesColapsadas] = useState<Record<string, boolean>>({});

  const toggleColapsarSeccion = (seccionId: string) => {
    setSeccionesColapsadas((prev) => ({
      ...prev,
      [seccionId]: !prev[seccionId],
    }));
  };

  const toggleColapsarTodas = (colapsar: boolean) => {
    setSeccionesColapsadas({
      FIJOS: colapsar,
      PRESTAMOS: colapsar,
      CUOTAS: colapsar,
      VARIABLES: colapsar,
    });
  };

  // Filtrado reactivo por Clasificación
  const egresosPorClasificacion = useMemo(() => {
    return listaActivaEgresos.filter((item) => {
      if (filtroEgreso === 'FIJOS') return item.clasificacion === 'FIJO';
      if (filtroEgreso === 'PRESTAMOS') return item.clasificacion === 'PRESTAMO';
      if (filtroEgreso === 'CUOTAS') return item.clasificacion === 'CUOTA';
      if (filtroEgreso === 'VARIABLES') return item.clasificacion === 'VARIABLE';
      return true;
    });
  }, [listaActivaEgresos, filtroEgreso]);

  // Filtrado reactivo por Estado, Fuente de Ingreso y Búsqueda por Texto
  const egresosFiltrados = useMemo(() => {
    const q = busquedaTexto.trim().toLowerCase();

    return egresosPorClasificacion.filter((item) => {
      if (filtroEstado !== 'TODOS' && item.estado !== filtroEstado) return false;

      if (filtroFuenteIngreso !== 'TODOS') {
        const esFiltroSueldo = filtroFuenteIngreso === sueldoPrincipal?.id || filtroFuenteIngreso === 'SUELDO';
        if (esFiltroSueldo) {
          if (item.ingresoId && item.ingresoId !== sueldoPrincipal?.id) return false;
        } else {
          if (item.ingresoId !== filtroFuenteIngreso) return false;
        }
      }

      if (q) {
        const matchConcepto = item.concepto?.toLowerCase().includes(q);
        const matchTag = item.tag?.toLowerCase().includes(q);
        const matchCategoria = item.categoria?.toLowerCase().includes(q);
        const matchTarjeta = item.tarjetaNombre?.toLowerCase().includes(q);
        const matchBanco = item.banco?.toLowerCase().includes(q);
        if (!matchConcepto && !matchTag && !matchCategoria && !matchTarjeta && !matchBanco) {
          return false;
        }
      }

      return true;
    });
  }, [egresosPorClasificacion, filtroEstado, filtroFuenteIngreso, sueldoPrincipal, busquedaTexto]);

  // Secciones estructuradas sincronizadas con backend
  const seccionesCompromisos = useMemo(() => {
    const config = [
      {
        id: 'FIJOS',
        clasificacion: 'FIJO',
        titulo: 'Compras fijas',
        descripcion: 'Gastos recurrentes y servicios regulares',
        icono: Home,
        headerBg: 'bg-pastel-sky-bg/60',
        iconBg: 'bg-pastel-sky-bg text-pastel-sky-fg border border-pastel-sky-border',
        badgeBg: 'bg-pastel-sky-bg',
        badgeText: 'text-pastel-sky-fg',
        badgeBorder: 'border-pastel-sky-border',
        colorKey: 'sky',
      },
      {
        id: 'PRESTAMOS',
        clasificacion: 'PRESTAMO',
        titulo: 'Préstamos bancarios',
        descripcion: 'Cuotas mensuales de financiamiento y créditos',
        icono: Landmark,
        headerBg: 'bg-pastel-lavender-bg/60',
        iconBg: 'bg-pastel-lavender-bg text-pastel-lavender-fg border border-pastel-lavender-border',
        badgeBg: 'bg-pastel-lavender-bg',
        badgeText: 'text-pastel-lavender-fg',
        badgeBorder: 'border-pastel-lavender-border',
        colorKey: 'purple',
      },
      {
        id: 'CUOTAS',
        clasificacion: 'CUOTA',
        titulo: 'Compras a cuotas',
        descripcion: 'Compras en cuotas con tarjeta de crédito',
        icono: Layers,
        headerBg: 'bg-pastel-indigo-bg/60',
        iconBg: 'bg-pastel-indigo-bg text-pastel-indigo-fg border border-pastel-indigo-border',
        badgeBg: 'bg-pastel-indigo-bg',
        badgeText: 'text-pastel-indigo-fg',
        badgeBorder: 'border-pastel-indigo-border',
        colorKey: 'indigo',
      },
      {
        id: 'VARIABLES',
        clasificacion: 'VARIABLE',
        titulo: 'Otras compras / Gastos variables',
        descripcion: 'Compras directas del mes y consumos variables',
        icono: ShoppingBag,
        headerBg: 'bg-pastel-mint-bg/60',
        iconBg: 'bg-pastel-mint-bg text-pastel-mint-fg border border-pastel-mint-border',
        badgeBg: 'bg-pastel-mint-bg',
        badgeText: 'text-pastel-mint-fg',
        badgeBorder: 'border-pastel-mint-border',
        colorKey: 'teal',
      },
    ];

    return config
      .map((conf) => {
        const items = egresosFiltrados.filter(
          (e) => e.clasificacion === conf.clasificacion || e.clasificacion === conf.id
        );
        const subtotal = items.reduce((acc, curr) => acc + (curr.monto || 0), 0);
        return {
          ...conf,
          itemsFiltrados: items,
          items,
          subtotal,
          total: subtotal,
          filteredCount: items.length,
          colapsada: !!seccionesColapsadas[conf.id],
        };
      })
      .filter((sec) => {
        if (filtroEgreso === 'TODOS') {
          return sec.filteredCount > 0;
        }
        return filtroEgreso === sec.id;
      });
  }, [egresosFiltrados, filtroEgreso, seccionesColapsadas]);

  const estanTodasColapsadas = seccionesCompromisos.length > 0 && seccionesCompromisos.every((s) => s.colapsada);

  return {
    filtroEstado,
    setFiltroEstado,
    filtroEgreso,
    setFiltroEgreso,
    filtroFuenteIngreso,
    setFiltroFuenteIngreso,
    busquedaTexto,
    setBusquedaTexto,
    seccionesColapsadas,
    toggleColapsarSeccion,
    toggleColapsarTodas,
    estanTodasColapsadas,
    egresosFiltrados,
    seccionesCompromisos,
  };
}
