import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import toast, { useToaster, Toast } from 'react-hot-toast';
import { CheckCircle, XCircle, X, Loader2, AlertTriangle, Info } from 'lucide-react';

function getToastStyle(type: Toast['type'], icon?: string) {
  // Warning — blank type with ⚠️ icon
  if (icon === '\u26a0\ufe0f' || icon === '⚠️') {
    return {
      bg: 'bg-warning-subtle',
      border: 'border-warning/30',
      progressBar: 'bg-warning',
      iconColor: 'text-warning',
      messageColor: 'text-warning-foreground/80',
      closeColor: 'text-warning/60 hover:text-warning hover:bg-warning/10',
      Icon: AlertTriangle,
    };
  }

  // Info — success type with ℹ️ icon
  if (icon === '\u2139\ufe0f' || icon === 'ℹ️') {
    return {
      bg: 'bg-primary/5',
      border: 'border-primary/20',
      progressBar: 'bg-primary',
      iconColor: 'text-primary',
      messageColor: 'text-foreground/80',
      closeColor: 'text-primary/40 hover:text-primary hover:bg-primary/10',
      Icon: Info,
    };
  }

  switch (type) {
    case 'success':
      return {
        bg: 'bg-success-subtle',
        border: 'border-success/30',
        progressBar: 'bg-success',
        iconColor: 'text-success',
        messageColor: 'text-success-foreground/80',
        closeColor: 'text-success/60 hover:text-success hover:bg-success/10',
        Icon: CheckCircle,
      };
    case 'error':
      return {
        bg: 'bg-error-subtle',
        border: 'border-error/30',
        progressBar: 'bg-error',
        iconColor: 'text-error',
        messageColor: 'text-error-foreground/80',
        closeColor: 'text-error/60 hover:text-error hover:bg-error/10',
        Icon: XCircle,
      };
    case 'loading':
      return {
        bg: 'bg-primary/5',
        border: 'border-primary/20',
        progressBar: 'bg-primary',
        iconColor: 'text-primary',
        messageColor: 'text-foreground/80',
        closeColor: 'text-primary/40 hover:text-primary hover:bg-primary/10',
        Icon: Loader2,
      };
    default:
      return {
        bg: 'bg-muted',
        border: 'border-border',
        progressBar: 'bg-muted-foreground',
        iconColor: 'text-muted-foreground',
        messageColor: 'text-foreground/80',
        closeColor: 'text-muted-foreground/60 hover:text-foreground hover:bg-muted',
        Icon: Info,
      };
  }
}

function ProgressBar({ duration, colorClass }: { duration: number; colorClass: string }) {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const startTime = Date.now();
    const frame = () => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      if (remaining > 0) requestAnimationFrame(frame);
    };
    const id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [duration]);

  return (
    <div className="absolute top-0 left-0 right-0 h-[3px] bg-black/5 overflow-hidden rounded-t-lg">
      <div className={`h-full ${colorClass} rounded-t-lg`} style={{ width: `${progress}%`, transition: 'none' }} />
    </div>
  );
}

function ToastItem({ t }: { t: Toast }) {
  const iconStr = typeof t.icon === 'string' ? t.icon : undefined;
  const style = getToastStyle(t.type, iconStr);
  const { Icon } = style;
  const duration = t.duration || 4000;
  const isLoading = t.type === 'loading';

  const handleDismiss = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toast.dismiss(t.id);
  };

  return (
    <div
      className={`pointer-events-auto w-[380px] max-w-[calc(100vw-2rem)] transition-all duration-300 ease-out ${t.visible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-[120%]'}`}
      style={{ marginBottom: '8px' }}
      role="alert"
    >
      <div className={`relative ${style.bg} border ${style.border} rounded-lg shadow-lg overflow-hidden`}>
        {!isLoading && <ProgressBar duration={duration} colorClass={style.progressBar} />}
        {isLoading && (
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-black/5 overflow-hidden rounded-t-lg">
            <div className={`h-full ${style.progressBar} toast-loading-bar`} />
          </div>
        )}
        <div className="flex items-start gap-3 px-4 py-3 pt-[14px]">
          <Icon className={`h-5 w-5 ${style.iconColor} flex-shrink-0 mt-0.5 ${isLoading ? 'animate-spin' : ''}`} />
          <p className={`flex-1 min-w-0 text-sm font-medium ${style.messageColor} leading-5`}>
            {typeof t.message === 'function' ? t.message(t) : t.message}
          </p>
          {!isLoading && (
            <button
              onPointerDown={handleDismiss}
              className={`flex-shrink-0 rounded-md p-1 ${style.closeColor} transition-colors cursor-pointer`}
              aria-label="Close notification"
              type="button"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function getToastContainer() {
  let container = document.getElementById('custom-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'custom-toast-container';
    container.style.cssText = 'position:fixed;top:16px;right:16px;z-index:99999;pointer-events:none;display:flex;flex-direction:column;align-items:flex-end;';
    document.body.appendChild(container);
  }
  return container;
}

export function CustomToaster() {
  const { toasts, handlers } = useToaster();
  const { startPause, endPause } = handlers;
  const [container, setContainer] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setContainer(getToastContainer());
    return () => {
      const el = document.getElementById('custom-toast-container');
      if (el && el.childNodes.length === 0) el.remove();
    };
  }, []);

  if (!container) return null;

  return createPortal(
    <div onMouseEnter={startPause} onMouseLeave={endPause} aria-live="polite" aria-label="Notifications" style={{ pointerEvents: 'none' }}>
      {toasts.filter(t => t.visible).map(t => <ToastItem key={t.id} t={t} />)}
    </div>,
    container
  );
}
