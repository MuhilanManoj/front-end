import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
const badgeVariants = cva('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2', {
  variants: {
    variant: {
      default: 'border-transparent bg-primary text-primary-foreground hover:bg-primary/80',
      secondary: 'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
      destructive: 'border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80',
      outline: 'text-foreground',
      success: 'border-transparent bg-success-50 text-success-700 hover:bg-success-100',
      warning: 'border-transparent bg-warning-50 text-warning-700 hover:bg-warning-100',
      info: 'border-transparent bg-blue-50 text-blue-700 hover:bg-blue-100',
      // Appraisal status variants
      active: 'border-transparent bg-blue-50 text-blue-700 hover:bg-blue-100',
      ready: 'border-transparent bg-warning-50 text-warning-700 hover:bg-warning-100',
      settled: 'border-transparent bg-success-50 text-success-700 hover:bg-success-100',
      written: 'border-transparent bg-error-50 text-error-700 hover:bg-error-100',
      forwarded: 'border-transparent bg-purple-50 text-purple-700 hover:bg-purple-100',
      completed: 'border-transparent bg-purple-50 text-purple-700 hover:bg-purple-100',
      // Contract status variants
      terminated: 'border-transparent bg-red-50 text-red-700 hover:bg-red-100',
      expired: 'border-transparent bg-gray-100 text-gray-600 hover:bg-gray-200',
    }
  },
  defaultVariants: {
    variant: 'default'
  }
});
export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}
function Badge({
  className,
  variant,
  ...props
}: BadgeProps) {
  return <div className={cn(badgeVariants({
    variant
  }), className)} {...props} />;
}
export { Badge, badgeVariants };