import type { FormEvent } from "react";

type Props = {
  busy:boolean;
  username: string;
  password: string;
  error: string;
  onUsername: (value: string) => void;
  onPassword: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
};

export function AdminLogin({ busy, username, password, error, onUsername, onPassword, onSubmit }: Props) {
  return (
    <main className="gc-acesso">
      <section className="gc-vitrine"><div className="gc-logo" role="img" aria-label="Geeks Celular e Game"/></section>
      <div className="gc-lado">
      <form className="panel" onSubmit={onSubmit}>
        <span className="gc-kicker">ATENDIMENTO DA LOJA</span>
        <h1 className="brand">GeekCentral</h1>
        <p className="muted">Entre com a conta da equipe para acessar o painel.</p>
        <div className="field">
          <label htmlFor="gc-user">Usuário</label>
          <input
            id="gc-user" value={username}
            onChange={(e) => onUsername(e.target.value)}
            autoComplete="username"
            autoFocus
            data-testid="admin-username"
            placeholder="Seu usuário"
          />
        </div>
        <div className="field">
          <label htmlFor="gc-password">Senha</label>
          <input
            type="password" id="gc-password" required
            value={password}
            onChange={(e) => onPassword(e.target.value)}
            autoComplete="current-password"
            data-testid="admin-password"
          />
        </div>
        {error && <p role="alert" className="gc-bad">{error}</p>}
        <button className="btn" type="submit" disabled={busy} data-testid="admin-login">
          {busy?"Entrando…":"Entrar"}
        </button>
        <details>
          <summary>Primeiro acesso?</summary>
          <p>Use o usuário e a senha fornecidos pelo responsável. Somente na configuração inicial o dono pode deixar o usuário vazio.</p>
          <p>Para entrar em um PC como cliente, use o GeekLock da estação.</p>
        </details>
      </form>
      </div>
    </main>
  );
}
