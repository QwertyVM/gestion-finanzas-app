import Link from 'next/link';
import { Compass } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';

export default function NotFound() {
  return (
    <div className="flex items-center justify-center min-h-[65vh] px-4">
      <EmptyState
        tone="indigo"
        icon={<Compass className="w-5 h-5" />}
        title="Página no encontrada"
        description="La página que buscas no existe o ha sido movida."
        className="w-full max-w-md"
        action={
          <Link href="/" className="btn-primary px-4 py-2">
            Volver al inicio
          </Link>
        }
      />
    </div>
  );
}
