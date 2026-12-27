import { useEffect, useState, type ReactNode, type RefObject } from "react";
import type { Customer, GeekLockConfig } from "./vite-env";
import type { PendingLogin } from "./hooks/useRecognizeLoop";
import { scanStatusHint, statusIcon, formatBalanceShort } from "./kiosk-helpers";

type Props = {
  config: GeekLockConfig | null;
  status: string;
  scanReason?: string;
  scanning: boolean;
  ovalClass: string;
  showScore: boolean;
  score: number | null;
  error: string;
  camReady: boolean;
  welcomeCustomer: Customer | null;
  portalQrUrl: string;
  loginPrompt: PendingLogin | null;
  videoRef: RefObject<HTMLVideoElement | null>;
  banner: ReactNode;
  lastFailure?: { kind: string; message: string; at: string } | null;
  onClearFailure?: () => void;
  onRetryCam: () => void;
  onConfirmLogin: () => void;
  onCancelLogin: () => void;
  authBusy?: boolean;
  onDismissNoCredit?: () => void;
  registerFaceStep?: boolean;
  accountCreated?: { username: string; nonce: number } | null;
  onDismissRegisterFace?: () => void;
  onAccountLogin: (username: string, password: string) => void;
  onAccountRegister: (
    input: { name: string; username: string; password: string },
    mode: "auto" | "capture" | "skip",
  ) => void;
  onRequestOpen: (username: string, password: string) => Promise<boolean>;
  gate: "password" | "face";
  onUseFace: () => void;
  onUsePassword: () => void;
};

export function LockedScreen({
  config,
  status,
  scanReason,
  scanning,
  ovalClass,
  showScore,
  score,
  error,
  camReady,
  welcomeCustomer,
  loginPrompt,
  videoRef,
  banner,
  lastFailure,
  onClearFailure,
  onRetryCam,
  onConfirmLogin,
  onCancelLogin,
  authBusy,
  onDismissNoCredit,
  registerFaceStep = false,
  accountCreated = null,
  onDismissRegisterFace,
  onAccountLogin,
  onAccountRegister,
  onRequestOpen,
  gate,
  onUseFace,
  onUsePassword,
}: Props) {
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [registerNotice, setRegisterNotice] = useState("");
  const [pedir,setPedir]=useState(false);
  const [usarFoto,setUsarFoto]=useState(false);
  function limpar(){
    setRegisterNotice("");
    setPedir(false);
    setUsarFoto(false);
    setName("");
    setPassword("");
    setUsername("");
  }
  function trocar(modo:"login"|"register"){
    limpar();
    setAuthMode(modo);
    onDismissNoCredit?.();
  }
  useEffect(() => {
    if (!accountCreated) return;
    setAuthMode("login");
    setUsarFoto(false);
    setUsername(accountCreated.username);
    setPassword("");
    setName("");
    setRegisterNotice("Conta criada. Compre tempo no caixa e entre com a sua senha.");
  }, [accountCreated]);
  const [openUntil, setOpenUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const openCooling = openUntil > now;
  useEffect(() => {
    if (!openCooling) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [openCooling]);
  const hint = scanStatusHint(scanReason, scanning);
  const pillTone =
    scanReason === "no_credit"
      ? "warn"
      : scanReason === "service_down" || scanReason === "error"
        ? "bad"
        : scanning
          ? "ok"
          : "muted";
  const noCreditSplash =
    Boolean(welcomeCustomer) && (scanReason === "no_credit" || (welcomeCustomer?.timeBalanceSeconds ?? 1) <= 0);

  return (
    <div className="screen locked-screen">
      {banner}

      <div className="locked-stage auth-stage">
        <video
          ref={videoRef}
          muted
          playsInline
          className={
            gate === "face" || (registerFaceStep && authMode === "register")
              ? "locked-cam"
              : "locked-cam locked-cam-offscreen"
          }
        />

        <header className="auth-top">
          <div className="gl-brand">
            <strong>GeekLock</strong>
            <span>{config?.stationName || "Estação"}</span>
          </div>
          <span role="status" className={`pill ${pillTone}`}>
            {statusIcon(scanReason)} {status}
          </span>
        </header>

        {gate === "face" ? (
          <div className="face-gate">
            <div className={`face-guide ${ovalClass}`} aria-hidden="true" />
            <p className="face-gate-hint">{hint || "Olhe para a câmera"}</p>
            {!camReady ? (
              <button className="btn ghost" type="button" onClick={onRetryCam}>
                Reconectar webcam
              </button>
            ) : null}
            <button className="btn face-back" type="button" onClick={onUsePassword}>
              Usar login e senha
            </button>
          </div>
        ) : null}

        {gate === "password" && authMode === "register" && registerFaceStep ? (
          <div className="face-gate">
            <div className={`face-guide ${ovalClass}`} aria-hidden="true" />
            <p className="face-gate-hint">{error || "Olhe para a câmera"}</p>
            {!camReady ? (
              <button className="btn ghost" type="button" onClick={onRetryCam}>
                Reconectar webcam
              </button>
            ) : null}
            <button
              className="btn auth-submit face-back"
              type="button"
              disabled={authBusy || !camReady}
              onClick={() => onAccountRegister({ name: name.trim(), username: username.trim(), password }, "capture")}
            >
              {authBusy ? "…" : "Cadastrar este rosto"}
            </button>
            <button
              className="btn ghost face-back"
              type="button"
              disabled={authBusy}
              onClick={() => onAccountRegister({ name: name.trim(), username: username.trim(), password }, "skip")}
            >
              Pular esta parte
            </button>
            <button className="btn ghost" type="button" disabled={authBusy} onClick={onDismissRegisterFace}>
              Voltar ao formulário
            </button>
          </div>
        ) : null}

        {gate === "password" && !(authMode === "register" && registerFaceStep) ? (
        <main className="auth-desk">
          <aside className="gl-store">
            <div role="img" aria-label="Geeks Celular e Game" className="gl-logo"/>
            <div className="gl-steps">
              <h2>Como jogar</h2>
              <ol>
                <li>Entre com sua conta ou crie uma aqui.</li>
                <li>Compre tempo no caixa com seu usuário.</li>
                <li>Entre no PC e confira o tempo disponível.</li>
              </ol>
              <p>Esqueceu a senha? Peça ajuda no balcão.</p>
            </div>
          </aside>
          <section className="gl-access">
            {authMode === "login" ? (
            <>
              <form
                className="lock-auth"
                autoComplete="off"
                onSubmit={e => {
                  e.preventDefault();
                  if(authBusy || (pedir && openCooling)) return;
                  if(!pedir){ setRegisterNotice(""); onAccountLogin(username.trim(), password); return; }
                  void onRequestOpen(username.trim(),password).then(sent=>{
                    if(!sent) return;
                    setOpenUntil(Date.now()+120_000);
                    setNow(Date.now());
                    setPedir(false);
                    setPassword("");
                    setRegisterNotice("");
                  });
                }}
              >
                <h1>{pedir ? "Hora em aberto" : "Entrar no PC"}</h1>
                {pedir ? <p className="gl-notice">A equipe precisa autorizar. O PC usa seu saldo primeiro. O tempo extra será cobrado no caixa ao final da sessão.</p>
                  : <p className="muted">Use a sua conta Geeks para começar.</p>}
                {!pedir && registerNotice && <p className="auth-done" role="status">{registerNotice}</p>}
                <label>
                  Usuário
                  <input value={username} autoComplete="off" placeholder="Seu usuário" spellCheck={false}
                    onChange={e=>{setUsername(e.target.value);setRegisterNotice("");}}
                    required minLength={3} disabled={authBusy}/>
                </label>
                <label>
                  Senha
                  <input type="password" value={password} placeholder="Sua senha" autoComplete="off"
                    onChange={e=>setPassword(e.target.value)} required disabled={authBusy}/>
                </label>
                {error && <p className="error-text" role="alert">{error}</p>}
                <button className="btn auth-submit" type="submit" disabled={authBusy || (pedir && openCooling)}>
                  {authBusy ? "Aguarde…" : pedir ? "Enviar pedido à equipe" : "Entrar"}
                </button>
              </form>
              {pedir ? <button type="button" className="btn ghost" disabled={authBusy}
                onClick={()=>trocar("login")}>Voltar para entrar</button> :
                <>
                  <div className="auth-quiet">
                    <button type="button" disabled={authBusy} onClick={()=>trocar("register")}>Criar conta</button>
                    <button type="button" disabled={authBusy} onClick={()=>{limpar();onUseFace();}}>Entrar pela webcam</button>
                  </div>
                  <button className="gl-request" type="button" disabled={authBusy || openCooling}
                    onClick={()=>{setPedir(true);onDismissNoCredit?.();}}>
                    {openCooling ? "Novo pedido em "+Math.ceil((openUntil-now)/1000)+" s" : "Pedir hora em aberto"}
                  </button>
                  {openCooling && <p className="auth-done" role="status">Pedido enviado. Aguarde a liberação da equipe.</p>}
                </>
              }
            </>
          ) : (
            <form className="lock-auth" autoComplete="off" onSubmit={e=>{
              e.preventDefault();
              if(!authBusy) onAccountRegister({name:name.trim(),username:username.trim(),password},usarFoto && camReady ? "auto" : "skip");
            }}>
              <h1>Crie sua conta</h1>
              <p className="muted">Depois, informe o usuário no caixa para comprar tempo.</p>
              <label>Nome
                <input value={name} placeholder="Seu nome" onChange={e=>setName(e.target.value)}
                  required minLength={2} autoComplete="off" disabled={authBusy}/>
              </label>
              <label>Usuário
                <input value={username} autoComplete="off" placeholder="3 a 24 caracteres" spellCheck={false} maxLength={24} aria-describedby="gl-usuario"
                  pattern="[A-Za-z0-9._]{3,24}" title="De 3 a 24 letras sem acento, números, ponto ou sublinhado"
                  onChange={e=>setUsername(e.target.value)} required minLength={3} disabled={authBusy}/>
              </label>
              <small className="muted" id="gl-usuario">Use letras sem acento, números, ponto ou sublinhado.</small>
              <label>Senha
                <input type="password" value={password} autoComplete="new-password" placeholder="Mínimo de 6 caracteres"
                  onChange={e=>setPassword(e.target.value)} required minLength={6} disabled={authBusy}/>
              </label>
              {camReady && <label className="gl-check">
                <input type="checkbox" checked={usarFoto} disabled={authBusy} onChange={e=>setUsarFoto(e.target.checked)}/>
                Cadastrar meu rosto pela webcam (opcional)
              </label>}
              {error && <p className="error-text" role="alert">{error}</p>}
              <button className="btn auth-submit" type="submit" disabled={authBusy}>
                {authBusy ? "Aguarde…" : "Criar conta"}
              </button>
              <button className="btn ghost" type="button" disabled={authBusy} onClick={()=>trocar("login")}>
                Voltar para entrar
              </button>
            </form>
          )}
          </section>
        </main>
        ) : null}
      </div>

      {lastFailure ? (
        <div className="failure-banner">
          <p>
            <strong>{lastFailure.kind}</strong>: {lastFailure.message}
          </p>
          {onClearFailure ? (
            <button className="btn ghost" type="button" onClick={onClearFailure}>
              Ok
            </button>
          ) : null}
        </div>
      ) : null}

      {gate === "face" && loginPrompt ? (
        <div className="login-confirm">
          <p className="login-confirm-kicker">VIP reconhecido</p>
          <h2 className="login-confirm-name">{loginPrompt.customer.name}</h2>
          <span className={`level-badge lg ${loginPrompt.customer.level}`}>{loginPrompt.customer.level}</span>
          {loginPrompt.timeBalanceSeconds != null ? (
            <p className="login-confirm-balance">
              Saldo: {formatBalanceShort(loginPrompt.timeBalanceSeconds)}
            </p>
          ) : null}
          <p className="login-confirm-question">Deseja entrar nesta máquina?</p>
          <div className="login-confirm-actions">
            <button className="btn login-confirm-yes" type="button" onClick={onConfirmLogin}>
              Sim, entrar
            </button>
            <button className="btn ghost login-confirm-no" type="button" onClick={onCancelLogin}>
              Não sou eu
            </button>
          </div>
        </div>
      ) : null}

      {gate === "face" && welcomeCustomer && !loginPrompt && (
        <div className="welcome-splash">
          <p className="welcome-kicker">{noCreditSplash ? "Sem crédito" : "Bem-vindo"}</p>
          <h2 className="welcome-name">{welcomeCustomer.name}</h2>
          <span className={`level-badge lg ${welcomeCustomer.level}`}>{welcomeCustomer.level}</span>
          <p className="welcome-balance">
            Saldo:{" "}
            {welcomeCustomer.timeBalanceSeconds != null
              ? `${Math.floor(Math.max(0, welcomeCustomer.timeBalanceSeconds) / 60)}m ${String(
                  Math.max(0, welcomeCustomer.timeBalanceSeconds) % 60,
                ).padStart(2, "0")}s`
              : "0m 00s"}
          </p>
          <p className="welcome-hint">
            {noCreditSplash ? "Compre tempo no caixa ou volte ao login e peça hora em aberto." : "Entrando…"}
          </p>
          {noCreditSplash ? (
            <button
              className="btn"
              type="button"
              onClick={() => {
                setUsername("");
                setPassword("");
                onDismissNoCredit?.();
              }}
            >
              Outra conta
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}
