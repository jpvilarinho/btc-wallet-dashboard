import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { PropsWithChildren } from 'react'

  export function Modal(
    props: PropsWithChildren<{
      title: string;
      open: boolean;
      onClose: () => void;
    }>,

  ) {
    const { title, open, onClose, children } = props;
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;

      if (open && !dialog.open) dialog.showModal();
      if (!open && dialog.open) dialog.close();
    }, [open]);

    useEffect(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;

      const handleCancel = (event: Event) => {
        event.preventDefault();
        onClose();
      };

      dialog.addEventListener("cancel", handleCancel);
      return () => dialog.removeEventListener("cancel", handleCancel);
    }, [onClose]);

    if (!open) return null;

    let startedOnOverlay = false;

    return (
      <dialog
        ref={dialogRef}
        className="backdrop:bg-black/60 rounded-2xl bg-slate-950 p-0 shadow-xl ring-1 ring-slate-800 w-full max-w-3xl"
        aria-label={title}
      >
        {}
        <button
          type="button"
          aria-label="Fechar modal"
          className="fixed inset-0 bg-black/60 cursor-default"
          onMouseDown={() => {
            startedOnOverlay = true;
          }}
          onMouseUp={() => {
            if (startedOnOverlay) onClose();
            startedOnOverlay = false;
          }}
        />

        {}
        <div className="relative">
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <h2 className="text-base font-semibold">{title}</h2>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-300 hover:bg-slate-900 hover:text-slate-100"
              aria-label="Fechar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="px-5 py-4">{children}</div>
        </div>
      </dialog>
    );
  }
