"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BarChart3, ChevronDown, Trophy, ShoppingCart } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { formatBRL } from "@/helpers/currency";
import { canonicalGtin } from "@/helpers/gtin";
import { webUrl } from "@/helpers/offerPresentation";
import { formatReportedSales, type SalesHistory as History } from "@/helpers/sales";
import { isValidCatalogPrice, normalizeEan, type Offer, type ProductGroup } from "@/helpers/products";
import { USE_MOCKS } from "@/mocks";
import SalesHistory from "@/components/intelligence/SalesHistory";
import PricePositionBar from "./PricePositionBar";
import { confirmedProductPhoto, groupOwnChampion, type OwnCardRead } from "./qa49-product-evidence";

const channels = ["mercadolivre","amazon","shopee","magalu","tiktok"] as const;
type Channel = typeof channels[number];
export const channelNames: Record<string,string> = {
  mercadolivre:"Mercado Livre", amazon:"Amazon", shopee:"Shopee", magalu:"Magalu", tiktok:"TikTok Shop",
};
const channelKey: Record<string,Channel> = {
  "mercado-livre":"mercadolivre", "mercado livre":"mercadolivre", mercadolivre:"mercadolivre",
  amazon:"amazon", shopee:"shopee", magalu:"magalu", "magazine luiza":"magalu",
  "tiktok-shop":"tiktok", "tiktok shop":"tiktok", tiktokshop:"tiktok", tiktok:"tiktok",
};
// Only checked-in marketplace marks with documented permission belong here.
// No remote icons, letters or fabricated brand marks are used as substitutes.
const approvedMarks: Record<string,string> = {mercadolivre:"/marketplace-marks/mercado-livre.svg",amazon:"/marketplace-marks/amazon.svg",shopee:"/marketplace-marks/shopee.svg",magalu:"/marketplace-marks/magalu.svg",tiktok:"/marketplace-marks/tiktok.svg"};
// Cor única por marketplace (regra visual aprovada pelo CEO, QA52):
// gráficos e indicadores de um canal usam somente a cor do canal.
export const channelColors: Record<string,string> = {
  mercadolivre:"#f5c400", amazon:"#111111", shopee:"#ee4d2d", magalu:"#0086ff", tiktok:"#111111",
};
export function ChannelMark({channel,variant="round"}:{channel:string;variant?:"round"|"rect"}) {
  const [failed,setFailed]=useState(false);
  const src=approvedMarks[channel];
  if(!src||failed)return null;
  // QA52 (visual aprovado pelo CEO): canais = bolinha redonda com logo real
  // dentro, sem nome escrito; campeão = logo retangular do marketplace.
  // TikTok: nota branca sobre fundo preto para ficar visível.
  const base = channel==="tiktok" ? "bg-black" : "bg-white";
  const cls = variant==="rect"
    ? `h-8 w-auto shrink-0 object-contain rounded-md ${base} px-1.5 py-1`
    : `size-9 shrink-0 rounded-full border border-border object-contain ${base} p-1.5`;
  return <Image alt={channelNames[channel]} title={channelNames[channel]} src={src} width={36} height={36} unoptimized onError={()=>setFailed(true)} className={cls}/>;
}
function sourceChannel(offer:Offer):Channel|null {
  const label=String(offer.marketplace??"").trim().toLocaleLowerCase("pt-BR").replace(/\s+/g," ");
  return Object.hasOwn(channelKey,label)?channelKey[label]:null;
}
export function isChannel(offer:Offer,channel:string) { return sourceChannel(offer)===channel; }
const count = (v:unknown) => typeof v === "number"&&Number.isSafeInteger(v)&&v>=0?v.toLocaleString("pt-BR"):"Indisponível";
const units=(v:number|null)=>v===null?"Indisponível":count(v)+" un.";

function OfferCard({offer,onSelect}: {offer:Offer;onSelect:(o:Offer)=>void}) {
  const [details,setDetails]=useState(false);
  return <div className="space-y-2 py-2">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="font-semibold break-words">{offer.sellerName||"Vendedor não informado"}</span>
      <strong className="text-lg tabular">{isValidCatalogPrice(offer.priceValue)?formatBRL(offer.priceValue):"Indisponível"}</strong>
    </div>
    <button type="button" className={buttonClass("ghost","sm")} aria-expanded={details} onClick={()=>setDetails(value=>!value)}>
      {details?"Ocultar indicadores":"Ver indicadores"}<ChevronDown aria-hidden className="size-4"/>
    </button>
    {details&&<>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        {[["Estoque informado",USE_MOCKS?"Indisponível":count(offer.amountAvailable)],
          ["Visitas informadas no mês",USE_MOCKS?"Indisponível":count(offer.amountVisitsLastMonth)],
          ["Vendas sem período",formatReportedSales(offer.amountSold,USE_MOCKS)],
          ["Frete informado",String(offer.shipping??"Indisponível")]].map(([label,value])=>
          <div key={label} className="rounded-lg bg-surface-2 p-3"><dt className="text-muted">{label}</dt><dd className="font-semibold">{value}</dd></div>
        )}
      </dl>
      <SalesHistory periods={USE_MOCKS?undefined:(offer as Offer&{salesHistory?:History}).salesHistory}/>
      <p className="text-xs text-muted">Histórico diário e data de ativação não comprovados nesta fonte.</p>
      <button type="button" className={buttonClass("ghost","sm")} onClick={()=>onSelect(offer)}>Detalhes da oferta</button>
    </>}
  </div>;
}
function Photo({src,name}:{src:string|null;name:string}) {
  const [failed,setFailed]=useState<string|null>(null);
  return <div className="grid size-[88px] shrink-0 place-items-center overflow-hidden rounded-xl border border-border sm:size-28">
    {src&&failed!==src?<Image src={src} alt={name} width={112} height={112} unoptimized referrerPolicy="no-referrer"
      className="size-full object-contain p-1" onError={()=>setFailed(src)}/>:
      <span className="px-2 text-center text-xs text-muted">Foto original indisponível</span>}
  </div>;
}
function ChampionPanel({result}:{result:ReturnType<typeof groupOwnChampion>}) {
 const leader=result.status==="known"?result:null;
 const [days,setDays]=useState<30|60|90>(30);
 const sales=leader?(days===30?leader.sales30:days===60?leader.sales60:leader.sales90):null;
 return <section className="space-y-3" aria-label="Indicadores próprios">
 <dl className="grid grid-cols-3 gap-3">{[["Preço do anúncio",leader?.priceCents!=null?formatBRL(leader.priceCents/100):"Indisponível"],[`Vendas em ${days} dias`,sales===null?"Indisponível":count(sales)],["Estoque disponível",units(leader?.stockUnits??null)]].map(([label,value])=><div key={label} className="min-w-0"><dt className="text-xs text-muted sm:text-sm">{label}</dt><dd className="mt-2 break-words text-sm font-semibold sm:text-lg">{value}</dd></div>)}</dl>
 <div className="flex gap-2" aria-label="Período de vendas">{([30,60,90] as const).map(d=><button key={d} type="button" aria-pressed={days===d} onClick={()=>setDays(d)} className={`rounded-full border border-border px-3 py-1 text-xs ${days===d?"bg-surface-2 font-semibold":""}`}>{d} dias</button>)}</div>
 </section>;
}
export default function ProductCard({group,onSelectOffer,ownRead}:Readonly<{
  group:ProductGroup;myPrice:number|null;onMyPriceChange:(v:number|null)=>void;onSelectOffer:(o:Offer)=>void;
  /** Supply only a permission-checked read with an exact listing/account/GTIN mapping. */
  ownRead?:OwnCardRead;
}>) {
  const gtin=canonicalGtin(group.ean);
  const query=new URLSearchParams();
  if(normalizeEan(group.ean))query.set("ean",group.ean);else query.set("q",group.name);
  const own=groupOwnChampion(USE_MOCKS?undefined:ownRead,gtin);
  const photo=USE_MOCKS?null:confirmedProductPhoto(group,gtin,webUrl,canonicalGtin);
  const matching:Record<Channel,Offer[]>={mercadolivre:[],amazon:[],shopee:[],magalu:[],tiktok:[]};
  const unknownOffers:Offer[]=[];
  for(const o of group.offers){const key=sourceChannel(o);if(key)matching[key].push(o);else unknownOffers.push(o);}
  const byPrice=(a:Offer,b:Offer)=>(isValidCatalogPrice(a.priceValue)?a.priceValue:Infinity)-(isValidCatalogPrice(b.priceValue)?b.priceValue:Infinity);
  return <article className="sp-master-card mx-auto w-full max-w-[860px] space-y-5 rounded-2xl border border-border bg-surface p-4 text-fg shadow-card sm:p-6">
    <header className="flex items-start gap-4">
      <Photo src={photo} name={group.name}/>
      <div className="min-w-0">
        <h3 className="break-words text-xl font-semibold leading-snug">{group.name}</h3>
        <p className="mt-1 text-sm text-muted">{gtin?`EAN ${group.ean}`:"EAN não confirmado"}</p>
        <p className="mt-1 flex items-center gap-1 text-sm font-semibold">{own.status==="known"?<><Trophy className="size-4 text-amber-600"/>Campeão de vendas<span className="font-normal text-muted">em</span><ChannelMark channel={channelKey[own.marketplace]} variant="rect"/></>:"Campeão de vendas ainda não confirmado"}</p>
        {own.channels.length>0&&<ul className="mt-2 flex flex-wrap gap-2" aria-label="Minhas lojas verificadas">{
          own.channels.map(m=>{const key=channelKey[m];return <li className="inline-flex items-center" key={m} title={channelNames[key]}>
            <ChannelMark channel={key}/>
          </li>;})
        }</ul>}
        
      </div>
    </header>
    <div className="flex flex-wrap items-center gap-3" aria-label="Canais de pesquisa disponíveis no painel">{channels.map(channel=><span key={channel} title={channelNames[channel]}><ChannelMark channel={channel}/></span>)}</div>
    <ChampionPanel result={own}/>
    <section className="rounded-xl bg-surface-2 p-3"><Link href="/inteligencia/super-buyer" className="flex items-center gap-2 font-semibold text-brand-strong"><ShoppingCart className="size-4"/>Super Buyer</Link><p className="mt-1 text-sm text-muted">Economia e custo de aquisição aguardando cotação vinculada.</p></section>
    <details className="group rounded-2xl border border-border px-4 py-2"><summary className="flex cursor-pointer list-none items-center justify-center gap-2 rounded-full border-0! bg-transparent! py-3! text-fg! text-sm font-medium [&::-webkit-details-marker]:hidden">{own.channels.length?`Ver meus anúncios nos ${own.channels.length} marketplaces`:"Ver meus anúncios"}<ChevronDown className="size-4 group-open:rotate-180"/></summary><p className="py-3 text-sm text-muted">{own.channels.length?"Canais próprios confirmados; consulte a operação para os anúncios individuais.":"Nenhum anúncio próprio confirmado nesta consulta."}</p></details>
    <details className="group rounded-xl border border-border p-3"><summary className="flex cursor-pointer list-none items-center justify-center gap-2 rounded-full border-0! bg-transparent! py-3! text-fg! text-sm font-medium [&::-webkit-details-marker]:hidden">Ver concorrentes<ChevronDown className="size-4 group-open:rotate-180"/></summary><section aria-label="Comparação de mercado" className="mt-3">
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <h4 className="font-semibold">Comparação de mercado</h4><span className="shrink-0 text-xs text-muted sm:text-sm">5 canais</span>
      </div>
      <p className="pb-1 text-xs text-muted">{USE_MOCKS?"Dados de demonstração. ":""}Ofertas da consulta atual; vínculo com sua loja não confirmado.</p>
      <div className="space-y-0">
        {channels.map(channel=>{
          const list=matching[channel].sort(byPrice),best=list[0];
          const amount=best&&isValidCatalogPrice(best.priceValue)?formatBRL(best.priceValue):best?"Preço indisponível":"Sem dados nesta consulta";
          return <details key={channel} className="group rounded-xl border border-border mb-2 p-1">
            <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-2 rounded-md border-0! bg-transparent! px-1! py-1! font-normal! text-fg! outline-offset-2 hover:bg-surface-2! focus-visible:outline-2 focus-visible:outline-brand-strong sm:min-h-10! [&::-webkit-details-marker]:hidden">
              <ChannelMark channel={channel}/>
              <span className="min-w-0 flex-1">
                <span className="block break-words text-sm font-medium">{channelNames[channel]}</span>
              </span>
              <span className="w-[38%] max-w-40 break-words text-right text-xs font-semibold tabular sm:text-sm">{amount}</span>
              <ChevronDown className="size-4 shrink-0 text-muted group-open:rotate-180" aria-hidden/>
            </summary>
            <div className="px-1 pb-2 sm:px-2">
              {best?<><p className="text-xs text-muted">{list.length} {list.length===1?"oferta":"ofertas"} neste canal</p><OfferCard offer={best} onSelect={onSelectOffer}/></>:<p className="py-2 text-xs text-muted">Nenhuma oferta nos dados disponíveis desta consulta.</p>}
              {list.length>1&&<details className="border-t border-border pt-2">
                <summary className="cursor-pointer py-2 text-sm font-medium text-brand-strong">{list.length===2?"Ver outra oferta":`Ver outras ${list.length-1} ofertas`}</summary>
                <div className="divide-y divide-border">{list.slice(1).map((o,i)=><OfferCard key={`${o.id}-${i}`} offer={o} onSelect={onSelectOffer}/>)}</div>
              </details>}
            </div>
          </details>;
        })}
      </div>
      {unknownOffers.map((o,i)=><section key={`${o.id}-${i}`} className="border-t border-border pt-2">
        <p className="text-sm text-muted">Canal não identificado: {o.marketplace}</p><OfferCard offer={o} onSelect={onSelectOffer}/>
      </section>)}
    </section></details>
    <footer className="flex flex-col gap-2 border-t border-border pt-2">
      {group.stats&&<details>
        <summary className="cursor-pointer py-2 text-sm text-muted">Ver posição de preços</summary>
        <PricePositionBar stats={group.stats}/>
      </details>}
      <Link className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-brand-strong underline" href={`/inteligencia?${query}`}>
        <BarChart3 className="size-4" aria-hidden/> Pesquisa detalhada
      </Link>
    </footer>
  </article>;
}
