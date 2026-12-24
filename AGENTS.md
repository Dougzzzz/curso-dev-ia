<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project Structure

## Stack

- **Next.js 16.2.12** (App Router, Turbopack as default bundler)
- **React 19.2.4** / **TypeScript 5**
- **Tailwind CSS v4** (PostCSS plugin `@tailwindcss/postcss`)
- **react-confetti 6.4.0** (client-side confetti animation on page load)
- **ESLint 10** flat config (`@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `@next/eslint-plugin-next` 16.2.12)
- **Prettier 3.10.3** (`.prettierrc`, `.prettierignore`, `eslint-config-prettier/flat` last in ESLint config)

## Directory layout

```
curso-dev-ia/
├── src/
│   ├── app/
│   │   ├── favicon.ico      # Site favicon
│   │   ├── globals.css      # Tailwind import, theme fonts, base colors
│   │   ├── layout.tsx       # Root layout (html/body, typed Metadata)
│   │   └── page.tsx         # Home route "/": "Em Construção" + live TabNews count
│   └── components/
│       └── ConfettiBurst.tsx # Client component: confetti on load (react-confetti)
├── public/                  # Static assets served at the root
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
├── .gitignore
├── .prettierignore          # Files excluded from Prettier
├── .prettierrc              # Prettier config (defaults)
├── AGENTS.md                # Agent rules and project structure
├── CLAUDE.md                # Same agent rules (Claude Code)
├── eslint.config.mjs        # ESLint flat config (js, typescript-eslint, react-hooks, @next/next)
├── next.config.ts           # Next.js TypeScript config
├── next-env.d.ts            # Auto-generated Next.js types (gitignored)
├── package.json             # Dependencies and scripts
├── package-lock.json
├── postcss.config.mjs       # Tailwind CSS v4 PostCSS plugin
├── README.md
└── tsconfig.json            # Strict TS, "@/*" alias -> "./src/*"
```

Generated/ignored directories: `node_modules/`, `.next/`.

## Conventions

- Routes live under `src/app/` using the App Router (`page.tsx`, `layout.tsx`); import path alias `@/*` maps to `./src/*`.
- Components are Server Components by default; add `"use client"` only when interactivity or browser APIs are required.
- Page metadata is exported as `export const metadata: Metadata` in `layout.tsx` (or per-page `page.tsx`).
- Styling uses Tailwind CSS v4 utility classes; `@theme inline` in `src/app/globals.css` maps `--font-sans` to `"Arial Narrow"`.
- `src/app/page.tsx` is a dynamic Server Component (`export const dynamic = "force-dynamic"`). Static content renders immediately, while `<Suspense>` streams `PublishedContentsCount` from `https://www.tabnews.com.br/api/v1/contents?strategy=new&per_page=1` with `next: { revalidate: 60 }` (Next.js data cache shared across requests, refreshed at most every 60 s) reading `x-pagination-total-rows`. `strategy=new` is required because the default `strategy=relevant` only covers the featured subset, not all published contents.
- Client-side animation lives in `src/components/ConfettiBurst.tsx` (`"use client"`), dynamically imports `react-confetti` during browser idle time so it stays off the critical path, and respects `prefers-reduced-motion`.

## Commands

- `npm run dev` — start the development server (Turbopack)
- `npm run build` — production build
- `npm run start` — serve the production build
- `npm run lint` — run ESLint (`eslint .`, flat config)
- `npm run format` — format all files with Prettier (`prettier --write .`)
- `npm run format:check` — verify formatting (`prettier --check .`)

## CI e fluxo de commits

- Alterações na `main` entram obrigatoriamente por pull request; o ruleset `main` exige os checks `Prettier`, `ESLint` e `Testes automatizados` e bloqueia force push e exclusão da branch.
- Pré-commit: Husky 9 + lint-staged 17 rodam `eslint` e `prettier --check` nos arquivos staged (`.husky/pre-commit` e seção `lint-staged` em `package.json`), bloqueando commits com erros de lint ou formatação.
- Pull requests: `.github/workflows/ci.yml` roda três jobs independentes no Node 22 (`actions/checkout@v7.0.1`, `actions/setup-node@v7.2.0`, `npm ci`): `Prettier` (`npm run format:check`), `ESLint` (`npm run lint`) e `Testes automatizados` (`npm test`, que executa o build e valida as rotas HTTP).
