import { ClasificacionEgreso } from '@/lib/utils';

export interface DetalleItemData {
  id: string;
  dbId: string;
  tipo: 'TARJETA' | 'DIRECTO' | 'FIJO' | 'PRESTAMO';
  clasificacion?: ClasificacionEgreso;
  concepto: string;
  categoria?: string;
  categoriaId?: string | null;
  categoriaColor?: string;
  categoriaIcono?: string;
  tag?: string | null;
  monto: number;
  monedaOriginal?: string;
  montoOriginal?: number | null;
  tipoCambio?: number;
  fechaGasto?: string;
  fechaRegistro?: string | null;
  periodoPago?: string;
  diaVencimiento?: number;
  estado: 'PENDIENTE' | 'ADELANTADO' | 'PAGADO';
  fechaPagoReal?: string | null;
  subtexto?: string;
  notas?: string | null;
  metodoPago?: string;
  ingresoId?: string | null;
  ingresoConcepto?: string | null;
  ingresoTipo?: string | null;

  // Cuotas
  cuotaActual?: number;
  totalCuotas?: number;
  cuotasTotales?: number;

  // Tarjeta de crédito
  tarjetaId?: string | null;
  tarjetaNombre?: string | null;
  tarjetaBanco?: string | null;
  tarjetaUltimosCuatro?: string | null;
  tarjetaDiaCorte?: number;
  tarjetaDiaPago?: number;
  tarjetaColor?: string | null;

  // Préstamo
  banco?: string;
  nombrePrestamo?: string;
  montoTotal?: number;
  tasaInteresAnual?: number;
  prestamoId?: string;

  // Costo Fijo
  mesInicio?: string | null;
  mesFin?: string | null;
}

export interface MonedaDetalleInfo {
  monedaOriginal: 'PEN' | 'USD';
  montoOriginal?: number | null;
  tipoCambio?: number;
}

export interface ModalDetalleGastoProps {
  item: DetalleItemData | null;
  onClose: () => void;
  onCambiarEstado?: (item: DetalleItemData, nuevoEstado: string) => Promise<void>;
  onGuardarMonto?: (item: DetalleItemData, nuevoMonto: number, monedaInfo?: MonedaDetalleInfo) => Promise<void>;
  onEliminarGasto?: (item: DetalleItemData) => Promise<void>;
  onCambiarMetodoPago?: (
    item: DetalleItemData,
    nuevoMetodo: string,
    tarjetaId?: string | null,
    aplicarFuturos?: boolean
  ) => Promise<void>;
  onCambiarClasificacion?: (
    item: DetalleItemData,
    nuevaClasificacion: 'FIJO' | 'VARIABLE'
  ) => Promise<void>;
  onCambiarCategoria?: (
    item: DetalleItemData,
    nuevaCategoriaId: string,
    aplicarSerie?: boolean
  ) => Promise<void>;
  onGuardarConcepto?: (item: DetalleItemData, nuevoConcepto: string) => Promise<void>;
  onGuardarNotas?: (item: DetalleItemData, nuevasNotas: string) => Promise<void>;
  onGuardarFechaPeriodo?: (
    item: DetalleItemData,
    nuevaFecha: string,
    nuevoPeriodo: string,
    aplicarSerie?: boolean
  ) => Promise<void>;
  onCambiarIngresoAsignado?: (item: DetalleItemData, ingresoId: string | null) => Promise<void>;
  ingresosMes?: Array<{ id: string; concepto: string; tipo: string; monto: number; totalGastosAsignados?: number; disponible?: number }>;
  monedaSimbolo?: string;
  tarjetas?: Array<{
    id: string;
    nombre: string;
    banco: string;
    color: string;
    ultimosCuatro?: string | null;
    diaCorte?: number;
    diaPago?: number;
  }>;
}
