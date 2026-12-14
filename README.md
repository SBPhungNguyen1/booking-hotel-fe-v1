# Booking Hotel Frontend

The frontend application (`booking-hotel-fe-v1`) for a hotel booking system, built with Next.js 16 and React 19. It provides a public hotel storefront for guests and customers, plus role-specific portals for partners and administrators, and communicates with a separate backend API over HTTP.

**Target users:** guests browsing and booking hotels, customers managing bookings and reviews, partners managing hotels, rooms, inventory and bookings, and administrators operating and moderating the platform.

### Demo Accounts

Try the application: [Booking Hotel – Live Website](https://booking-hotel-omega-drab.vercel.app/)

| Role     | Email                     | Password          |
| -------- | ------------------------- | ----------------- |
| Admin    | admin@bookinghotel.com    | _Not public_      |
| Partner  | partner@bookinghotel.com  | `Partner@123456`  |
| Customer | customer@bookinghotel.com | `Customer@123456` |

## Features

### Public storefront

- Home page with hotel search entry point and featured hotel listings
- Hotel discovery and search with filters, sorting, pagination, check-in/check-out dates, and guest selection
- Hotel detail pages with photo gallery, amenities, location, star rating, and a booking summary card
- Room listings and room detail pages per hotel
- Room availability and price checks for selected dates and room types
- Public hotel reviews

### Authentication and account

- Email/password registration and login
- Google sign-in via the backend (`/auth/callback` return page)
- Guest-only guards on the login and register pages, with safe internal return-URL handling after sign-in
- Profile management (including avatar) and password change under `/account`

### Customer portal (`/customer`, `CUSTOMER` role)

- Booking flow: price quote, guest details form, and booking creation with a cancellation-policy snapshot
- "My bookings" list and booking detail, including booking items and nightly breakdowns
- Booking cancellation
- Booking payments, including the payment success/cancel return pages under `/bookings/payment`
- My reviews: create, edit, and delete a review for a completed stay
- Partner registration application (`/customer/partner-register`)

### Partner portal (`/partner`, `PARTNER` role)

- Partner dashboard with overview statistics, charts, recent activity, and filters
- Hotel management: list, create, detail, and edit, plus amenity assignment and hotel image management
- Room management: list, detail, create/edit, and room image management
- Room inventory management per room (table view with create/update dialogs)
- Booking management: list, detail (with booking items), and cancellation
- Booking payments overview and cash-payment confirmation
- Review monitoring for the partner's hotels

### Admin portal (`/admin`, `ADMIN` role)

- Admin dashboard with overview statistics, charts, recent activity, and filters
- User management (list, create, detail, update) and role management
- Partner management (list, create, detail, update)
- Hotel moderation: hotel list/detail with approve/reject actions
- Reference data management: hotel categories, amenities, and cancellation policies (including policy rules and activation)
- Booking management: list, detail, and booking-status updates
- Refund management: list, detail, and confirm/retry/refresh actions
- Review moderation: list, detail, and delete
- Booking payment oversight and cash-payment confirmation

## Screenshots

Screenshots are not committed yet. Place image files in a `screenshots/` directory at the repository root using the paths below; they will render automatically once the files are added.

### Public storefront

![Landing page](screenshots/landing.png)

![Home page](screenshots/customer-home.png)

![Hotel detail page](screenshots/hotel-detail.png)

![Room detail page](screenshots/room-detail.png)

### Authentication

![Login page](screenshots/login.png)

![Register page](screenshots/register.png)

### Customer portal

![My bookings](screenshots/customer-my-bookings.png)

![Booking detail and payment](screenshots/customer-booking-detail.png)

### Partner portal

![Partner hotel management](screenshots/partner-hotel-management.png)

![Partner room and inventory management](screenshots/partner-room-image-inventory.png)

![Partner booking management](screenshots/partner-booking-management.png)

### Admin portal

![Admin dashboard](screenshots/admin-dashboard.png)

![Admin user management](screenshots/admin-user-management.png)

![Admin hotel management](screenshots/admin-hotel-management.png)

![Admin booking management](screenshots/admin-booking-management.png)

![Admin booking management](screenshots/admin-cancellation-policies.png)

## Tech Stack

| Category             | Technologies                                                                                             |
| -------------------- | -------------------------------------------------------------------------------------------------------- |
| Framework            | Next.js 16.5.0 (App Router, Turbopack)                                                                   |
| Language             | TypeScript ^5 (strict mode)                                                                              |
| UI runtime           | React 19.3.1, React DOM 19.3.1                                                                           |
| UI components        | shadcn/ui (Base Nova style) on Base UI (`@base-ui/react` ^1.9.0), Lucide icons (`lucide-react` ^1.88.0)  |
| Styling              | Tailwind CSS 4.3.3 (CSS-first config in `app/globals.css`), `tw-animate-css`, `class-variance-authority` |
| State management     | Zustand ^5.1.0 (auth session store, persisted language store)                                            |
| Data fetching        | TanStack React Query ^5.108.6                                                                            |
| Tables               | TanStack Table ^9.3.1 (shared `DataTable` components)                                                    |
| Forms and validation | React Hook Form ^7.93.0, Zod ^4.6.7, `@hookform/resolvers` ^7.0.12                                       |
| HTTP client          | Axios ^1.22.0 (shared instance with interceptors)                                                        |
| Internationalization | next-intl ^4.16.3 (English and Vietnamese)                                                               |
| Theming              | next-themes ^0.4.6 (light/dark/system)                                                                   |
| Dates                | date-fns ^4.4.0, dayjs ^1.11.23, react-day-picker ^10.0.2                                                |
| Utilities            | js-cookie ^3.0.8 (auth token cookies)                                                                    |
| Code quality         | ESLint ^10 with `eslint-config-next` 16.5.0, TypeScript checks, Husky ^9.1.7                             |
| Bot protection       | Cloudflare Turnstile                                                                                     |

## Getting Started

### Prerequisites

- Node.js 22 (the version used in CI; there is no `.nvmrc`/`engines` field in this repo)
- pnpm 10.30.2 (declared via `packageManager` in `package.json`; enable it with Corepack if needed: `corepack enable`)
- A running instance of the backend API (the frontend expects its base URL in `NEXT_PUBLIC_API_URL`)

### Installation

```bash
git clone https://github.com/SBPhungNguyen1/booking-hotel-fe-v1.git
cd booking-hotel-fe-v1
pnpm install
```

Installing dependencies also runs the `prepare` script, which sets up the Husky Git hooks.

### Environment Variables

Copy the example file and fill in the backend URL:

```bash
cp .env.example .env.local
```

| Variable                          | Description                                                                                                                                                                                                                                    | Required |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `NEXT_PUBLIC_API_URL`             | Base URL of the backend API (see `.env.example`). Used by the Axios client, the client-side token refresh, and server-side session verification.                                                                                               | Yes      |
| `AUTH_SESSION_SECRET`             | Server-only secret used to sign the HttpOnly session cookie in the proxy. Optional: a random per-instance fallback is generated when unset, so set this in production if multiple instances must share cookies. Not present in `.env.example`. | No       |
| `AUTH_JWT_SECRET` or `JWT_SECRET` | Optional server-only shared HS256 secret. When set, the proxy can verify access tokens locally; when unset, it verifies tokens against the backend instead. Not present in `.env.example`.                                                     | No       |

`NODE_ENV` is set by Next.js itself and is not configured manually.

### Run the Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser (the Next.js default development port).

## Available Scripts

| Command           | Description                                                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`        | Start the development server                                                                                                    |
| `pnpm build`      | Create a production build                                                                                                       |
| `pnpm start`      | Start the production server                                                                                                     |
| `pnpm lint`       | Run ESLint over the project                                                                                                     |
| `pnpm typegen`    | Generate Next.js route types (`next typegen`)                                                                                   |
| `pnpm type-check` | Type-check with `tsc --noEmit`                                                                                                  |
| `pnpm check:ci`   | Run the CI-equivalent local check: frozen-lockfile install, lint, typegen, type-check, production build, and `git diff --check` |

## Project Structure

```text
app/                  Next.js App Router: route groups and thin page/layout wrappers
  (public)/           Storefront: home, /hotels, /hotels/[slug], /account
  (auth)/             /login, /register, /auth/callback
  (customer)/         /customer bookings, reviews, partner-register
  (partner)/          /partner dashboard, hotels, rooms, inventories, bookings, reviews
  (admin)/            /admin dashboard, users, partners, hotels, bookings, refunds, reviews, reference data
  bookings/payment/   Payment success/cancel return pages (CUSTOMER)
  api/session/        Route handler that establishes/clears the HttpOnly session cookie
  404/                Custom 404 page
features/             Feature modules (33), each with api/, components/, hooks/, types/, utils/
components/           Shared UI: ui/ (shadcn primitives), layout/, table/, providers/, reviews/, alerts/
api/                  Shared Axios client, token refresh, auth/session services, React Query client
lib/auth/             Role model, route access rules, token/session verification (server)
hooks/                Shared hooks (use-mobile, use-debounced-value)
stores/               Zustand stores (persisted language store)
types/                Shared response/query/table types
utils/                Small shared utilities (error toast helper)
i18n/                 next-intl request configuration (locale from the `locale` cookie)
messages/             Translation files: en.json, vi.json
scripts/              Commit-message and branch-name validators
public/               Static assets
proxy.ts              Next.js proxy that guards role-protected areas (see Authentication)
```

The `@/*` import alias maps to the project root (see `tsconfig.json`).

## Architecture and Development Conventions

The codebase follows a feature-based organization:

- Each domain area lives in `features/<feature-name>/` with colocated `api/` (backend calls), `components/` (UI), `hooks/` (TanStack Query wrappers), `types/` (TypeScript types and Zod schemas), and `utils/` (formatting, validation helpers, options).
- Route files under `app/` are thin wrappers that render the corresponding feature component (often inside a role-specific layout with header/sidebar).
- Shared, cross-feature code goes in `components/`, `hooks/`, `lib/`, `api/`, `stores/`, `types/`, or `utils/` — business logic stays inside its feature.
- Forms use React Hook Form with Zod schemas via `zodResolver`; schemas and their inferred form-value types are defined in the feature's `types/` files. Query/mutation errors are surfaced with a shared error-toast helper.
- Server data is fetched through React Query hooks in each feature (`useQuery`/`useMutation` around the feature's API functions). The shared query client uses a 30s `staleTime`, disables refetch on window focus, retries queries once (never on 401/403), and does not retry mutations.
- API responses follow a `{ code, message, data }` envelope (`DataResponse<T>` in `types/`); failures are normalized to an `ApiError` (message + status code) by the Axios layer.
- Naming: PascalCase for React components, kebab-case for hooks/utilities (`use-*.ts`, `format-*.ts`), `*.type.ts` for type modules, and Next.js special filenames (`page.tsx`, `layout.tsx`) for routes.

## Authentication and Authorization

- Roles are `ADMIN`, `PARTNER`, and `CUSTOMER` (`lib/auth/roles.ts`). Backend role objects and JWT `roles` claims are normalized into this canonical list; the effective (primary) role priority is `ADMIN > PARTNER > CUSTOMER`.
- Sign-in is email/password (`POST /api/auth/login`) or Google OAuth (redirect to the backend's `/api/auth/google`, returning to `/auth/callback`). Access and refresh tokens are stored in browser cookies (`accessToken`, `refreshToken`, `SameSite=Lax`) via js-cookie; a non-sensitive user snapshot is kept in `localStorage` only to render the navigation shell. Roles are always re-derived from the access token.
- The root `proxy.ts` guards `/admin`, `/partner`, `/customer`, `/account`, and `/bookings/payment`. Cookie presence alone is never sufficient: the proxy verifies the access token locally when a shared JWT secret is configured, or asks the backend (`GET /api/profiles/me`) otherwise, and authorizes based on the roles in the verified token. A signed, HttpOnly `booking_session` cookie (5-minute TTL, bound to the exact access token) caches the verification so the backend is not called on every navigation; the matching `/api/session` route handler establishes and clears it.
- If the access token is expired but a refresh token exists, the proxy refreshes it (`POST /api/auth/refresh`) and re-verifies before granting access, so direct URL visits do not bounce through `/login`.
- Unauthenticated visits redirect to `/login` with a sanitized internal `returnUrl`; authenticated users hitting an area their roles do not allow are redirected to `/404`. Post-login landing pages are role-based (admin/partner dashboards; customers land on their bookings).
- Client-side, the Axios interceptor refreshes the access token once on a 401 (single-flight shared refresh, retrying the original request), ends the session and redirects to `/login` only when the refresh is rejected with 401/403, and redirects unexpected 403 responses to `/404`. Logout clears the local session and query cache immediately, then calls the backend logout on a best-effort basis.

## Backend Integration

- All backend calls go through the shared Axios instance in `api/axios-client.ts`, based at `NEXT_PUBLIC_API_URL` with a 30s timeout.
- Feature API modules (`features/<feature>/api/*.api.ts`) wrap the client with typed methods returning the unwrapped response body. Public storefront reads (hotel/room lists and details) opt out of the `Authorization` header with `skipAuth`.
- Requests carry `Accept-Language` from the language store; authenticated requests carry `Authorization: Bearer <accessToken>`. Login, register, refresh, and Google endpoints never send the access token and never trigger the automatic refresh flow.
- Response interceptors perform the single-flight token refresh described above, redirect on session expiry/forbidden access, and convert errors into `ApiError` instances with the backend's message.
- No backend repository or backend technology is documented in this repository; only the configurable API base URL is referenced.

## Internationalization and Theming

- Supported languages: English (`en`) and Vietnamese (`vi`), with translation files in `messages/en.json` and `messages/vi.json` loaded by next-intl (`i18n/request.ts`).
- The active locale is stored in a `locale` cookie (default `en`) and mirrored in a persisted Zustand store; language switchers in the public and portal headers update both. The same value drives the `Accept-Language` header sent to the backend. Routes are not locale-prefixed.
- Theming uses `next-themes` with the `class` strategy, defaulting to the system preference (`defaultTheme="system"`, `enableSystem`), with a light/dark toggle in the headers. Theme tokens are defined in `app/globals.css` using Tailwind CSS 4 CSS-first configuration.

## Development Guidelines

- Add new domain code inside the matching feature directory under `features/`; keep `app/` routes as thin wrappers.
- Reuse shared components (`components/ui`, `components/table`, `components/layout`) and shared hooks/utilities before creating feature-local duplicates.
- Keep API calls in the feature's `api/` module and React Query wiring in its `hooks/`; define request/response types and Zod schemas in its `types/` module.
- Validate forms with the established React Hook Form + Zod pattern, and surface API errors through the shared error handling instead of ad-hoc parsing.
- Keep TypeScript types consistent and ensure `pnpm lint`, `pnpm type-check`, and `pnpm build` pass before opening a pull request (or run `pnpm check:ci`).
- Never commit `.env` files, credentials, tokens, or other secrets.

## Code Quality and CI/CD

- ESLint (flat config in `eslint.config.mjs`) extends `eslint-config-next` core-web-vitals and TypeScript presets.
- GitHub Actions workflow `WeCamp FE - CI` (`.github/workflows/ci.yml`) runs on pushes and pull requests targeting `main` or `develop`: it sets up Node.js 22 and pnpm 10.30.2, installs with `--frozen-lockfile`, then runs `pnpm lint`, `pnpm typegen`, `pnpm type-check`, and `pnpm build`.
- A second workflow (`.github/workflows/commit-lint.yml`) validates branch names and every commit message in pull requests targeting `main` (see below).
- Husky hooks run the same commit-message validator on commit and the branch-name validator on push (`.husky/commit-msg`, `.husky/pre-push`); hooks are installed by the `prepare` script during `pnpm install`.
- There is currently no automated test suite in this repository (no test files or test script).

## Git Workflow and Commit Convention

Commits follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), enforced by `scripts/validate-commit-msg.mjs`:

```text
<type>[optional scope][!]: <description>
```

Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`. If a `BREAKING CHANGE:` footer is present it must be uppercase and followed by `: ` and a description; the `!` marker may also be used.

Note: earlier drafts of the validator required a Jira issue key, but that check is currently commented out in `scripts/validate-commit-msg.mjs` and is **not** enforced — the examples in its error output are illustrative only.

Branch names are validated by `scripts/validate-branch-name.mjs`: `main` and `develop` are always allowed; any other branch must start with one of the types above followed by `/` (e.g. `feat/add-hotel-search`). The Jira-key portion of branch names is likewise currently commented out and not enforced.

Examples:

```text
feat(auth): add login functionality
fix(sidebar): resolve navigation issue
feat(api)!: update API response format
```

## Deployment

No platform-specific deployment configuration (for example `vercel.json` or a `Dockerfile`) is present in this repository. Production deployment is a standard Next.js production run against a configured backend:

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

Set `NEXT_PUBLIC_API_URL` (and the optional server-only auth secrets described above) in the hosting environment before building/starting.

## Related Repositories

| Repository                                                                     | Description             |
| ------------------------------------------------------------------------------ | ----------------------- |
| [BookingHotel Frontend](https://github.com/SBPhungNguyen1/booking-hotel-fe-v1) | Next.js web application |
| [BookingHotel Backend](https://github.com/SBPhungNguyen1/booking-hotel-be-v1)  | NestJS REST API         |

## License

This project is currently marked as `UNLICENSED` in `package.json` and does not include a license file.

## Made with Passion

_Built with curiosity, shaped by code, and made to connect_
