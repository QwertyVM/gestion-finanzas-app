import { PlanillaClient } from '@/components/planilla/PlanillaClient';

export const metadata = {
  title: 'Hoja de Control | FinanzApp',
  description: 'Vista matricial tipo hoja de cálculo multi-periodo con control por sueldo, gratificación y utilidades.',
};

export default function PlanillaPage() {
  return <PlanillaClient />;
}
