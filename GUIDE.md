# GoCabxi v5: step-by-step (replaces v3 and v4: it contains everything in them plus the booking-page OTP)

> Paths in this changelog are the old ones. The code now lives in `src/features/<area>/`, `src/components/` and `src/shared/`; see FOLDER-STRUCTURE-GUIDE.md section 3.

Copy the files in this folder into your project root, keeping the same folder paths (say "replace" when asked).
Do the steps in order and test after each one.

## Step 1: Add the new CSS class and env setting
1. Open `app/globals.css`. Inside `@layer components { ... }` paste the `.btn-danger` block AND the textarea block from `globals-additions.css`.
2. Add the lines from `.env.local.example` to your `.env.local`. Restart `npm run dev`.

## Step 2: Data layer (copy these 4 files first)
`lib/bookings.ts`, `lib/trips.ts`, `lib/tracking.ts`, `lib/config.ts`
- New status "Expired" for unpaid bookings after pickup time.
- Old GCB- references still track; new ones are GCX + 6 digits.
- `NEXT_PUBLIC_DEMO_PAYMENTS` switch for the demo gateway.

## Step 3: My Trips
`components/customer/{PageHeading,CancelDialog,TripCard,TripsList}.tsx`, `app/customer/trips/page.tsx`
Test: book a cab, close the payment page without paying -> My Trips shows "Payment pending" with a Complete payment button.
Pay -> "Finding your service provider..." and "Driver & vehicle: Not assigned". Cancel -> dialog shows the refund; focus returns to Cancel when you press Esc.

## Step 4: Payment page
`components/payment/PaymentScreen.tsx`
Test: pay, retry after "Simulate failure", and open /payment/<ref> for a booking whose pickup time has passed (expired message).
Live site: set `NEXT_PUBLIC_DEMO_PAYMENTS=false` so customers never see the demo buttons.

## Step 5: Track ride
`components/track/TrackForm.tsx`
Test: GCX123456 (sample), a paid booking, an unpaid one (Pay now), a cancelled one, an expired one.

## Step 6: Dashboard pages
`components/customer/{Overview,Notifications,Invoice,ProfileForm,SupportForm}.tsx`
`app/customer/{profile,notifications,support}/page.tsx`
Test: Overview shows a "waiting for payment" banner; Invoice is blocked until paid; Support form submits.

## Step 7: Login and header
`components/auth/LoginForm.tsx`, `components/layout/{AccountLink,Header,MobileMenu,Footer}.tsx`
Test: header shows Login / My Account; log in with 9876543210 and code 123456; log in with a different number and check the old name is gone.

## Step 8: Trip Details page (NEW in v4)
New files: `app/customer/trips/[reference]/page.tsx`, `components/customer/TripDetails.tsx`,
`components/common/Detail.tsx`, `components/track/{StatusTimeline,DriverCard}.tsx`
Changed to share code: `lib/trips.ts`, `components/track/TrackForm.tsx`, `components/customer/{TripCard,TripsList,Invoice}.tsx`
(copy `lib/trips.ts` and `TrackForm.tsx` again even if you applied v3: they are newer.)
Test: in My Trips click a booking ID or "Details". You should see status chip, trip info, the 7-step progress,
"Driver & vehicle: Not assigned", the payment breakdown, the cancellation window, and Track / Invoice / Cancel buttons.
Open it for an unpaid booking (Complete payment banner), a cancelled one (refund line), and /customer/trips/GCX123456 (sample: no Cancel button).

## Step 9: Booking page: mobile OTP, passengers, special instructions (NEW in v5)
New files: `lib/otp.ts`, `lib/use-otp.ts`, `components/booking/MobileOtp.tsx`
Changed: `lib/{auth,profile,booking,bookings,use-bookings}.ts`, `components/booking/{ContactCard,CheckoutForm}.tsx`,
`components/auth/LoginForm.tsx`, and these customer files (they now show only the logged-in customer's trips):
`components/customer/{TripsList,Overview,Notifications,SupportForm,TripDetails,Invoice}.tsx`
Test on the booking page:
 1. Fill the form and press Proceed without verifying -> "Verify your mobile number with the OTP to continue" under the mobile field.
 2. Type a valid number -> "Send OTP" turns on -> enter 123456 -> "is verified". A wrong code shows "4 tries left"; five wrong tries lock it until you resend.
 3. Press Enter inside the code box: it verifies the code and does NOT submit the booking.
 4. Change the number after verifying -> verification is cleared and you must verify the new number.
 5. Passengers: the list stops at the car's seats (4, 6 or 7). Special instructions: 300 characters, with a counter.
 6. After booking, open My Trips > Details: passengers and instructions are shown.
 7. Log in on the Login page with a second number: you do not see the first customer's trips, name or email.
Verifying at booking also logs the customer in, so My Trips works straight after payment.
Older bookings (saved before v5, no mobile) stay visible to everyone on the device.
When you connect a real SMS provider: send in `send()` in `lib/use-otp.ts`, check the code on the SERVER in `checkOtp()` in `lib/otp.ts`,
and delete the two "Demo mode: use code" lines.

## Step 10: Build check
`npm run lint` then `npm run build`. Fix anything it reports before deploying.

## Later (needs your backend decisions)
Real Razorpay (order + verify on the server), vendor acceptance and driver details, a real SMS provider for OTP, and server-side bookings (today they live in the browser).

---
## v6 additions (2 files, copy over v5)
- `components/search/BenefitsBar.tsx`: removed "Book Now at Zero Cost". Now follows `NEXT_PUBLIC_PAYMENT_MODE` (FULL: "Secure Online Payment"; ADVANCE: "Book with just N% advance") and uses `FREE_CANCELLATION_HOURS` instead of a hard-coded 6.
- `app/search/page.tsx`: added an empty state when no cabs are returned.
- Route pages (`lib/routes.ts`) call `getQuotes` directly, so route-page fares and Select Car fares cannot drift apart.

---
## Run it
1. `npm install`   2. copy `.env.local.example` to `.env.local`   3. `npm run dev`   4. open http://localhost:3000
Car and page images live in `public/` and are NOT in this zip; keep your existing `public` folder.
