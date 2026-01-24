# Zero-Flicker Category Grid Architecture
### tRPC + TanStack Query Prefetch + Supabase Realtime

---

## Goals

- Categories render **instantly on first paint**
- Zero hydration warnings
- Zero loading flicker
- No `useEffect`
- Fully optimistic mutations
- Realtime updates from Supabase
- Stable, predictable client rendering
- UI and styles remain unchanged

---

## Root Cause of Current Flickering

### ❌ Architectural Issues

1. `CategoryCard` fetches data itself
2. React Query runs **after hydration**
3. Server renders empty grid
4. Client renders populated grid
5. HTML mismatch → hydration error
6. Loading/Error components render during hydration

---

## Core Principle (Non-Negotiable)

> **Server fetches data once
Client only reads from cache**

---

## Final Architecture

Server Component (RSC)
└── Prefetch categories via tRPC
└── Dehydrate React Query cache
└── CategoryGridClient
├── useQuery() (cache-only)
└── CategoryCard (pure render)



---

## Data Ownership Rules

| Layer | Responsibility |
|-----|--------------|
Server | Fetch + prefill data |
Client | Read from cache only |
CategoryGrid | Query orchestration |
CategoryCard | Pure UI only |
Supabase | Push realtime invalidations |

---

## Step 1 — Server Prefetch (MANDATORY)

### Where
`@/src/app/(home)/page.tsx` or `(home)/layout.tsx`

### What It Does
- Executes `getCategory` on the server
- Stores result in React Query cache
- Sends **final HTML** to browser

### Result
✔ Categories visible before JS loads
✔ Server & client HTML match

---

## Step 2 — CategoryGridClient (Cache-Only)

### Rules
- `useQuery` **must hit cache**
- `refetchOnMount = false`
- `isLoading` must NEVER be rendered
- `data` is guaranteed to exist

### Query Configuration

- `staleTime: 5–10 minutes`
- `gcTime: 30 minutes`
- `retry: false`
- `suspense: false`

---

## Step 3 — CategoryCard Must Be Pure

### ❌ Forbidden
- `useQuery`
- `useCategory`
- `useCategoryParams`
- Loading / error logic
- Conditional data rendering

### ✅ Allowed
- Props only
- Deterministic JSX
- Stable DOM structure

> **CategoryCard renders exactly the same on server & client**

---

## Step 4 — Remove Loading UI from Hydration Path

### Allowed
- Error UI **only after mount**
- Empty `null` return if cache missing (should never happen)

### Forbidden
- Skeletons during first render
- `isLoading` checks
- Conditional grids

---

## Step 5 — Client-Side Validation (Zod)

### Purpose
- Protect UI from malformed cache
- Avoid crashes from realtime updates

### Strategy
- Validate **once** at query boundary
- Never validate per card

### Example
- Zod schema for public category shape
- `safeParse` inside `select` option

---

## Step 6 — Optimistic Updates (Admin + Mutations)

### When
- Create category
- Update category
- Toggle active state

### Strategy

1. Cancel in-flight category queries
2. Snapshot previous cache
3. Apply optimistic update immediately
4. Rollback on error
5. Revalidate in background

### Result
✔ Zero refetch flicker
✔ Instant UI updates

---

## Step 7 — Supabase Realtime Integration

### Events
- `INSERT`
- `UPDATE`
- `DELETE`

### Handling Strategy

- DO NOT refetch immediately
- DO NOT mutate DOM manually
- ONLY invalidate query cache

### Why?
React Query will:
- Revalidate safely
- Merge with optimistic state
- Avoid hydration issues

---

## Step 8 — Cache Key Discipline

### Required Consistency

All of these MUST match exactly:

- Server prefetch
- Client `useQuery`
- Supabase invalidation
- Optimistic mutation updates

Any mismatch = refetch + flicker

---

## Step 9 — Pagination Stability

### Rules

- Default `page`, `limit`, `sort`
- Never derive params from client-only state
- Server decides first render params

---

## Step 10 — Performance Guarantees

| Metric | Result |
|-----|------|
First Paint | Categories visible |
Hydration | No mismatch |
Layout Shift | None |
JS Blocking | Minimal |
UX | Native-like |

---

## Common Anti-Patterns (DO NOT DO)

❌ Fetch inside `CategoryCard`
❌ Render skeleton during hydration
❌ `useEffect` for syncing
❌ Conditional UI based on browser state
❌ Server/client branching (`typeof window`)

---

## What This Architecture Solves

✔ Hydration errors
✔ Flickering categories
✔ Loading flash
✔ Overfetching
✔ Realtime instability
✔ State mismatch

---

## Final Outcome

- Categories load **instantly**
- UI never flickers
- Hydration is perfectly stable
- Realtime updates feel native
- Optimistic UX everywhere
- No UI or style changes required

---

## Next Improvements (Optional)

- Persist React Query cache (IndexedDB)
- Edge caching for categories
- Partial streaming for large grids
- Predictive prefetch on hover

---

## Final Verdict

This is a **production-grade**, **scalable**, **hydration-safe** architecture aligned with:

- Next.js App Router
- tRPC best practices
- TanStack Query internals
- Realtime systems (Supabase)

