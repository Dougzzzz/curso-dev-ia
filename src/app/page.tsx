import { Suspense } from "react";
import { ConfettiBurst } from "@/components/ConfettiBurst";

export const dynamic = "force-dynamic";

// "new" (or "old") covers all published root contents; the default "relevant"
// strategy only returns the featured subset (~353 items), not the full total.
const TABNEWS_API =
  "https://www.tabnews.com.br/api/v1/contents?strategy=new&per_page=1";
const TABNEWS_URL = "https://www.tabnews.com.br/";

// Reserve space for the fallback/error copy so narrow viewports don't shift layout.
const countStyles = "min-h-10 sm:min-h-5 text-sm tabular-nums text-neutral-700";

async function PublishedContentsCount() {
  let count: number | null = null;

  try {
    const response = await fetch(TABNEWS_API, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "Cache-Control": "no-cache",
      },
    });

    if (response.ok) {
      const totalRows = response.headers.get("x-pagination-total-rows");
      if (totalRows) {
        const parsed = Number(totalRows);
        if (Number.isFinite(parsed)) count = parsed;
      }

      if (count === null) {
        const lastPage = response.headers
          .get("link")
          ?.match(/[?&]page=(\d+)[^>]*>;\s*rel="last"/)?.[1];
        if (lastPage) count = Number(lastPage);
      }
    }
  } catch {
    // Keep count as null and show the graceful fallback below.
  }

  return (
    <p className={countStyles}>
      {count !== null ? (
        <>
          <strong className="font-semibold text-foreground">
            {count.toLocaleString("pt-BR")}
          </strong>{" "}
          conteúdos publicados no TabNews
        </>
      ) : (
        "Não foi possível carregar a quantidade de conteúdos no momento."
      )}
    </p>
  );
}

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-6 py-12 text-center">
      <ConfettiBurst />

      <div className="flex max-w-2xl flex-col items-center gap-6">
        <h1 className="text-4xl font-normal tracking-tight sm:text-5xl">
          Em Construção
        </h1>

        <p className="text-lg leading-relaxed">
          Estamos nesse momento reconstruindo o TabNews, um ambiente na internet
          pra quem trabalha com tecnologia e precisa consumir conteúdos com valor
          concreto.
        </p>

        <Suspense fallback={<p className={countStyles} aria-hidden="true" />}>
          <PublishedContentsCount />
        </Suspense>

        <a
          href={TABNEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded text-base underline underline-offset-4 transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          {TABNEWS_URL}
        </a>
      </div>
    </main>
  );
}
