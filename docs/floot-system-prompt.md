UrGigs is a mobile-first gig/shift marketplace connecting businesses (employers) with on-demand workers.

Roles:
- Employer (business): posts shifts (title, detailed description, category, hourly rate, start/end time, location, city/state, slots, requirements), manages their posted shifts, approves completed work and releases payment, flags disputes, rates workers after paid shifts, browses verified workers in Worker Discovery, and manages a business profile with a saved payment card.
- Worker: browses and claims open shifts ("Find Gigs"), does GPS check-in / check-out, sees earnings, rates employers after paid shifts, and manages a worker profile (skills, hourly range, availability, experience, bio, rating, gigs completed). Workers must pass a background check to become verified.
- Admin: dashboard of users, verifies workers / approves or rejects background checks, and resolves disputed shifts (approve worker payout or refund employer).

Shift lifecycle: open → claimed → in_progress (checked in) → completed (checked out) → paid, or disputed.
Ratings & reviews: after a shift is paid, each side can leave one 1–5 star review with feedback; profiles show average rating and reviews.
Notifications: in-app notifications for key events (shift claimed, review received, payment released).

Payments (Stripe Connect payouts, card saving) and SMS alerts (Twilio) are SIMULATED for now — no real keys; design so real Stripe/Twilio can be wired in later.

Ported from an existing React/Vite app (github.com/harvez38/urgigs). Dark UI, primary accent, emoji icons (📍 🕐 🚩 ✓), star ratings ★★★★☆.