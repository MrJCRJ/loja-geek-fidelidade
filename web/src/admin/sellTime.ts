import { api, type Customer } from "../api";

export type PayMethod = "" | "pix" | "card" | "cash";

export function brl(valor:number){
  return valor.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
}
export function tarifa(c:Customer,base:number,desconto:number) {
  const ativo = c.subscription_status==="active" && (!c.subscription_expires_at || Date.parse(c.subscription_expires_at)>Date.now());
  return ativo ? Math.max(0.01,base*(1-desconto/100)) : base;
}
export function preverVenda(preco:number,input:{amountReais?:number;hours?:number}){
  if(input.hours!=null){
    const segundos=Math.round(input.hours*3600);
    return {segundos,valor:Math.round((segundos/3600)*preco*100)/100};
  }
  const valor=input.amountReais ?? 0;
  return {segundos:Math.round(valor/preco*3600),valor};
}

type ConfirmOpts = {
  title: string;
  message: string;
  danger?: boolean;
  confirmLabel?: string;
};

export function saleDetail(name: string, input: { amountReais?: number; hours?: number }) {
  if (input.hours != null) {
    const minutes = String(Math.round((input.hours % 1) * 60)).padStart(2, "0");
    return `${Math.floor(input.hours)}h ${minutes}min para ${name}`;
  }
  return `R$ ${Number(input.amountReais).toFixed(2)} para ${name}`;
}

/** Confirma e credita hora na conta. Devolve null se a venda não foi feita. */
export async function sellCustomerTime(opts: {
  customer: Customer;
  payMethod: PayMethod;
  input: { amountReais?: number; hours?: number };
  askConfirm: (opts: ConfirmOpts) => Promise<boolean>;
  onError: (msg: string) => void;
  amountError: string;
  hourPrice?:number;
}): Promise<{ customer?: Customer; creditedSeconds?: number } | null> {
  const { customer, payMethod, input, askConfirm, onError, amountError } = opts;
  if (!payMethod) {
    onError("Escolha Pix, cartão ou dinheiro");
    return null;
  }
  if (input.amountReais != null && (!input.amountReais || input.amountReais <= 0)) {
    onError(amountError);
    return null;
  }
  if (input.hours != null && input.hours < 5 / 60) {
    onError("Tempo mínimo: 5 minutos");
    return null;
  }
  const forma={pix:"Pix",card:"Cartão",cash:"Dinheiro"}[payMethod];
  const previa=opts.hourPrice ? preverVenda(opts.hourPrice,input) : null;
  const conta=customer.name+(customer.username?" (@"+customer.username+")":"");
  const detalhe=previa ? brl(previa.valor)+" · "+Math.floor(previa.segundos/3600)+"h "+Math.floor(previa.segundos/60)%60+"min"+(previa.segundos%60?" "+previa.segundos%60+"s":"") : saleDetail(customer.name,input);
  const ok = await askConfirm({
    title: "Vender hora",
    message: `${conta} · ${detalhe} · ${forma}. Confirme somente após receber.`,
    confirmLabel: "Vender",
  });
  if (!ok) return null;
  return api<{ customer?: Customer; creditedSeconds?: number }>(`/api/customers/${customer.id}/time/sale`, {
    method: "POST",
    body: JSON.stringify({ ...input, paymentMethod: payMethod }),
  });
}
