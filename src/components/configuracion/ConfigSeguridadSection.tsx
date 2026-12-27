'use client';

import React from 'react';
import { KeyRound, ShieldCheck, Lock } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';

interface ConfigSeguridadSectionProps {
  usuarioNombre?: string | null;
  pinActual: string;
  setPinActual: (p: string) => void;
  nuevoPin: string;
  setNuevoPin: (p: string) => void;
  confirmarNuevoPin: string;
  setConfirmarNuevoPin: (p: string) => void;
  savingPin: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function ConfigSeguridadSection({
  usuarioNombre,
  pinActual,
  setPinActual,
  nuevoPin,
  setNuevoPin,
  confirmarNuevoPin,
  setConfirmarNuevoPin,
  savingPin,
  onSubmit,
}: ConfigSeguridadSectionProps) {
  const pinInputClass =
    'w-full px-3 py-2 rounded-xl bg-surface-subtle/60 border border-input outline-none focus:ring-2 focus:ring-ring text-foreground font-mono text-center tracking-widest text-xs transition';

  return (
    <SurfaceCard padding="md" className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-pastel-indigo-bg text-pastel-indigo-fg border border-pastel-indigo-border">
            <KeyRound className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Seguridad & PIN de Acceso
            </h2>
            <p className="text-[11px] text-muted-foreground">
              Credenciales personales para <strong className="text-foreground">{usuarioNombre || 'tu perfil'}</strong>. PIN inicial por defecto:{' '}
              <code className="font-mono bg-surface-subtle border border-border/70 px-1.5 py-0.5 rounded text-foreground">
                1234
              </code>
              .
            </p>
          </div>
        </div>
        <StatusBadge tone="mint" size="xs">
          <ShieldCheck className="w-3 h-3" /> Protegido
        </StatusBadge>
      </div>

      <form onSubmit={onSubmit} className="space-y-3 text-xs pt-1">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="font-medium text-muted-foreground block">
              PIN Actual:
            </label>
            <input
              type="password"
              maxLength={6}
              value={pinActual}
              onChange={(e) => setPinActual(e.target.value.replace(/\D/g, ''))}
              placeholder="Ej: 1234"
              className={pinInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-medium text-muted-foreground block">
              Nuevo PIN (4 a 6 dígitos):
            </label>
            <input
              type="password"
              maxLength={6}
              required
              value={nuevoPin}
              onChange={(e) => setNuevoPin(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className={pinInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-medium text-muted-foreground block">
              Confirmar Nuevo PIN:
            </label>
            <input
              type="password"
              maxLength={6}
              required
              value={confirmarNuevoPin}
              onChange={(e) => setConfirmarNuevoPin(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className={pinInputClass}
            />
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button type="submit" disabled={savingPin || !nuevoPin} className="btn-primary px-4 py-2">
            <Lock className="w-3.5 h-3.5" />
            <span>{savingPin ? 'Actualizando...' : 'Actualizar PIN de Acceso'}</span>
          </button>
        </div>
      </form>
    </SurfaceCard>
  );
}
