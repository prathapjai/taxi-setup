# config/

Every fixed value the app depends on lives here, so it can be changed in one place.
API paths are the exception: they live with the API code in `src/shared/endpoints/`.
Code elsewhere imports these; it never repeats the value.

| File | What it holds |
| --- | --- |
| `app.config.ts` | Timeouts, upload size limit, TanStack Query cache times |
| `auth.ts` | Login cookie names, "signed in" marker cookies, admin header, login pages, safe redirect paths, default country code, OTP rules |
| `validation.ts` | Patterns (email, mobile, references, ids, GSTIN) and input limits, shared by forms and `/api` routes |
| `statuses.ts` | Fixed API values: trip filters, service types, booking and payment statuses, fuel types |
| `storage.ts` | Browser `localStorage` key names (including the login tokens) and change events |
| `env.ts` | Settings read from `.env.local` (public `NEXT_PUBLIC_*` values only), including the GoCabxi API base URL (`NEXT_PUBLIC_GOCABXI_API_URL`, default https://api.gocabxi.com) |
| `site.ts` | Brand name, phone, support email, main routes, header menu |
| `booking.ts`, `addons.ts`, `cars.ts`, `inclusions.ts`, `footer.ts` | Content and demo pricing for the booking pages and footer |

Rules:
- No secrets here. Everything in `NEXT_PUBLIC_*` is visible in the browser.
- Add a new constant to the file that matches its topic. If none fits, create a new file and add it to this table.
- Values used by only one component for its own display (labels, month names) can stay in that component.
