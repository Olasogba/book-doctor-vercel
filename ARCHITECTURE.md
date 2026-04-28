# Book Doctor — Architecture

A reading companion app: track your library, chat with an AI agent that knows
your books, see analytics, run an AI categorization agent on uncategorized
books. Built on Next.js 16 + Vercel + Neon Postgres.

## System diagram

```
┌──────────────────────────────────────────────────────────────────┐
│                          User browser                             │
└──────────────────────────────┬───────────────────────────────────┘
                               │ HTTPS
                               ▼
┌──────────────────────────────────────────────────────────────────┐
│              Vercel Edge / CDN  (book-doctor-vercel.vercel.app)   │
└──────────────────────────────┬───────────────────────────────────┘
                               │ Next.js App Router
                               ▼
       ┌─────────────────────────────────────────────────────┐
       │  Vercel Functions (server components + route handlers)│
       │                                                      │
       │  middleware.ts ──── Clerk auth (JWT verify)          │
       │                                                      │
       │  /              → app/page.tsx       (Dashboard)     │
       │  /books         → app/books/...      (CRUD)          │
       │  /doctor        → app/doctor/...     (Chat UI)       │
       │  /analysis      → app/analysis/...   (Charts + Agent)│
       │  /api/chat      → streamText agent + 3 tools         │
       └────┬───────────────┬────────────────┬────────────────┘
            │               │                │
            ▼               ▼                ▼
       ┌─────────┐    ┌──────────┐    ┌──────────────┐
       │ Clerk   │    │ OpenAI   │    │ Neon Postgres │
       │ (auth)  │    │ (gpt-4o- │    │  (4 tables)   │
       │         │    │  mini)   │    │               │
       └─────────┘    └──────────┘    └──────────────┘
```

## Folder layout

```
book-doctor-vercel/
├── app/                              # Next.js App Router
│   ├── _components/
│   │   └── TopNav.tsx                # Sticky nav, active-route highlight
│   ├── page.tsx                      # Dashboard (/)
│   ├── layout.tsx                    # Root: ClerkProvider + fonts + bg
│   ├── globals.css
│   ├── books/
│   │   ├── page.tsx                  # Library, grouped by status
│   │   ├── actions.ts                # Server actions: add/update/delete book
│   │   ├── categories.ts             # CATEGORIES const (separate from
│   │   │                             #   "use server" file)
│   │   └── _components/
│   │       ├── AddBookForm.tsx       # Client form (useActionState)
│   │       └── BookCard.tsx          # Status pills, progress, status moves
│   ├── doctor/
│   │   ├── page.tsx                  # Server: load thread+messages, render Chat
│   │   ├── actions.ts                # Server action: clearThread
│   │   └── _components/
│   │       ├── Chat.tsx              # useChat hook, streaming UI
│   │       └── ClearChatButton.tsx
│   ├── analysis/
│   │   ├── page.tsx                  # Charts + agent panel
│   │   ├── actions.ts                # Server action: autoCategorize (agent)
│   │   └── _components/
│   │       ├── Charts.tsx            # Recharts (bar + pie)
│   │       └── AutoCategorizeButton.tsx
│   ├── api/
│   │   └── chat/route.ts             # POST: streamText agent + tools + persist
│   ├── sign-in/[[...sign-in]]/page.tsx
│   └── sign-up/[[...sign-up]]/page.tsx
├── lib/
│   ├── db/
│   │   ├── index.ts                  # Drizzle client (Vercel Postgres)
│   │   └── schema.ts                 # Four tables (see Schema below)
│   ├── books/
│   │   ├── queries.ts                # listBooks, requireUserId, etc.
│   │   ├── agent-tools.ts            # Tool implementations for chat agent
│   │   └── analytics.ts              # getFinishedByMonth, getCountsByCategory
│   └── chat/
│       └── store.ts                  # getOrCreateThread, load/saveMessages
├── middleware.ts                     # Clerk route protection
├── drizzle.config.ts
└── ARCHITECTURE.md                   # this file
```

## Data flow — chat message round trip

```
1. User types in Chat.tsx → sendMessage({ text })
2. POST /api/chat with body { messages: UIMessage[], id: threadId }
3. route.ts:
     a. auth() resolves userId
     b. streamText({ model: gpt-4o-mini, tools: { getMyLibrary,
        getRecentlyFinished, getReadingStats }, stopWhen: stepCountIs(5) })
     c. agent loop: each tool's execute() reads from books table scoped by
        requireUserId()
     d. result.toUIMessageStreamResponse({
          originalMessages,
          onFinish: ({ messages }) =>
            saveMessages({ threadId, userId, messages })
        })
4. Client streams the response back into useChat's messages state
5. Reload: /doctor server component runs loadMessages(threadId) and
   passes them as initialMessages to useChat
```

The categorization agent (`app/analysis/actions.ts`) follows the same shape
but uses `generateText` (not streaming) with a single `assignCategories` tool
whose `execute` writes to the DB and captures the assignments via closure.

## Schema (Postgres / Drizzle)

```
books
├── id            uuid pk
├── user_id       text  (Clerk user id, indexed)
├── title         text
├── author        text
├── category      text  (nullable)
├── total_pages   int
├── current_page  int
├── status        varchar(20)  // want_to_read | reading | finished
├── started_at, finished_at, last_read_at, created_at  timestamptz

chat_threads
├── id              uuid pk
├── user_id         text (indexed)
├── created_at      timestamptz
└── last_message_at timestamptz

chat_messages
├── id          text pk          // SDK-generated UIMessage.id
├── thread_id   uuid fk → chat_threads(id) ON DELETE CASCADE
├── user_id     text             // denormalized for fast filtering
├── role        text             // 'user' | 'assistant'
├── parts       jsonb            // full UIMessage parts array (text + tool calls)
└── created_at  timestamptz
```

All tables are user-scoped — every query filters by `userId` via
`requireUserId()` (which calls Clerk's `auth()` and throws on missing).

## Auth flow

1. `middleware.ts` runs `clerkMiddleware` and protects every route except
   `/sign-in*` and `/sign-up*` via `auth.protect()`.
2. Server components and route handlers call `await auth()` to read the
   userId. `lib/books/queries.ts` exports `requireUserId()` which throws on
   missing — used everywhere DB access happens.
3. Client components access user info via `<UserButton />` (in `TopNav`)
   and the Clerk React hooks if needed.

## External services + env vars

| Service | Purpose | Env vars (in `.env.local` and Vercel) |
|---|---|---|
| Clerk | Auth, user management | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `NEXT_PUBLIC_CLERK_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL` |
| OpenAI | Chat agent + categorization agent (gpt-4o-mini) | `OPENAI_API_KEY` |
| Neon Postgres | All app data (4 tables above) | `POSTGRES_URL`, `DATABASE_URL`, plus the rest of the Vercel/Neon set |
| Vercel | Hosting, build, env management | `vercel link` + `vercel env pull` |

`vercel env pull --environment=production .env.local` syncs all of the above
into local dev.

## Build phases (history)

| Phase | What | Files |
|---|---|---|
| 0 | Scaffold + first deploy | `create-next-app`, initial Vercel link |
| 1 | DB + Clerk | `middleware.ts`, `lib/db/`, `app/sign-in,sign-up` |
| 2 | Books CRUD | `app/books/` |
| 3 | Doctor Book chat | `app/api/chat/`, `app/doctor/` |
| 4 | Dashboard | `app/page.tsx` |
| 5 | Analysis + charts | `app/analysis/` |
| 6 | TopNav + final deploy | `app/_components/TopNav.tsx` |
| post-v1 | UI polish (warm palette + Fraunces) | most pages |
| post-v1 | AI categorization agent | `app/analysis/actions.ts` |
| post-v1 | Chat persistence | `lib/chat/store.ts`, schema additions |
