import { useEffect, useRef } from "react";

type Props = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirmar",
  danger,
  onConfirm,
  onCancel,
}: Props) {
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const dialog=ref.current;
    if (!dialog || !open) return;
    dialog.showModal();
    return ()=>dialog.close();
  },[open]);
  if (!open) return null;
  return (
      <dialog ref={ref} className="modal-dialog" aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-message" onCancel={onCancel}>
        <h2 id="confirm-modal-title">{title}</h2>
        <p id="confirm-message">{message}</p>
        <div className="row" style={{ justifyContent: "flex-end", marginTop: "1rem" }}>
          <button className="btn ghost" type="button" onClick={onCancel}>
            Cancelar
          </button>
          <button className={`btn ${danger ? "danger" : ""}`} type="button" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </dialog>
  );
}
