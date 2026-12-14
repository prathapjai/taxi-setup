# Using the GoCabxi API in your Next.js project (beginner guide)

## The idea
Your API (https://api.gocabxi.com) is a separate server that holds cities, fares, bookings and payments.
Your website asks it for data. The Swagger page (https://api.gocabxi.com/api/docs) is only a TEST PANEL for it.

    Browser  ->  your site /api/cities  ->  GoCabxi API /api/v1/cities
    (screens)    (small file you write)     (the real data)

## Part A: Try the API in Swagger (no code)
1. Open https://api.gocabxi.com/api/docs
2. Click `GET /api/v1/health` -> "Try it out" -> "Execute". Status 200 = API is alive.
3. Click `GET /api/v1/cities` -> "Try it out" -> "Execute". Read the "Response body": this is real data.
4. Calls with a padlock need login: first run `POST /api/v1/auth/otp/request` with {"mobile": "+91XXXXXXXXXX"},
   then `POST /api/v1/auth/otp/verify` with the mobile + SMS code. Copy the access token from the response,
   click the green "Authorize" button, paste it, Authorize.

## Part B: Connect your project
1. Unzip this pack INTO your project folder (the one with package.json). Say Yes to merge.
   You get: `.env.local`, `lib/api.ts`, `app/api/health/route.ts`, `app/api/cities/route.ts`.
   (If you already have a `.env.local`, add the one line to it instead of replacing it.)
2. Stop the site (Ctrl+C) and start it again: `npm run dev`. Next.js reads .env.local only at start.
3. Open  http://localhost:3001/api/health   (use your own port)  -> expect {"ok":true,"status":200}
4. Open  http://localhost:3001/api/cities   -> expect the cities as JSON.

## If something fails
- "GOCABXI_API_URL is not set": .env.local is in the wrong folder or you did not restart.
- {"ok":false,...}: the API address is wrong or the API is down; open it in Swagger to check.
- 404 page: the files are in the wrong folders. The path must be exactly app/api/cities/route.ts.
Send the exact text you see and which step you were on.

## What comes next
Real city dropdowns, quotes (fares), OTP login, bookings, payment. Each is one more small file like cities/route.ts.
