# GoCabxi: folder structure and API guide (pack 4)

Built from `FRONTEND DEVELOPMENT ENGINEERING GUIDELINES`. Read this first.

## 1. Honest status
- Folder structure, code, and logic tests (apiClient + services: 55 checks) are done.
- NOT yet run: `npm install`, `next build`, the live API, or a browser. Run the steps in section 6 and send me any error text.
- The API docs show request shapes only, so response field names are read with tolerant readers (`src/lib/utils/pick.ts`). If a screen shows "-", send me the raw JSON and I will pin the names.
- `/search` shows fares only after a pricing rule exists (Admin > Pricing).

## 2. The one rule
A screen never calls `fetch` or axios. The path of every call:

    Component (UI only)
      -> hook (thin: useQuery / useMutation)                  features/<x>/hooks
        -> queries (queryOptions / mutationOptions, keys)      features/<x>/api/<x>.queries.ts
          -> service (one function per API call)               features/<x>/api/<x>.service.ts
            -> api.get / post / put / patch / delete / upload  lib/api/client.ts (timeout, errors, 401 redirect)
              -> our route  /api/...                           app/api/**  (adds the httpOnly login cookie)
                -> server-client                               lib/api/server-client.ts
                  -> https://api.gocabxi.com/api/v1/...

Server pages (`/search`, `/book`) skip the browser part: page -> `api/<x>.server.ts` -> server-client.

TanStack Query rules:
- **Cache keys** live in one file, `lib/api/query-keys.ts`. Features never import keys from each other.
- **Queries and mutations** are defined once per feature in `api/<x>.queries.ts` with `queryOptions` / `mutationOptions`.
  Hooks wrap them; a server component can reuse the same options to prefetch (`getQueryClient().prefetchQuery(...)`).
- **Shaping data**: a query's `select` turns the raw API answer into what screens use (e.g. bookings -> `LiveBooking`).
- **Refreshing after a change**: a mutation lists the keys it makes stale in `meta: { invalidates: [...] }`.
  One handler in `lib/api/query-client.ts` refreshes them; `mutateAsync` waits until the fresh data has loaded.
- **Errors**: `error` is typed as `ApiError` everywhere. Lists retry only network and 5xx errors; mutations never retry.
- **Logout** removes the customer's cached data (`lib/auth`), so a shared device never shows the previous person's trips.

## 3. Folder tree (src/)

    app/            routes only (thin pages) + app/api route handlers
    components/     shared UI: common/ (Loading, Error, Empty, StatusBadge, PageHeader, KeyValues), layout/, ui/, home/, ...
    features/<x>/   every feature has the same shape:
      api/          <x>.service.ts (browser)  <x>.server.ts (server pages)  <x>.queries.ts   (paths come from config/endpoints.ts)
      hooks/        thin useQuery / useMutation wrappers
      components/  types/  schemas/  utils/   (as needed)
      index.ts      the feature's public exports
    features/
      cities/       list query (long staleTime) + server fetch for /search
      quotes/       server only: api/quotes.server.ts, utils (build request, read options), components/LiveCarCard
      auth/         OTP send/verify mutations, `me` query, resend timer, LoginForm
      bookings/     list/detail queries (select -> LiveBooking), create (Idempotency-Key) and cancel mutations, components
      payments/     start/verify mutations (verify refreshes bookings), utils/razorpay, components/PaymentPanel
      contact/      send mutation used by the contact and support forms
      admin/        resource query + save/action/login mutations, schemas (form specs), server/allowlist, components
    hooks/          use-debounce
    lib/
      api/          client.ts (api.get/post/put/patch/delete/upload), query-keys.ts, query-client.ts, api-error.ts, server-client.ts, relay.ts
      auth/         session (cookies), index (client session helpers)
      utils/        cn, format-currency, format-date, pick
    config/         every constant, one file per topic: endpoints (all API paths), app.config (timeouts), auth (cookies,
                    OTP), validation (patterns), statuses, storage keys, env, site. See src/config/README.md
    types/          api.types.ts, common.types.ts

Each feature has an `index.ts`; import from the feature, e.g. `import { useAdminQuery } from "@/features/admin"`.

## 4. Error handling (guideline error table)
`ApiError` carries `status`. Default safe messages: 0 network, 400, 401 (redirect to login by scope), 403, 404, 409, 422, 429 (retryAfter), 500. Raw server text is never shown for 5xx. Every data screen has LoadingState, ErrorState (with Try again), EmptyState.

## 5. The workflow, applied to one example: "My Trips"
1. Endpoint: `config/endpoints.ts` -> `API_ROUTES.bookings.list` (and `GOCABXI_API.bookings.list` for the /api route)
2. Types: `features/bookings/types/booking.types.ts` (fixed lists such as `TRIP_FILTERS` come from `config/statuses.ts`)
3. Cache key: `lib/api/query-keys.ts` -> `queryKeys.bookings.list(filter)`
4. Service: `features/bookings/api/bookings.service.ts` -> `listBookings` (uses `api.get`)
5. Query: `features/bookings/api/bookings.queries.ts` -> `bookingQueries.list(filter)` (key + fetch + `select`)
6. Hook: `features/bookings/hooks/use-bookings.ts` -> `useBookings(filter)` = `useQuery(bookingQueries.list(filter))`
7. Component: `components/TripList.tsx` uses the hook, shows the three states
8. Page: `app/customer/live-trips/page.tsx` renders `<TripList />`
For a change (POST/PUT/PATCH/DELETE), add a `mutationOptions` entry with `meta.invalidates` instead of step 5.
Copy this pattern for any new API call.

## 6. Step by step: run it
1. Unzip, open the folder in VS Code, delete your old `src`-less project files (keep `public/` and `node_modules` out of the replacement; copy your old `public/` folder into this one).
2. `npm install`
3. `.env.local` must contain `GOCABXI_API_URL=https://api.gocabxi.com` (already included). Optional: `NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_...` (public key id only, never the secret).
4. `npm run dev`, open http://localhost:3000
5. Test in this order: `/api/health` -> home form cities -> `/login` (OTP) -> `/admin/login` -> `/admin/pricing` add a rule -> `/search` from the home form -> `/book` -> `/pay/GCX...` -> `/customer/live-trips`.
6. Errors: copy the red text from the terminal or browser console and send it.

## 7. What changed vs pack 3
- Everything moved under `src/`; `tsconfig` alias `@/*` -> `./src/*`.
- Old `lib/server/*`, `lib/live-client`, `lib/use-api-login`, `lib/admin/client|use-admin-data` removed; replaced by `lib/api/*` and feature hooks.
- Forms use react-hook-form + zod (login, passengers); admin forms use field specs + zod-free validators in `features/admin/schemas`.
- Removed dead `*-1` duplicate files. Demo pages (`/booking`, `/payment`, `/customer/trips`, `/search-demo`) are kept for reference; delete them when you no longer need them.

## 8. Axios (pack 5)
- The browser API client `src/lib/api/client.ts` now runs on **axios** (already in package.json, `axios ^1.20.0`). Nothing else in the project changed how it calls it: components still use hooks, hooks use services, services call `apiClient(...)`.
- One shared axios instance (`http`) holds the common settings. `apiClient` still does the same jobs: timeout, the admin header on changes, 401 redirect by scope (customer, admin or none), query strings, safe error messages (`ApiError`), 429 retry-after, cancel support.
- `src/lib/api/server-client.ts` (server only) still uses `fetch` on purpose: it runs inside Next.js and reads the login cookies there.
- The admin "Log out" button now goes through `adminLogout()` in `features/admin/api/admin.service.ts` instead of a raw `fetch`.
- Still on plain `fetch`: the two contact forms (`ContactForm`, `SupportForm`). They are not part of the GoCabxi API.
