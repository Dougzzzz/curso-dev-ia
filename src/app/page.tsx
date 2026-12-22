import { ConfettiBurst } from "@/components/ConfettiBurst";

export const dynamic = "force-dynamic";

// "new" (or "old") covers all published root contents; the default "relevant"
// strategy only returns the featured subset (~353 items), not the full total.
const TABNEWS_API =
  "https://www.tabnews.com.br/api/v1/contents?strategy=new&per_page=1";
const TABNEWS_URL = "https://www.tabnews.com.br/";

async function getPublishedContentsCount(): Promise<number | null> {
  try {
    const response = await fetch(TABNEWS_API, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "Cache-Control": "no-cache",
      },
    });

    if (!response.ok) return null;

    const totalRows = response.headers.get("x-pagination-total-rows");
    if (totalRows) {
      const parsed = Number(totalRows);
      if (Number.isFinite(parsed)) return parsed;
    }

    const lastPage = response.headers
      .get("link")
      ?.match(/[?&]page=(\d+)[^>]*>;\s*rel="last"/)?.[1];

    return lastPage ? Number(lastPage) : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const contentsCount = await getPublishedContentsCount();

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-6 py-12 text-center">
      <ConfettiBurst />

      <div className="flex max-w-2xl flex-col items-center gap-6">
        <h1 className="text-5xl font-normal tracking-tight">Em Construção</h1>

        <p className="text-lg leading-relaxed">
          Estamos nesse momento reconstruindo o TabNews, um ambiente na internet
          pra quem trabalha com tecnologia e precisa consumir conteúdos com valor
          concreto.
        </p>

        <p className="text-sm text-neutral-600">
          {contentsCount !== null ? (
            <>
              <strong className="font-semibold text-foreground">
                {contentsCount.toLocaleString("pt-BR")}
              </strong>{" "}
              conteúdos publicados no TabNews
            </>
          ) : (
            "Não foi possível carregar a quantidade de conteúdos no momento."
          )}
        </p>

        <a
          href={TABNEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-base underline underline-offset-4 transition-opacity hover:opacity-70"
        >
          {TABNEWS_URL}
        </a>
      </div>
    </main>
  );
}
