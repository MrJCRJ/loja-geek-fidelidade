import type { ReactNode } from "react";

type Props = {
  status: string;
  error: string;
  banner: ReactNode;
  onRetry: () => void;
};

export function OfflineScreen({ status, error, banner, onRetry }: Props) {
  return (
    <div className="screen gl-offline">
      {banner}
      <div className="card offline-card" role="status">
        <div role="img" aria-label="Geeks Celular e Game" className="gl-logo"/>
        <h1 className="brand">Sem conexão com a central</h1>
        <p className="kiosk-lead">
          O PC está bloqueado. O GeekLock tenta reconectar automaticamente. Se demorar, avise a equipe no balcão.
        </p>
        <p className="muted kiosk-status">{status}</p>
        {error && <details><summary>Detalhes para a equipe</summary><p className="error-text">{error}</p></details>}
        <div className="row">
          <button className="btn" type="button" onClick={onRetry}>
            Tentar de novo
          </button>
        </div>
      </div>
    </div>
  );
}
