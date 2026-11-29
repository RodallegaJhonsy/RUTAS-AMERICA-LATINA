import { useEffect, type ReactElement, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

export interface InfoPanelProps {
  eyebrow?: string;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function InfoPanel({
  eyebrow,
  title,
  children,
  footer,
  className = '',
}: InfoPanelProps): ReactElement {
  return (
    <section
      className={`rounded-[4px] border border-[#D9B77D]/25 bg-[#081522]/88 p-5 sm:p-6 ${className}`}
    >
      <header className="border-b border-[#D9B77D]/20 pb-3 mb-4">
        {eyebrow && (
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#D9B77D] mb-1">
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-lg sm:text-xl text-[#F5F0E6]">
          {title}
        </h2>
      </header>
      <div className="space-y-3 text-sm leading-relaxed text-[#C8C1B4]">
        {children}
      </div>
      {footer && (
        <footer className="mt-5 border-t border-[#D9B77D]/20 pt-4">
          {footer}
        </footer>
      )}
    </section>
  );
}

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
}: ModalProps): ReactElement | null {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050E17]/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-[4px] border border-[#D9B77D]/40 bg-[#081522] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#D9B77D]/20 pb-3">
          <div>
            <h2 id="modal-title" className="font-display text-lg text-[#F5F0E6]">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-xs text-[#C8C1B4]">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="rounded-[3px] p-1 text-[#C8C1B4] hover:bg-[#142C44] hover:text-[#F5F0E6] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="py-4 text-sm leading-relaxed text-[#C8C1B4]">
          {children}
        </div>

        {footer && (
          <div className="flex justify-end gap-2 border-t border-[#D9B77D]/20 pt-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  onConfirm,
  onCancel,
}: ConfirmDialogProps): ReactElement | null {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant="primary" size="sm" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p>{message}</p>
    </Modal>
  );
}
