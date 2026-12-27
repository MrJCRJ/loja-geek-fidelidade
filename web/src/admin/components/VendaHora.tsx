import { useState } from "react";
import { durationToSeconds,TimeDurationPicker } from "./TimeDurationPicker";
import { brl, preverVenda, type PayMethod } from "../sellTime";
import { formatHours } from "../format";

type Props = {
  hourPrice:number; saldo:number; pagamento:PayMethod; nome:string;
  packs?:Array<{amountReais:number;label:string}>; busy?:boolean;
  onSellHours:(hours:number)=>void; onSellReais:(amountReais:number)=>void;
};
export function VendaHora({hourPrice,saldo,pagamento,nome,packs,busy,onSellHours,onSellReais}:Props){
  const [horas,setHoras]=useState(0);
  const [minutos,setMinutos]=useState(30);
  const [reais,setReais]=useState("10");
  const [porTempo,setPorTempo]=useState(true);
  const segundos=durationToSeconds(horas,minutos);
  const valor=/^\d{1,7}([.,]\d{1,2})?$/.test(reais.trim()) ? Number(reais.replace(",",".")) : 0;
  const pedido=porTempo?{hours:segundos/3600}:{amountReais:valor};
  const previa=preverVenda(hourPrice,pedido);
  const valido=porTempo ? segundos>=300 : valor>=1 && previa.segundos>0;
  return <fieldset className="gc-venda" disabled={busy}>
    <div className="gc-modo">
      <button className="btn" type="button" aria-pressed={porTempo} onClick={()=>setPorTempo(true)}>Por tempo</button>
      <button className="btn" type="button" aria-pressed={!porTempo} onClick={()=>setPorTempo(false)}>Por valor</button>
    </div>
    {porTempo ? <>
      <div className="row gc-atalhos">
        {[30,60,90,120].map(t=><button key={t} className="btn ghost" type="button"
          aria-pressed={segundos===t*60} onClick={()=>{setHoras(Math.floor(t/60));setMinutos(t%60);}}>
          {["30 min","1 h","1 h 30","2 h"][t/30-1]}</button>)}
      </div>
      <details><summary>Outro tempo · mínimo de 5 minutos</summary>
        <TimeDurationPicker hours={horas} minutes={minutos} onChange={(h,m)=>{setHoras(h);setMinutos(m);}}/>
      </details>
    </>:<div className="field">
      <label htmlFor="gc-valor">Valor em reais</label>
      <input id="gc-valor" inputMode="decimal" value={reais} onChange={e=>setReais(e.target.value)}/>
      <div className="row gc-atalhos">{(packs||[]).map((p,i)=><button key={i} className="btn ghost" type="button"
        onClick={()=>setReais(String(p.amountReais))}>{p.label || brl(p.amountReais)}</button>)}</div>
    </div>}
    <div className="gc-previa" aria-live="polite">
      <strong>{nome}</strong>
      <span>Tarifa de {brl(hourPrice)}/h</span>
      {valido?<><div>Tempo a creditar <b>{formatHours(previa.segundos)}</b></div>
        <div>Saldo previsto <b>{formatHours(saldo+previa.segundos)}</b></div>
        <div>Total <b>{brl(previa.valor)}</b></div></>:<p>Confira o valor. O mínimo é R$ 1,00.</p>}
    </div>
    {!pagamento && <small>Selecione o pagamento para continuar.</small>}
    <button className="btn gc-confirmar" type="button" disabled={!valido || !pagamento}
      onClick={()=>porTempo ? onSellHours(segundos/3600) : onSellReais(valor)}>
      {busy?"Aguarde…":"Revisar venda"}
    </button>
  </fieldset>;
}
