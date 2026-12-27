import React from 'react';
import { cn } from '@/lib/utils';

export type PastelTone =
  | 'mint'
  | 'amber'
  | 'rose'
  | 'indigo'
  | 'lavender'
  | 'sky'
  | 'neutral';

interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: PastelTone;
  size?: 'xs' | 'sm';
  dot?: boolean;
}

const toneClasses: Record<PastelTone, string> = {
  mint: 'bg-pastel-mint-bg text-pastel-mint-fg border-pastel-mint-border',
  amber: 'bg-pastel-amber-bg text-pastel-amber-fg border-pastel-amber-border',
  rose: 'bg-pastel-rose-bg text-pastel-rose-fg border-pastel-rose-border',
  indigo: 'bg-pastel-indigo-bg text-pastel-indigo-fg border-pastel-indigo-border',
  lavender: 'bg-pastel-lavender-bg text-pastel-lavender-fg border-pastel-lavender-border',
  sky: 'bg-pastel-sky-bg text-pastel-sky-fg border-pastel-sky-border',
  neutral: 'bg-muted/80 text-muted-foreground border-border/70',
};

const sizeClasses: Record<'xs' | 'sm', string> = {
  xs: 'text-[10px] px-2 py-0.5 gap-1',
  sm: 'text-[11px] px-2.5 py-0.5 gap-1.5',
};

export function StatusBadge({
  tone = 'neutral',
  size = 'xs',
  dot = false,
  className,
  children,
  ...props
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border font-semibold whitespace-nowrap leading-snug tabular-nums',
        toneClasses[tone],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className="w-1.5 h-1.5 rounded-full bg-current shrink-0 opacity-85"
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
