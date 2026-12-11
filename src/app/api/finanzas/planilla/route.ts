import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getPlanillaFinanciera } from '@/lib/finanzas/planilla-service';
import type { AgrupacionPlanilla, FiltroEstadoPlanilla } from '@/lib/finanzas/planilla-types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'No autorizado. Debes iniciar sesión.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const inicio = searchParams.get('inicio');
    const mesesRaw = parseInt(searchParams.get('meses') || '3', 10);
    const meses = mesesRaw === 6 || mesesRaw === 12 ? mesesRaw : 3;
    const agruparRaw = searchParams.get('agruparPor');
    const agruparPor: AgrupacionPlanilla =
      agruparRaw === 'CATEGORIA' ? 'CATEGORIA' : 'CLASIFICACION';
    const estadoRaw = searchParams.get('estado');
    const estado: FiltroEstadoPlanilla =
      estadoRaw === 'PENDIENTE' || estadoRaw === 'PAGADO' || estadoRaw === 'ADELANTADO'
        ? estadoRaw
        : 'TODOS';
    const medio = searchParams.get('medio') || 'TODOS';
    const busqueda = searchParams.get('q') || '';

    const data = await getPlanillaFinanciera({
      usuario: user,
      inicio,
      meses,
      agruparPor,
      estado,
      medio,
      busqueda,
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error en GET /api/finanzas/planilla:', error);
    return NextResponse.json(
      { error: error?.message || 'Error al construir la hoja de control' },
      { status: 500 }
    );
  }
}
