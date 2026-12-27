import React from 'react';
import { cn } from '@/lib/utils';

type SurfaceVariant = 'default' | 'subtle' | 'interactive';
type SurfacePadding = 'none' | 'sm' | 'md' | 'lg';

interface SurfaceCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: SurfaceVariant;
  padding?: SurfacePadding;
}

const variantClasses: Record<SurfaceVariant, string> = {
  default: 'bg-card border border-border/80 rounded-2xl shadow-xs',
  subtle: 'bg-surface-subtle border border-border/70 rounded-2xl',
  interactive:
    'bg-card border border-border/80 rounded-2xl shadow-xs transition-all duration-150 hover:border-border hover:shadow-sm',
};

const paddingClasses: Record<SurfacePadding, string> = {
  none: '',
  sm: 'p-3.5 sm:p-4',
  md: 'p-4 sm:p-5',
  lg: 'p-5 sm:p-6',
};

export function SurfaceCard({
  variant = 'default',
  padding = 'md',
  className,
  children,
  ...props
}: SurfaceCardProps) {
  return (
    <div
      className={cn(variantClasses[variant], paddingClasses[padding], className)}
      {...props}
    >
      {children}
    </div>
  );
}
