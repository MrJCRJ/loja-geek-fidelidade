import { useCallback, useEffect, useState } from "react";
import { api, formatClock } from "../../api";

type Due = {
  id: string;
  customerName: string;
  amountReais: number;
  openSeconds: number;
  createdAt: string;
};

type Method = "pix" | "card" | "cash";

const METHODS: Array<[Method, string]> = [
  ["pix", "Pix"],
  ["card", "Cartão"],
  ["cash", "Dinheiro"],
];

type Props = {
  onError: (msg: string) => void;
  onToast: (msg: string, kind?: "ok" | "error" | "info") => void;
  remoteReadOnly?: boolean;
};

export function OpenDueList({ onError, onToast, remoteReadOnly }: Props) {
  const [dues, setDues] = useState<Due[]>([]);

  const [recebendo,setRecebendo]=useState(false);
  const load = useCallback(() => {
    api<{ dues: Due[] }>("/api/caixa/open-dues")
      .then((res) => setDues(res.dues || []))
      .catch((e) => onError(e instanceof Error ? e.message : "Falha ao listar hora em aberto"));
  }, [onError]);

  useEffect(() => {
    load();
  }, [load]);

  const pay = (due: Due, paymentMethod: Method) => {
    const label = METHODS.find(([id]) => id === paymentMethod)?.[1] || paymentMethod;
    if(recebendo || !window.confirm(`Recebeu R$ ${due.amountReais.toFixed(2).replace(".",",")} de ${due.customerName} em ${label}?`)) return;
    setRecebendo(true);
    api(`/api/caixa/open-dues/${due.id}/pay`, {
      method: "POST",
      body: JSON.stringify({ paymentMethod }),
    })
      .then(() => {
        onToast(`${due.customerName}: R$ ${due.amountReais.toFixed(2)} confirmado no ${label}`, "ok");
        setDues(lista=>lista.filter(d=>d.id!==due.id));
        load();
      })
      .catch((e) => onError(e instanceof Error ? e.message : "Falha ao confirmar"))
      .finally(()=>setRecebendo(false));
  };

  return (
    <section className="panel gc-dividas">
      <h2>Horas em aberto · {dues.length}</h2>
      {dues.length>0 && <p className="muted">Só confirme após receber o pagamento.</p>}
      {dues.length === 0 ? (
        <p className="muted">Nada pendente.</p>
      ) : (
        dues.map((due) => (
          <div key={due.id} className="panel" style={{ boxShadow: "none", marginBottom: "0.75rem" }}>
            <p style={{ margin: "0 0 0.35rem" }}>
              <strong>{due.customerName}</strong> · {formatClock(due.openSeconds)} · R${" "}
              {due.amountReais.toFixed(2)}
            </p>
            {!remoteReadOnly && (
              <div className="row" style={{ gap: "0.35rem", flexWrap: "wrap" }}>
                {METHODS.map(([id, label]) => (
                  <button key={id} disabled={recebendo} className="btn" type="button" onClick={() => pay(due, id)}>
                    Pago no {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))
      )}
    </section>
  );
}

export function PayMethodPicker({
  value,
  onChange,
}: {
  value: Method | "";
  onChange: (method: Method) => void;
}) {
  return (
    <div className="row" style={{ gap: "0.35rem", flexWrap: "wrap", marginBottom: "0.75rem" }}>
      {METHODS.map(([id, label]) => (
        <button
          key={id}
          className={`btn ${value === id ? "" : "ghost"}`}
          type="button"
          aria-pressed={value===id} onClick={() => onChange(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
