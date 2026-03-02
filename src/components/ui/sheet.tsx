import React, { useEffect } from 'react';
interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}
export function Sheet({
  open,
  onOpenChange,
  children
}: SheetProps) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [open]);
  if (!open) return null;
  return <>
      <div className="fixed inset-0 z-50 bg-black/50" onClick={() => onOpenChange(false)} />
      <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[400px] bg-white shadow-xl overflow-y-auto">
        {children}
      </div>
    </>;
}
export function SheetHeader({
  children
}: {
  children: React.ReactNode;
}) {
  return <div className="px-6 py-4 border-b border-gray-200">{children}</div>;
}
export function SheetTitle({
  children
}: {
  children: React.ReactNode;
}) {
  return <h2 className="text-lg font-semibold">{children}</h2>;
}
export function SheetContent({
  children
}: {
  children: React.ReactNode;
}) {
  return <div className="px-6 py-4">{children}</div>;
}