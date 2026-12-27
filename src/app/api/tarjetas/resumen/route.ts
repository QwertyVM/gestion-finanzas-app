import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getResumenMensual } from '@/lib/finanzas';
import { getCurrentPeriodo } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const periodoParam = searchParams.get('periodo');
    const periodo =
      periodoParam && /^\d{4}-\d{2}$/.test(periodoParam)
        ? periodoParam
        : getCurrentPeriodo();

    const resumen = await getResumenMensual(periodo, user);

    return NextResponse.json(
      resumen.resumenTarjetasDeuda ?? {
        periodo,
        tipoCambioUSD: Number(user.tipoCambioUSD || 4.0),
        monedaSimbolo: user.monedaSimbolo || 'S/',
        tarjetas: [],
        totales: {
          mesActualPendiente: { soles: 0, dolaresUSD: 0, dolaresEnSoles: 0, totalSoles: 0, conteo: 0 },
          mesActualTotal: { soles: 0, dolaresUSD: 0, dolaresEnSoles: 0, totalSoles: 0, conteo: 0 },
          futuroPendiente: { soles: 0, dolaresUSD: 0, dolaresEnSoles: 0, totalSoles: 0, conteo: 0 },
          deudaTotalAcumulada: { soles: 0, dolaresUSD: 0, dolaresEnSoles: 0, totalSoles: 0, conteo: 0 },
          tieneDolares: false,
        },
      }
    );
  } catch (error: any) {
    console.error('Error en GET /api/tarjetas/resumen:', error);
    return NextResponse.json(
      { error: error.message || 'Error al obtener resumen de deuda por tarjeta' },
      { status: 500 }
    );
  }
}
