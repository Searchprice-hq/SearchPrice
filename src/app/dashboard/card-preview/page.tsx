import ProductChampionCard from "@/components/dashboard/ProductChampionCard";

export const metadata = {
  title: "Prévia — Card de produto aprovado",
  description:
    "Prévia isolada do card de produto aprovado pelo CEO, com dados fictícios.",
};

/**
 * Rota isolada de prévia (18/12/2026). Não altera o dashboard atual.
 * Integração ao dashboard e dados reais dependem de revisão da CTO (Bia)
 * e homologação dos canais (Dot).
 */
export default function CardPreviewPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <p className="mb-4 text-sm text-neutral-500">
        Prévia interativa — dados fictícios · referência visual aprovada pelo CEO
      </p>
      <ProductChampionCard />
      <p className="mt-6 text-center text-xs text-neutral-400">
        Mercado Livre, Amazon, Shopee, Magalu e TikTok Shop são marcas de seus
        respectivos titulares.
      </p>
    </main>
  );
}
