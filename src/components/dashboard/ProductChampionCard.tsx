"use client";

import { useState } from "react";

/**
 * Card de produto — referência visual aprovada pelo CEO (18/12/2026).
 * Componente isolado: recebe dados por props; valores padrão são fictícios
 * para prévia. A ligação com dados reais das APIs é responsabilidade da
 * integração (Dot), após homologação de cada canal e revisão da CTO (Bia).
 * Regras visuais aprovadas:
 * - canais como bolinhas redondas com o logo real dentro (sem nome escrito);
 * - campeão identificado com o logo retangular do marketplace;
 * - gráfico de um canal usa uma cor só, a cor do canal.
 */

export type MarketplaceId =
  | "mercado-livre"
  | "amazon"
  | "shopee"
  | "magalu"
  | "tiktok-shop";

export const MARKETPLACES: Record<
  MarketplaceId,
  { nome: string; icone: string; logo: string; cor: string }
> = {
  "mercado-livre": {
    nome: "Mercado Livre",
    icone: "/marketplaces/mercado-livre.svg",
    logo: "/marketplaces/mercado-livre.svg",
    cor: "#f5c400",
  },
  amazon: {
    nome: "Amazon",
    icone: "/marketplaces/amazon.svg",
    logo: "/marketplaces/amazon.svg",
    cor: "#111111",
  },
  shopee: {
    nome: "Shopee",
    icone: "/marketplaces/shopee.svg",
    logo: "/marketplaces/shopee.svg",
    cor: "#ee4d2d",
  },
  magalu: {
    nome: "Magalu",
    icone: "/marketplaces/magalu.svg",
    logo: "/marketplaces/magalu.svg",
    cor: "#0086ff",
  },
  "tiktok-shop": {
    nome: "TikTok Shop",
    icone: "/marketplaces/tiktok.svg",
    logo: "/marketplaces/tiktok.svg",
    cor: "#111111",
  },
};

export interface ProductChampionCardProps {
  nome?: string;
  ean?: string;
  foto?: string;
  campeaoEm?: MarketplaceId;
  canaisAtivos?: MarketplaceId[];
  precoAnuncio?: string;
  vendas30Dias?: number;
  estoque?: number;
  superBuyerLoja?: string;
  superBuyerCustoAtual?: string;
  superBuyerNovoCusto?: string;
  superBuyerEconomia?: string;
}

export default function ProductChampionCard({
  nome = "Fone Bluetooth com microfone",
  ean = "7896418812365",
  foto = "/marketplaces/produto-fone.png",
  campeaoEm = "mercado-livre",
  canaisAtivos = ["mercado-livre", "amazon", "shopee", "magalu", "tiktok-shop"],
  precoAnuncio = "R$ 89,90",
  vendas30Dias = 142,
  estoque = 320,
  superBuyerLoja = "Loja do Gerson",
  superBuyerCustoAtual = "R$ 45,00",
  superBuyerNovoCusto = "R$ 32,00",
  superBuyerEconomia = "28,9% de economia",
}: ProductChampionCardProps) {
  const [aberto, setAberto] = useState<"meus" | "concorrentes" | null>(null);
  const campeao = MARKETPLACES[campeaoEm];

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={foto}
          alt={nome}
          className="h-24 w-24 rounded-2xl border border-neutral-100 object-cover"
        />
        <div>
          <h2 className="text-xl font-semibold">{nome}</h2>
          <p className="text-sm text-neutral-500">EAN {ean}</p>
          <p className="mt-2 flex items-center gap-2 font-semibold">
            <span aria-hidden>🏆</span> Campeão de vendas
            <span className="font-normal text-neutral-500">em</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={campeao.logo}
              alt={campeao.nome}
              className="h-8 w-auto object-contain"
            />
          </p>
          <div className="mt-2 flex items-center gap-2.5">
            {canaisAtivos.map((id) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={id}
                src={MARKETPLACES[id].icone}
                alt={MARKETPLACES[id].nome}
                title={MARKETPLACES[id].nome}
                className="h-9 w-9 rounded-full border border-neutral-200 bg-white object-contain p-1"
              />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4">
        <div>
          <p className="text-sm text-neutral-500">Preço do anúncio</p>
          <p className="mt-1 text-xl font-semibold">{precoAnuncio}</p>
        </div>
        <div>
          <p className="text-sm text-neutral-500">Vendas em 30 dias</p>
          <p className="mt-1 text-xl font-semibold">{vendas30Dias}</p>
        </div>
        <div>
          <p className="text-sm text-neutral-500">Estoque disponível</p>
          <p className="mt-1 text-xl font-semibold">{estoque}</p>
        </div>
      </div>

      <div className="mt-6 flex items-start justify-between gap-4 rounded-2xl bg-green-50 p-4">
        <div>
          <p className="font-semibold text-green-700">🛒 Super Buyer</p>
          <p className="mt-1">{superBuyerLoja}</p>
          <p className="text-sm text-neutral-500">
            Seu custo: <span className="line-through">{superBuyerCustoAtual}</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-green-700">{superBuyerNovoCusto}</p>
          <p className="text-green-700">{superBuyerEconomia}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setAberto(aberto === "meus" ? null : "meus")}
        className="mt-4 w-full rounded-full border border-neutral-300 py-3 font-medium hover:bg-neutral-50"
      >
        Ver meus anúncios nos {canaisAtivos.length} marketplaces ⌄
      </button>
      {aberto === "meus" && (
        <ul className="mt-2 divide-y divide-neutral-100">
          {canaisAtivos.map((id) => (
            <li key={id} className="flex items-center gap-3 py-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={MARKETPLACES[id].icone}
                alt=""
                className="h-8 w-8 rounded-full border border-neutral-200 bg-white object-contain p-1"
              />
              <span className="font-medium">{MARKETPLACES[id].nome}</span>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => setAberto(aberto === "concorrentes" ? null : "concorrentes")}
        className="mt-3 w-full rounded-full border border-neutral-300 py-3 font-medium hover:bg-neutral-50"
      >
        Ver concorrentes ⌄
      </button>
      {aberto === "concorrentes" && (
        <p className="mt-3 text-sm text-neutral-500">
          Concorrentes serão listados aqui com dados da integração, após
          homologação de cada canal.
        </p>
      )}
    </section>
  );
}
