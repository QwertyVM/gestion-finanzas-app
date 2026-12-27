'use client';

import React, { useState, useEffect } from 'react';
import type { UsuarioItem } from '@/context/FinanzasContext';
import { User, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';

interface PerfilHeaderCardProps {
  usuario: UsuarioItem;
}

export function PerfilHeaderCard({ usuario }: PerfilHeaderCardProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [usuario.avatar]);

  const isImageAvatar = Boolean(
    usuario.avatar && (usuario.avatar.startsWith('http://') || usuario.avatar.startsWith('https://'))
  );
  const showImageAvatar = isImageAvatar && !imgError;
  const initials = (usuario.nombre || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <SurfaceCard padding="lg" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="relative">
          {showImageAvatar ? (
            <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-pastel-indigo-border shadow-sm">
              <Image
                src={usuario.avatar!}
                alt={usuario.nombre}
                width={64}
                height={64}
                className="w-full h-full object-cover"
                onError={() => setImgError(true)}
                unoptimized
              />
            </div>
          ) : (
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center bg-pastel-indigo-bg text-pastel-indigo-fg border-2 shadow-sm font-bold text-lg tracking-tight"
              style={{ borderColor: usuario.color || 'var(--pastel-indigo-border)' }}
              aria-label={usuario.nombre}
            >
              {initials || <User className="w-8 h-8 stroke-[2.2]" />}
            </div>
          )}

          <div
            className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border border-pastel-mint-border flex items-center justify-center shadow-xs bg-pastel-mint-bg text-pastel-mint-fg"
            title="Cuenta Verificada"
          >
            <ShieldCheck className="w-3 h-3 stroke-[2.5]" />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
              {usuario.nombre}
            </h2>
            <StatusBadge tone="indigo" size="xs">
              Personal
            </StatusBadge>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {usuario.email ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground/85">
                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                {usuario.email}
              </span>
            ) : (
              <span>Sin correo electrónico</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-border/60">
        <div className="px-3.5 py-2 rounded-xl bg-surface-subtle border border-border/70 text-right">
          <span className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider block">
            Moneda Activa
          </span>
          <span className="text-sm font-bold text-foreground money-value">
            {usuario.monedaSimbolo || 'S/'} ({usuario.monedaSimbolo === '$' ? 'Dólares' : 'Soles'})
          </span>
        </div>
      </div>
    </SurfaceCard>
  );
}
