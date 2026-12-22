const dachshund = [
  "                        __",
  '     ,                    ," e`--o',
  "    ((                   (  | __,'",
  "     \\~----------------' \\_;/",
  "     (                      /",
  "     /) ._______________.  )",
  "    (( (               (( (",
  "     ``-'               ``-'",
].join("\n");

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-12">
      <h1 className="text-center text-5xl font-normal tracking-wide">
        HI tunico custoso
      </h1>
      <pre
        aria-label="ASCII dachshund"
        className="overflow-x-auto p-6 font-mono text-lg leading-tight"
      >
        {dachshund}
      </pre>
    </main>
  );
}
