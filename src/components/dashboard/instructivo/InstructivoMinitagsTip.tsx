'use client';

import React from 'react';
import { Tag, Sparkles } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';

export function InstructivoMinitagsTip() {
  return (
    <div className="p-3.5 rounded-xl bg-surface-subtle border border-border/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
      <div className="flex items-start gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-pastel-indigo-bg text-pastel-indigo-fg border border-pastel-indigo-border flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
          <Tag className="w-3.5 h-3.5" />
        </div>
        <div>
          <h5 className="font-semibold text-foreground text-xs flex items-center gap-1.5">
            <span>¿Por qué solo 3 categorías con #Minitags?</span>
            <Sparkles className="w-3 h-3 text-pastel-amber-fg" />
          </h5>
          <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
            Tener decenas de categorías desordena tus reportes y dificulta saber si gastas de más.
            Las 3 grandes categorías te dicen si tu presupuesto está sano (50/30/20), mientras que
            los <strong>#minitags</strong> te dan el detalle exacto sin crear caos.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap shrink-0">
        <StatusBadge tone="neutral" size="xs" className="rounded-md font-mono">
          #Supermercado
        </StatusBadge>
        <StatusBadge tone="neutral" size="xs" className="rounded-md font-mono">
          #Streaming
        </StatusBadge>
        <StatusBadge tone="neutral" size="xs" className="rounded-md font-mono">
          #Vivienda
        </StatusBadge>
      </div>
    </div>
  );
}
