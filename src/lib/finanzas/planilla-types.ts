import type { DetalleItemData } from '@/components/modals/detalle/types';
import type { ClasificacionEgreso } from '@/lib/utils';

export type AgrupacionPlanilla = 'CLASIFICACION' | 'CATEGORIA';

export interface PlanillaColumna {
  id: string;
  periodo: string; // YYYY-MM
  ingresoId: string | null;
  esVirtual: boolean;
  tipoIngreso: 'SUELDO' | 'GRATIFICACION' | 'UTILIDADES' | 'EXTRA';
  conceptoIngreso: string;
  label: string; // Ej: "NOVIEMBRE", "GRATI", "DICIEMBRE"
  sublabel: string; // Ej: "Nov 2026" o "15 Dic"
  fechaEsperada: string;
  recibido: boolean;
  esPeriodoActual: boolean;
  ingresoMonto: number;
  totalEgresos: number;
  totalPagado: number;
  totalPendiente: number;
  totalAdelantado: number;
  resto: number;
}

export interface PlanillaCelda {
  itemId: string;
  dbId: string;
  tipo: 'FIJO' | 'PRESTAMO' | 'TARJETA' | 'DIRECTO';
  periodo: string;
  columnaId: string;
  ingresoId: string | null;
  monto: number;
  monedaOriginal: 'PEN' | 'USD';
  montoOriginal: number | null;
  tipoCambio: number;
  estado: 'PENDIENTE' | 'PAGADO' | 'ADELANTADO';
  cuotaActual: number | null;
  totalCuotas: number | null;
  notas: string | null;
  detallePayload: DetalleItemData;
}

export interface PlanillaFila {
  rowKey: string;
  tipo: 'FIJO' | 'PRESTAMO' | 'TARJETA' | 'DIRECTO';
  clasificacion: ClasificacionEgreso;
  medioPagoLabel: string; // Ej: "EFECTIVO", "BCP", "FALABELLA"
  medioPagoSublabel: string | null;
  medioPagoColor: string | null;
  esTarjeta: boolean;
  concepto: string;
  subtexto: string | null;
  categoria: string;
  categoriaId: string | null;
  tag: string | null;
  monedaOriginal: 'PEN' | 'USD';
  montoUsdReferencia: number | null;
  orden: number;
  celdas: Record<string, PlanillaCelda>;
}

export interface PlanillaSeccion {
  id: string;
  titulo: string;
  subtitulo: string;
  colorHex: string;
  filas: PlanillaFila[];
  subtotalesPorColumna: Record<string, number>;
}

export interface PlanillaIngresoPeriodo {
  id: string;
  periodo: string;
  tipo: string;
  concepto: string;
  monto: number;
  fechaEsperada: string;
  recibido: boolean;
  columnaId: string;
  labelColumna: string;
  totalGastosAsignados: number;
  disponible: number;
}

export interface PlanillaTarjetaResumen {
  id: string;
  nombre: string;
  banco: string;
  color: string;
  ultimosCuatro?: string | null;
  diaCorte: number;
  diaPago: number;
}

export interface PlanillaResponse {
  inicio: string;
  meses: number;
  agruparPor: AgrupacionPlanilla;
  periodoActual: string;
  minPeriodo: string;
  moneda: string;
  tipoCambioUSD: number;
  sueldoBaseMensual: number;
  columnas: PlanillaColumna[];
  secciones: PlanillaSeccion[];
  ingresosPorPeriodo: Record<string, PlanillaIngresoPeriodo[]>;
  tarjetas: PlanillaTarjetaResumen[];
  mediosPagoDisponibles: string[];
  resumenVentana: {
    totalIngresos: number;
    totalEgresos: number;
    totalAdelantado: number;
    totalResto: number;
    totalFilas: number;
  };
}
