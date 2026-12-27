import { useEffect, useRef } from "react";
import type { Tab } from "../types";

const secoes: [Tab,string,string][] = [
  ["dashboard","Dashboard","M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"],
  ["estacoes","Estações","M2 4h20v13H2zM8 21h8M12 17v4"],
  ["caixa","Caixa","M3 6h18v14H3zM3 6l15-3v3M21 11h-6v4h6"],
  ["clientes","Clientes","M16 21v-2a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v2M13 7a4 4 0 1 0-8 0 4 4 0 1 0 8 0M17 4q5 3 0 6M18 14q4 1 4 6"],
  ["consoles","Consoles","M7 6h10q4 0 5 10c0 6-5 1-7-1H9c-2 2-7 7-7 1Q3 6 7 6zM6 11h4M8 9v4M15 12h.3M18 10h.3"],
  ["sessoes","Sessões / Horas","M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0M12 7v5l3 2"],
  ["uso","Uso","M3 3v18h18M8 17v-5M13 17V6M18 17V9"],
  ["feed","Feed VIP","M2 12h5l3-8 4 16 3-8h5"],
  ["recompensas","Recompensas","M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C2 9 6-4 12 9C18-4 22 9 12 9"],
  ["saude","Saúde","M12 3l9 3v6q0 5-9 10-9-5-9-10V6zM8 12h8M12 8v8"],
  ["equipe","Equipe","M3 6h18v15H3zM9 3h6v5H9zM8 17q0-4 4-4t4 4M13 11a1 1 0 1 0-2 0 1 1 0 1 0 2 0"],
  ["config","Config","M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11M8 4v4h4V4zM14 10v4h4v-4zM6 16v4h4v-4z"],
  ["ajuda","Ajuda","M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0M9 9q0-3 3-3c4 0 4 4 2 5l-2 1v2M12 17v.2"],
];
export const CLERK_TABS: Tab[] = ["dashboard", "clientes", "caixa", "consoles", "estacoes", "ajuda"];

type Props={tab:Tab; onChange:(tab:Tab)=>void; clerk?:boolean};

export function AdminTabs({tab,onChange,clerk}:Props) {
  const tabs=secoes.filter(([id])=>!clerk || CLERK_TABS.includes(id));
  const area=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const nav=area.current;
    const item=nav?.querySelector<HTMLButtonElement>('[aria-selected=true]');
    if (!nav || !item) return;
    if (nav.scrollWidth>nav.clientWidth) nav.scrollLeft=item.offsetLeft-24;
    if (nav.scrollHeight>nav.clientHeight) nav.scrollTop=item.offsetTop-nav.clientHeight/2;
  },[tab,clerk]);
  return <aside className="gc-menu">
    <div className="gc-logo" role="img" aria-label="Geeks Celular e Game"/>
    <div ref={area} className="gc-tabs" role="tablist" aria-label="GeekCentral">
      {tabs.map(([id,label,path],i)=>
        <button type="button" key={id} role="tab" id={"tab-"+id} aria-controls={"panel-"+id}
          aria-selected={tab===id} tabIndex={tab===id?0:-1}
          onClick={()=>onChange(id)}
          onKeyDown={e=>{
            const pos=({Home:0,End:tabs.length-1,ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-1,ArrowDown:i+1} as Record<string,number>)[e.key];
            if(typeof pos!=="number")return;
            e.preventDefault();
            const next=tabs[(pos+tabs.length)%tabs.length][0];
            onChange(next);
            document.getElementById("tab-"+next)?.focus({preventScroll:true});
          }}>
          <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d={path}/></svg>
          {label}
        </button>
      )}
    </div>
    <div className="gc-arte"/>
  </aside>;
}
