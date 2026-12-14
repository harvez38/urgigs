# UrGigs (Expo)

UrGigs moved from Floot to an Expo Router project that deploys to Expo Hosting.
The app's screens and server code are the same code that ran on Floot, kept in `src/floot/`.

## How it is put together

- `src/floot/` — the app as exported from Floot (pages, components, helpers, endpoints, base.css).
  Two changes only: the API lives at `/api/...` instead of `/_api/...`, and the database URL is read from `DATABASE_URL`.
- `src/app/` — Expo Router routes. Each page route renders a Floot page inside its Floot page layout;
  each `api/...+api.ts` file serves one Floot endpoint.
- `src/shims/react-router-dom.tsx` — the few react-router calls the pages use (Link, NavLink, Navigate,
  useNavigate, useLocation, useSearchParams), built on Expo Router.
- `src/runtime/email.ts` — stands in for Floot's email service, using Resend when `RESEND_API_KEY` is set.
- `public/` — robots.txt, sitemap.xml and the images the pages use.

## Environment variables (Expo dashboard > Project > Environment variables, "production")

| Name | What it is |
| --- | --- |
| `DATABASE_URL` | Postgres connection string (Supabase pooler, transaction mode, port 6543) |
| `JWT_SECRET` | Long random string that signs the login cookie |
| `URGIGS_STRIPE_SECRET_KEY`, `URGIGS_STRIPE_PUBLISHABLE_KEY` | Same Stripe keys UrGigs used on Floot (leave empty for demo mode) |
| `RESEND_API_KEY`, `EMAIL_FROM` | Optional, for password reset emails |

## Run and deploy

```sh
npm install
npx expo start --web          # local development
npx expo export --platform web
eas deploy                    # preview URL on Expo Hosting
eas deploy --prod             # production
```

The `Deploy website` workflow in `.eas/workflows/deploy-web.yml` does the export and deploy on Expo's servers.
