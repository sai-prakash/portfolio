# sai-prakash.vercel.app

Portfolio, writing and live demos for Sai Prakash. Next.js on Vercel, content in this repo, edited with Keystatic, with a small language model that runs in the visitor's browser.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000, editor at http://localhost:3000/keystatic
npm run build        # builds the search index, then the site
```

Drafts are visible in local development only. Preview and production builds show only `status: published`. On Node 24 use `npm test`, then `npm run build` and `npm run verify:release` to check the generated routes, search index and CV.

## How it's put together

| Part | Where | Notes |
| --- | --- | --- |
| Pages | `app/(site)` | Home, work, writing, tags, /hire, /playground. Statically generated. |
| Content | `content/posts`, `content/work` | MDX with front matter. `content/about.json` holds facts the guide uses. |
| Editor | `/keystatic`, `keystatic.config.tsx` | Git-based. Local mode in dev; GitHub mode in production. |
| Live demos | `components/demos` | Register in `registry.ts`, map in `DemoRenderer.tsx`. Editors insert them as a "Live demo" block. Any web demo can go in an "Embed" block. |
| AI guide | `components/AskSai.tsx`, `lib/ai` | BM25 search over `public/search-index.json` (built by `scripts/build-index.mjs`), then Qwen2.5 0.5B via WebLLM if the visitor opts in. Falls back to quoting the best passage. |
| Playground | `components/Playground.tsx`, `lib/playground.ts` | Qwen2.5 1.5B generates UI JSON from a tiny design system; six checks grade it; failures are fed back. Recorded runs when there's no WebGPU. |
| SEO | `app/sitemap.ts`, `app/robots.ts`, `app/feed.xml`, `app/llms.txt`, `opengraph-image.tsx` files, JSON-LD in pages | Previews are `noindex` via robots. |
| Analytics | `@vercel/analytics`, `@vercel/speed-insights` | Page views on every plan. Custom events (`cta_email`, `cta_hire_page`, `role_switch`, `ai_question`, `playground_run`, ...) need Vercel Pro. |

## Deploy on Vercel (one project)

1. Import `sai-prakash/portfolio` in Vercel. Framework: Next.js. No other settings needed.
2. Environment variables:
   - Production: `NEXT_PUBLIC_SITE_URL=https://sai-prakash.vercel.app`
3. In the project, turn on **Analytics** and **Speed Insights**.
4. Verify the production alias and canonical URLs.

## Turn on the web editor in production

1. Run `npm run dev` and open `http://localhost:3000/keystatic` with `NEXT_PUBLIC_KEYSTATIC_STORAGE=github` in `.env.local`.
2. Follow Keystatic's prompt to create the GitHub app. It writes `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` and `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` into `.env.local`.
3. Copy those four plus `NEXT_PUBLIC_KEYSTATIC_STORAGE=github` into Vercel's Production environment.
4. Edit at `https://sai-prakash.vercel.app/keystatic`. Every save is a commit; Vercel redeploys.

## Add a live demo

1. Create `components/demos/MyDemo.tsx` (a client component).
2. Add `'my-demo': { label: 'My demo' }` to `components/demos/registry.ts`.
3. Add `'my-demo': dynamic(() => import('./MyDemo'))` to `DemoRenderer.tsx`.
4. It appears in the editor's "Live demo" menu.

## Before publishing

- Every number, title and date must have a source Sai has confirmed.
- Product screens are recreated with sample data and labelled as such.
- `npm run build` and the tests pass, and the preview has been checked on a phone.
