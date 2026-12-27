import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../../api";

import type { Tab } from "../types";
import { CLERK_TABS } from "../components/AdminTabs";

const aulas:Record<Tab,[string,string,string]>={
  estacoes:["Como liberar uma estação","Confira o número do PC, veja se está livre e escolha o cliente com saldo. Confira o nome antes de liberar.","Se houver pedido de hora em aberto, confirme com o cliente antes de aceitar. Use a Central para encerrar o uso da estação."],
  caixa:["Como vender horas","Procure por nome ou usuário, selecione a conta e confira o saldo. Marque o pagamento e escolha o tempo ou valor.","Confira a prévia, receba e confirme uma vez. Se a conexão cair, confira o saldo antes de repetir. Para vender produtos, use o site de estoque."],
  clientes:["Como localizar uma conta","Pesquise o nome e confira o usuário. Se for a primeira vez, o cliente pode criar a conta no GeekLock do PC.","Ter uma conta não inclui horas. Confira o crédito e use Caixa para registrar o pagamento."],
  consoles:["Como controlar os consoles","Confira o aparelho, selecione o cliente e informe a duração da partida.","Acompanhe o relógio. Antes de acrescentar tempo, confirme o pagamento e confira a partida selecionada."],
  dashboard:["Como acompanhar o turno","Compare as estações livres, ocupadas e sem conexão. Confira a data e a hora dos indicadores.","Use Atualizar para consultar os dados recentes e abra Estações para atender um pedido."],
  sessoes:["Como consultar sessões","Confira o cliente, o PC e a duração do uso. O tempo em uma sessão ativa continua mudando.","Use os horários de início e fim para conferir uma diferença de saldo."],
  feed:["Como acompanhar os acessos","Confira as últimas entradas e os avisos de reconhecimento facial.","Se a identificação falhar, ofereça o acesso por usuário e senha no GeekLock."],
  uso:["Como consultar o uso","Escolha o período e examine os registros por estação.","Compare o horário com a sessão antes de tomar uma decisão."],
  recompensas:["Como usar as recompensas","Confira o prêmio, a quantidade de pontos e a disponibilidade.","Antes de resgatar, confirme o cliente e a entrega do prêmio."],
  saude:["Como conferir a conexão","Confira os avisos do servidor, do serviço facial e das estações.","Se um PC estiver offline, verifique energia e rede. Evite reenviar uma operação até conferir o resultado."],
  equipe:["Como organizar a equipe","Mantenha um acesso individual por funcionário e confira o nível de acesso.","Use o perfil de balcão para a rotina de atendimento. Ao trocar de turno, saia da conta."],
  config:["Como atualizar os programas","Em Atualizar Central ou Atualizar GeekLock, use Verificar e confira a versão instalada e a disponível.","Aguarde o fim dos atendimentos antes de instalar. Depois, confira novamente as versões das estações."],
  ajuda:["Como usar a ajuda","Abra cada assunto para visualizar as orientações.","Cada tela também oferece uma dica rápida sobre a tarefa atual."],
};

export function DicaRapida({assunto}:{assunto:Tab}){
  const modal=useRef<HTMLDialogElement>(null);
  const [titulo,passo,dica]=aulas[assunto];
  return <>
    <button className="btn ghost" type="button" onClick={()=>modal.current?.showModal()}>Como usar</button>
    <dialog ref={modal} className="gc-dica" aria-label={titulo}>
      <h2>{titulo}</h2><p>{passo}</p><p className="muted">{dica}</p>
      <button className="btn" type="button" onClick={()=>modal.current?.close()}>Entendi</button>
    </dialog>
  </>;
}

type AuditRow = {
  id: string;
  created_at: string;
  level: string;
  source: string;
  kind: string;
  message: string;
  station_id: string | null;
  meta?: { actor?: string } | null;
};

export function AjudaTab({ clerk }: { clerk?: boolean }) {
  const [audit, setAudit] = useState<AuditRow[]>([]);

  const load = useCallback(() => {
    api<{ events: AuditRow[] }>("/api/admin/audit")
      .then((r) => setAudit((r.events || []).slice(0, 15)))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (clerk) return;
    load();
    const t = setInterval(load, 20_000);
    return () => clearInterval(t);
  }, [clerk,load]);

  return (
    <div className="grid-2" role="tabpanel" id="panel-ajuda" aria-labelledby="tab-ajuda">
      <section className="panel">
        <h2>Guia de atendimento</h2>
        <p className="muted">Escolha a tarefa para ver as orientações.</p>
        {Object.entries(aulas).map(([chave,[titulo,passo,dica]])=>chave!=="ajuda" && (!clerk || CLERK_TABS.includes(chave as Tab)) &&
          <details key={chave} className="gc-licao"><summary>{titulo}</summary><p>{passo}</p><p className="muted">{dica}</p></details>)}
      </section>
      {!clerk && <section className="panel">
        <h2>Auditoria recente</h2>
        <p className="muted">Últimas 15 ações registradas pela equipe.</p>
        {audit.length === 0 ? (
          <div className="empty-state">
            <strong>Nada registrado ainda</strong>
            <p>As próximas ações aparecerão aqui.</p>
          </div>
        ) : (
          <ul className="feed">
            {audit.map((e) => (
              <li key={e.id}>
                <strong>{e.kind}</strong>
                {e.meta?.actor ? ` · ${e.meta.actor}` : ""} · {e.message}
                <div className="muted">{new Date(e.created_at).toLocaleString("pt-BR")}</div>
              </li>
            ))}
          </ul>
        )}
      </section>}
    </div>
  );
}
