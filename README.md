# Book Doctor

> A private, AI-aware home for your reading life.

Track your library, see your reading patterns, and chat with an AI companion that actually knows what you've read. Built as a full-stack capstone project on Next.js 16, deployed on Vercel.

**Live:** [book-doctor-vercel.vercel.app](https://book-doctor-vercel.vercel.app)

---

## What it does

Book Doctor is a personal reading tracker with four sections:

- **Dashboard** — at-a-glance stats (books finished, currently reading, want to read, library total), the books you're in the middle of with page-level progress bars, last activity, and account info.
- **Books** — your personal library. Add books with title, author, page count, and category. Move them between *Want to read*, *Reading*, and *Finished*. Update progress page-by-page.
- **Doctor Book** — a streaming AI chat that calls tools to read your library, recently-finished list, and reading stats, then gives recommendations grounded in your actual taste — not generic ones. **Conversation history persists** across reloads, browsers, and sign-outs.
- **Analysis** — visual breakdown of your reading: bar chart of books finished per month (last 12), pie chart of books by category. Includes an **AI Categorization Agent** that auto-assigns categories to uncategorized books using a tool-loop pattern, with a per-book rationale.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) + React 19 |
| Styling | Tailwind CSS v4 + Fraunces serif |
| Auth | Clerk |
| Database | Neon Postgres (via Vercel Marketplace) |
| ORM | Drizzle |
| AI | Vercel AI SDK v6 + OpenAI (`gpt-4o-mini`) |
| Charts | Recharts |
| Hosting | Vercel |

## Architecture

See **[ARCHITECTURE.md](./ARCHITECTURE.md)** for the full system diagram, folder layout, schema, data flow, and build phases.

The high-level shape:

```
Browser → Vercel (Next.js) → Vercel Functions ──┬── Clerk (auth)
                                                 ├── OpenAI (chat + categorize agents)
                                                 └── Neon Postgres (4 tables)
```

The Doctor Book chat uses `streamText` with `stopWhen: stepCountIs(5)` and three tools (`getMyLibrary`, `getRecentlyFinished`, `getReadingStats`). The Categorization Agent uses `generateText` with one tool (`assignCategories`) that persists to the DB and captures rationales for display.

## Running locally

### Prerequisites

- Node.js 20+
- A Clerk account ([clerk.com](https://clerk.com)) with an application created
- An OpenAI API key
- A Neon Postgres database (the easiest path is via [Vercel](https://vercel.com) → your project → Storage → Create Database → Neon)

### Setup

```bash
git clone https://github.com/Olasogba/book-doctor-vercel.git
cd book-doctor-vercel
npm install
```

### Environment variables

Create `.env.local` in the project root with:

```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# OpenAI
OPENAI_API_KEY=sk-...

# Neon Postgres (full set provided by Vercel/Neon integration)
POSTGRES_URL=postgres://...
POSTGRES_URL_NON_POOLING=postgres://...
# ...plus the rest of the Vercel/Neon environment block
```

If you've linked the project to Vercel, the easiest way to get all of these locally is:

```bash
vercel env pull .env.local --environment=production
```

### Initialise the database

```bash
npm run db:push
```

This creates the `books`, `chat_threads`, and `chat_messages` tables in your Neon database from the Drizzle schema in `lib/db/schema.ts`.

### Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You'll be redirected to `/sign-in` — create an account, then explore the four sections.

## Available scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Next.js dev server with Turbopack |
| `npm run build` | Production build (typechecks + bundles) |
| `npm run start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run db:push` | Push the Drizzle schema to Postgres (no migration files) |
| `npm run db:generate` | Generate SQL migration files from schema |
| `npm run db:studio` | Open Drizzle Studio (browse the database) |

## Deploying

This project is set up to deploy on Vercel with the Neon Postgres integration. From the project root:

```bash
vercel deploy --prod
```

Or connect the GitHub repo to Vercel for automatic deploys on every push to `main`.

## Project structure

```
app/                       Next.js App Router routes + layouts
  page.tsx                 Dashboard (/)
  books/                   Library section + server actions
  doctor/                  AI chat + persistence + clear thread action
  analysis/                Charts + Categorization Agent
  api/chat/route.ts        Streaming chat endpoint
  sign-in, sign-up/        Clerk auth pages
lib/
  db/                      Drizzle client + schema
  books/                   Library queries, agent tools, analytics aggregations
  chat/store.ts            Chat thread / message persistence helpers
middleware.ts              Clerk route protection
ARCHITECTURE.md            System diagram and detailed architecture notes
```

## License

MIT — feel free to fork and learn from the code.
