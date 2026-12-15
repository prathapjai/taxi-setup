# GoCabxi: folder structure and API guide (pack 4)

Built from `FRONTEND DEVELOPMENT ENGINEERING GUIDELINES`. Read this first.

## 1. Honest status
- Folder structure, code, and logic tests (apiClient + services: 55 checks) are done.
- NOT yet run: `npm install`, `next build`, the live API, or a browser. Run the steps in section 6 and send me any error text.
- The API docs show request shapes only, so response field names are read with tolerant readers (`src/shared/utils/pick.ts`). If a screen shows "-", send me the raw JSON and I will pin the names.
- `/search` shows fares only after a pricing rule exists (Admin > Pricing).

## 2. The one rule
A screen never calls `fetch` itself. The backend is the GoCabxi API (Swagger: https://api.gocabxi.com/api/docs).
The browser calls it **directly**; this repo is moving away from its own `/api` routes.

    Component (UI only)
      -> hook (thin: useQuery / useMutation)                  features/<x>/hooks
        -> queries (queryOptions / mutationOptions, keys)      features/<x>/api/<x>.queries.ts
          -> service (one function per API call)               features/<x>/api/<x>.service.ts
            -> gocabxi.get / post / put / patch / delete / upload    shared/api/gocabxi-client.ts
                 adds "Authorization: Bearer <token>", renews it once on a 401, else opens the login page
              -> https://api.gocabxi.com/api/v1/...            (paths in shared/endpoints -> GOCABXI_API)

**Done so far: auth.** Customer OTP login (request, verify), `me`, logout and token refresh, and the admin password
login, all call the API directly. The tokens are kept in the browser (`shared/auth/token-store.ts`, localStorage key
`gocabxi:tokens`), one pair for the customer and one for the admin. Pages that need a login wrap their content in
`<RequireAuth>` (`features/auth/components/RequireAuth.tsx`).
The booking form's trip types (`features/service-types`) also come straight from the API, and so do
the customer's bookings and payments.

**Not moved yet** (still call this repo's `/api` routes with `api.*` from `shared/api/client.ts`, which rely on the old
httpOnly cookies, so they do not work after a direct login until they move): cities, quotes,
contact and the admin panel's data. Move each one by switching its service from `api` to `gocabxi` and its paths from
`API_ROUTES` to `GOCABXI_API`, then delete its `/api` route.

TanStack Query rules:
- **Cache keys** live in one file, `shared/api/query-keys.ts`. Features never import keys from each other.
- **Queries and mutations** are defined once per feature in `api/<x>.queries.ts` with `queryOptions` / `mutationOptions`.
  Hooks wrap them; a server component can reuse the same options to prefetch (`getQueryClient().prefetchQuery(...)`).
- **Shaping data**: a query's `select` turns the raw API answer into what screens use (e.g. bookings -> `LiveBooking`).
- **Refreshing after a change**: a mutation lists the keys it makes stale in `meta: { invalidates: [...] }`.
  One handler in `shared/api/query-client.ts` refreshes them; `mutateAsync` waits until the fresh data has loaded.
- **Errors**: `error` is typed as `ApiError` everywhere. Lists retry only network and 5xx errors; mutations never retry.
- **Logout** removes the customer's cached data (`shared/auth`), so a shared device never shows the previous person's trips.

## 3. Folder tree (src/)

    app/            routes only: thin pages that render a feature's components + app/api route handlers
    features/<x>/   everything for one business area. Same shape everywhere, folders only when needed:
      api/          <x>.service.ts (browser)  <x>.server.ts (server pages)  <x>.queries.ts   (paths come from shared/endpoints)
      hooks/        ALL of the feature's logic: state, validation, submit, API calls, redirects, derived values
      components/   the feature's UI: render what a hook returns, plus purely visual state (open/closed, focus, scroll)
      utils/        the feature's logic and data helpers (no React)
      types/  schemas/  data/  server/
      index.ts      public exports (API-backed features)
    features/
      auth/         OTP send/verify mutations, `me` query, resend timer, LoginForm, RequireAuth
      admin/        resource query + save/action/login mutations, schemas (form specs), server/allowlist, components
      service-types/ trip types for the booking tabs (GET /service-types, direct API)
      cities/       list query (long staleTime) + server fetch for /search
      quotes/       server only: api/quotes.server.ts, utils (build request, read options), components/LiveCarCard
      bookings/     API bookings: list/detail queries, create (Idempotency-Key) and cancel mutations, components
      payments/     start/verify mutations, utils/razorpay, components (PaymentPanel; demo PaymentScreen, DemoGateway)
      contact/      send mutation, utils/contact (validation), components (ContactForm, ContactInfo)
      checkout/     the /booking page: components (CheckoutForm, ContactCard, MobileOtp...), utils (booking, otp), hooks/use-otp
      search/       the /search page: components (CarCard, SearchHeader, BenefitsBar), utils (search, inclusions)
      trips/        trips saved in this browser (demo): utils (bookings, trips), hooks/use-stored-bookings
      customer/     the /customer account area: components (Overview, TripsList, TripDetails, Invoice, ProfileForm...)
      tracking/     /track-ride: components (TrackForm, StatusTimeline, DriverCard), utils/tracking
      routes/       city-to-city route pages: components (RouteHero, FareSection...), utils/routes
      blog/         components (PostListing, PostBody...), utils/blog (reads content/posts)
      marketing/    static sections: components/{home,about,legal,sitemap}
    components/     UI shared by every feature, no business logic
      form/         react-hook-form inputs: TextInput, PasswordInput, TextArea, DatePicker, Select, Checkbox (see form/README.md)
      icons/        Icon (one size scale, aria-hidden by default), IconTile, createIcon + custom icons (see icons/README.md)
      common/       Button, Chip, Panel, FormError, Loading/Error/EmptyState, StatusBadge, PageHeader, KeyValues...
                    (see components/common/README.md)
      ui/           shadcn primitives
      layout/       Header, Footer, MobileMenu, NavLinks
      providers/    TripProvider (one-way / round-trip choice shared by header, home form and route pages)
    shared/         non-UI code every feature uses
      api/          gocabxi-client.ts (direct API: gocabxi.get/post/put/patch/delete/upload), client.ts (old /api routes: api.*),
                    api-error.ts, query-client.ts, query-keys.ts
        server/     server-client.ts, relay.ts (server only; for the old /api routes until they are removed)
      endpoints/    gocabxi.ts (GOCABXI_API: direct API paths), app-routes.ts (API_ROUTES: old /api routes), index.ts
      auth/         token-store (API tokens), login-cookie ("signed in" marker for src/proxy.ts), end-session, tokens, session (cookies), index (demo session), profile
      utils/        helpers, one file per topic: format-currency (rupees, formatINR), format-date (dates, times,
                    toLocalISO), format-text (initials, humanize, labelFromKey), local-store (localStorage + events),
                    pick (isObj, str, num, reading API objects), search-params (firstParam), focus-first-invalid, cn. Check here before writing a helper.
      hooks/        use-debounce
      types/        api.types.ts, common.types.ts
    config/         every constant, one file per topic: app.config (timeouts), auth (cookies,
                    OTP), validation (patterns), statuses, storage keys, env, site. See src/config/README.md
    content/        blog posts

Dependency rule: `app` -> `features` -> `components` / `shared` / `config`. `components/` and `shared/` never import from
`features/`. A feature may use another feature's files (e.g. checkout uses trips), but never the other way round in a cycle.
Logic rule: a component calls one hook and renders. Example: `CheckoutForm` -> `useCheckout(query, quote)` returns
`contact`, `errors`, `totals`, `changeContact`, `submit` ...; the form only wires them to inputs and scrolls to the first error.
Name the hook after what the screen does (`useLoginForm`, `useTrackBooking`, `useMyTrips`, `useAdminResource`), keep pure
calculations in `utils/` (no React), and give `submit()` a return value (false = a field needs fixing) instead of
touching the DOM from the hook.
Forms rule: every form uses react-hook-form, and every check is a zod schema in `features/<x>/schemas/`
(`contact.schema`, `profile.schema`, `track.schema`, `search-form.schema`, `contact-details.schema`, admin `entitySchema(spec)`).
When the rules depend on screen state (the selected tab, which optional boxes are open, the car's seats), export a schema
builder and call it in the hook: `zodResolver(searchFormSchema(tab, cities))`. A schema may also transform (trim, number,
date-time with offset), so its output is what gets sent. Inputs: always the shared ones in `components/form` (TextInput, PasswordInput, TextArea, DatePicker, Select,
Checkbox; they take `control` + `name` and show the schema's error). `shared/utils/focus-first-invalid` is the onInvalid handler.
Icons rule: draw every icon with `<Icon icon={Phone} size="xl" />` or `<IconTile icon={Phone} />` from `components/icons`,
not `<Phone size={20} aria-hidden="true" />`. Give `label` only when no text says what the icon means. A glyph lucide lacks
goes in `components/icons/custom-icons.tsx` via `createIcon`.
Login rule: `src/proxy.ts` redirects signed-out visitors on the server for /customer, /payment, /pay, /book (with a quote)
and /admin. A new private area needs its path in that file's `matcher`, plus `RequireAuth` or `useRequireSession` on the page.
The cookie is only a marker; the API's token check is the real protection.
API-backed features have an `index.ts`; import from it, e.g. `import { useAdminQuery } from "@/features/admin"`.

## 4. Error handling (guideline error table)
`ApiError` carries `status`. Default safe messages: 0 network, 400, 401 (redirect to login by scope), 403, 404, 409, 422, 429 (retryAfter), 500. Raw server text is never shown for 5xx. Every data screen has LoadingState, ErrorState (with Try again), EmptyState.

## 5. The workflow, applied to one example: "My Trips"
1. Endpoint: `shared/endpoints` (`import { API_ROUTES } from "@/shared/endpoints"`) -> `API_ROUTES.bookings.list` (and `GOCABXI_API.bookings.list` for the /api route)
2. Types: `features/bookings/types/booking.types.ts` (fixed lists such as `TRIP_FILTERS` come from `config/statuses.ts`)
3. Cache key: `shared/api/query-keys.ts` -> `queryKeys.bookings.list(filter)`
4. Service: `features/bookings/api/bookings.service.ts` -> `listBookings` (uses `gocabxi.get`)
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
- Old `lib/server/*`, `lib/live-client`, `lib/use-api-login`, `lib/admin/client|use-admin-data` removed; replaced by `shared/api/*` and feature hooks.
- Forms use react-hook-form + zod (login, passengers); admin forms use field specs + zod-free validators in `features/admin/schemas`.
- Removed dead `*-1` duplicate files. Demo pages (`/booking`, `/payment`, `/customer/trips`, `/search-demo`) are kept for reference; delete them when you no longer need them.

## 8. HTTP: native fetch + TanStack Query
- No HTTP library: both clients (`shared/api/gocabxi-client.ts` for the GoCabxi API, `shared/api/client.ts` for the old `/api` routes) use the browser's native `fetch` through one shared `send()` in `shared/api/client.ts`.
- `send()` handles: JSON or FormData bodies, query strings, a time limit (15 s, uploads 120 s), cancelling (TanStack Query passes `signal`), `cache: "no-store"`, and turning every failure into an `ApiError` (status 0 = network or timeout, `retryAfter` from a 429).
- TanStack Query does the rest: caching, loading and error states, retries (network and 5xx only), and refreshing after changes.
- `fetch` cannot report upload progress, so `api.upload` / `gocabxi.upload` send the file without a progress callback.
