# Startup AI Backend

Startup AI Backend is a NestJS and TypeScript API for turning a startup idea into a structured, AI-assisted business plan. It provides authenticated startup management, Google Gemini content generation, PostgreSQL persistence, and real-time generation progress through Socket.IO.

The API is designed for products that help founders validate ideas and create practical startup documents such as business plans, financial projections, marketing plans, launch plans, growth plans, and brand concepts.

## Features

- JWT access-token and refresh-token authentication
- Google sign-in using verified Google ID tokens
- User signup, signin, token refresh, and signout
- Startup creation and management
- AI-powered idea validation
- Competitor and customer persona data
- AI-generated brand identity and name selection
- AI-generated, regeneratable SVG brand logos
- Business plan generation
- Financial, marketing, launch, and growth plans
- Startup completion progress tracking
- PostgreSQL persistence through TypeORM
- Structured JSON responses from Google Gemini
- Background generation jobs with module-level status updates
- Socket.IO events for live generation progress

## Technology Stack

- **Runtime:** Node.js
- **Framework:** NestJS 11
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** TypeORM
- **AI provider:** Google Gemini via `@google/generative-ai`
- **Authentication:** Passport, JWT, Argon2, and bcrypt
- **Real-time updates:** Socket.IO and NestJS WebSockets

## Requirements

- Node.js 20 or newer
- npm
- PostgreSQL 14 or newer
- A Google Gemini API key

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` in the backend project root and replace the placeholders:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=startup_ai
DB_SYNCHRONIZE=true

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite

JWT_SECRET=replace_with_a_strong_access_token_secret
REFRESH_JWT_SECRET=replace_with_a_strong_refresh_token_secret
GOOGLE_CLIENT_ID=your_google_oauth_web_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_web_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback
FRONTEND_URL=http://localhost:3001
GOOGLE_OAUTH_SESSION_SECRET=replace_with_a_long_random_session_secret
GOOGLE_APP_EMAIL=your_google_account@gmail.com
GOOGLE_APP_PASSWORD=replace_with_16_character_google_app_password
```

Use `DB_SYNCHRONIZE=false` in production and manage schema changes with a migration workflow.
Create a Google OAuth **Web application** client and configure its exact authorized redirect URI to match `GOOGLE_REDIRECT_URI`. Keep both the OAuth client ID and client secret on the backend; the frontend starts sign-in by redirecting to `/auth/google` and does not need Google credentials. `FRONTEND_URL` must be the frontend origin. For local defaults, the backend uses port 3000 and the frontend uses port 3001. `GOOGLE_OAUTH_SESSION_SECRET` must be a long random secret; if omitted, the backend falls back to `JWT_SECRET`. For existing databases, migrate `brand.logoLightUrl` and `brand.logoDarkUrl` to `text` before enabling generated logos.
`GOOGLE_APP_PASSWORD` is only for SMTP/email integration and is not used by the current Google sign-in flow. Google sign-in requires `GOOGLE_CLIENT_ID`. Keep real credentials in `.env` and never commit them.

### 3. Start the API

```bash
# Development
npm run start:dev

# Production build and start
npm run build
npm run start:prod
```

The API listens on `http://localhost:3000` by default. Set `PORT` to use another port.

## API Overview

Protected endpoints require a valid JWT access token, usually sent as:

```http
Authorization: Bearer <access-token>
```

`GET /auth/google` starts the Passport Google OAuth flow and `GET /auth/google/callback` verifies the response and returns an app session to the frontend callback page. `POST /startups/:startupId/brand/logo/generate` creates or regenerates a logo for paid plans.

### Authentication

| Method | Endpoint        | Purpose                    |
| ------ | --------------- | -------------------------- |
| `POST` | `/auth/signup`  | Create a user account      |
| `POST` | `/auth/signin`  | Sign in and receive tokens |
| `POST` | `/auth/refresh` | Refresh an access token    |
| `POST` | `/auth/signout` | Sign out                   |

### Startup planning

| Method   | Endpoint                | Purpose                                    |
| -------- | ----------------------- | ------------------------------------------ |
| `POST`   | `/startup`              | Create a startup                           |
| `GET`    | `/startup`              | List the current user's startups           |
| `GET`    | `/startup/:id`          | Get a startup                              |
| `GET`    | `/startup/:id/detail`   | Get startup details and generated sections |
| `PATCH`  | `/startup/:id`          | Update a startup                           |
| `DELETE` | `/startup/:id`          | Delete a startup                           |
| `POST`   | `/startup/:id/generate` | Start full AI plan generation              |

### Generated plan modules

Each module exposes a `POST .../generate` endpoint and a `GET` endpoint for retrieving the generated result:

- `/startups/:startupId/idea-validation`
- `/startups/:startupId/brand`
- `/startups/:startupId/business-plan`
- `/startups/:startupId/financials`
- `/startups/:startupId/marketing`
- `/startups/:startupId/launch-plan`
- `/startups/:startupId/growth-plan`

Additional resources include `/competitor`, `/persona`, `/user`, and `/completion-progress`.

## Full Generation Workflow

Calling `POST /startup/:id/generate` creates a generation job and processes the startup plan in stages. The workflow generates idea validation first, then business plan and brand data, followed by financials, marketing, launch, and growth plans.

The generation gateway uses Socket.IO. A client can subscribe to a startup room by emitting:

```text
subscribe-startup
```

with the startup ID as the message body. The server then emits:

- `module-update` when an individual module completes or fails
- `generation-done` when the complete workflow finishes
- `generation-failed` when the workflow fails

## Available Scripts

```bash
npm run start        # Start the API
npm run start:dev    # Start in watch mode
npm run start:debug  # Start with the Node debugger
npm run build        # Compile TypeScript
npm run start:prod   # Run the compiled application
npm run lint         # Lint and autofix TypeScript files
npm run test         # Run unit tests
npm run test:e2e     # Run end-to-end tests
npm run test:cov     # Generate test coverage
```

## Project Structure

```text
src/
  modules/
    ai/                 Google Gemini integration
    auth/               JWT authentication and Passport strategies
    startup/            Startup CRUD and generation entry point
    validation/         Idea validation
    business-plan/      Business plan generation
    brand/              Brand generation
    financial/          Financial plan generation
    marketing-plan/     Marketing plan generation
    launch-plan/        Launch plan generation
    growth-plan/        Growth plan generation
    generation-job/     Background generation job tracking
    generate-all/       Full workflow orchestration and WebSocket events
```

## Security and Production Notes

- Store secrets in environment variables and never commit `.env` files.
- Use strong, unique values for `JWT_SECRET` and `REFRESH_JWT_SECRET`.
- Set `DB_SYNCHRONIZE=false` in production.
- Restrict the WebSocket CORS origin before deploying publicly.
- Add rate limiting and request logging at the edge or API gateway for production workloads.
# Stripe billing setup

Paid subscriptions use Stripe Checkout and the Stripe Billing Portal. Set these backend environment variables before calling the billing endpoints:

```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PLUS_PRICE_ID=price_...
STRIPE_PRO_PRICE_ID=price_...
FRONTEND_URL=http://localhost:5173
```

Create recurring monthly (or annual) prices in Stripe and use the corresponding Price IDs. Register `POST /billing/webhook` as a Stripe webhook endpoint and subscribe it to `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, and `customer.subscription.deleted`. The webhook must reach this route without a proxy changing the request body.

Authenticated API flow:

- `GET /billing/plans` returns the plan rules: Free (1 project), Plus (5), and Pro (20), plus website/logo eligibility flags for future modules.
- `POST /billing/checkout` with `{ "plan": "PLUS" }` or `{ "plan": "PRO" }` returns a Stripe Checkout URL for a new subscription, or updates an existing subscription with proration.
- `POST /billing/portal` returns a Stripe Billing Portal URL for payment method and cancellation management.
- `GET /user` reports the current plan, project limit, and feature eligibility. The API does not accept plan changes through profile updates; Stripe webhooks set paid access.

The backend applies project limits when creating a startup. Configure the Stripe Customer Portal in the Stripe Dashboard to enable the self-service actions you want customers to take.
