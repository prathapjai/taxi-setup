# config/

Every fixed value the app depends on lives here, so it can be changed in one place.
Code elsewhere imports these; it never repeats the value.

| File | What it holds |
| --- | --- |
| `endpoints.ts` | All API paths: `API_ROUTES` (browser → our `/api` routes) and `GOCABXI_API` (server → GoCabxi API `/api/v1`) |
| `app.config.ts` | Timeouts, upload size limit, TanStack Query cache times |
| `auth.ts` | Login cookie names, admin header, login pages, safe redirect paths, default country code, OTP rules |
| `validation.ts` | Patterns (email, mobile, references, ids, GSTIN) and input limits, shared by forms and `/api` routes |
| `statuses.ts` | Fixed API values: trip filters, service types, booking and payment statuses, fuel types |
| `storage.ts` | Browser `localStorage` key names and change events |
| `env.ts` | Settings read from `.env.local` (public `NEXT_PUBLIC_*` values only) |
| `site.ts` | Brand name, phone, support email, main routes, header menu |
| `booking.ts`, `addons.ts`, `cars.ts`, `inclusions.ts`, `footer.ts` | Content and demo pricing for the booking pages and footer |

Rules:
- No secrets here. Server-only values (such as `GOCABXI_API_URL`) are read in `lib/api/server-client.ts`.
- Add a new constant to the file that matches its topic. If none fits, create a new file and add it to this table.
- Values used by only one component for its own display (labels, month names) can stay in that component.
