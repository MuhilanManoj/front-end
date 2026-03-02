import React, { forwardRef } from 'react';
interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'destructive';
}
const Alert = forwardRef<HTMLDivElement, AlertProps>(({
  className,
  variant = 'default',
  ...props
}, ref) => <div ref={ref} role="alert" className={`relative w-full rounded-lg border p-4 ${variant === 'destructive' ? 'border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive' : 'text-foreground'} ${className}`} {...props} />);
Alert.displayName = 'Alert';
const AlertDescription = forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(({
  className,
  ...props
}, ref) => <div ref={ref} className={`mt-1 text-sm ${className}`} {...props} />);
AlertDescription.displayName = 'AlertDescription';
export { Alert, AlertDescription };