# NOI - Animal Adoption Platform

## Description

NOI is a web application designed to facilitate animal adoption and connect animal shelters with potential adopters.

The platform aims to promote responsible adoption, increase the visibility of animals in need and help adopters find a suitable companion.

This project is part of the final project of the Front-End Development specialization at IT Academy - Barcelona Activa.

## Project Status

Currently in development.

The initial frontend architecture, backend foundation, database persistence, public technical deployment and authentication infrastructure have been implemented.

The frontend has been upgraded to Angular 22 and TypeScript 6, adopting modern Angular practices and OnPush change detection.

Firebase Authentication has been integrated into the frontend and backend and validated with a real ID token in production.

Business functionalities, role-based authorization and the application of NOI's visual identity to the main screens remain in development.

## Live Technical Demo

- Frontend (Vercel): https://noi-roan.vercel.app
- Backend (Render): https://noi-backend.onrender.com
- API health: https://noi-backend.onrender.com/health
- Database readiness: https://noi-backend.onrender.com/health/ready

The current interface is a temporary technical validation page, not the final product.

## Technologies

### Frontend

- Angular 22.3.3
- Angular CLI 22.3.2
- TypeScript 6.0.3
- SCSS
- Angular Router
- Angular Signals
- RxJS 7.8.2
- Firebase SDK 13.5.1
- Vitest 4.1.12

### Backend

- Node.js 24 LTS
- NestJS 12
- TypeScript 6
- Prisma ORM 7
- PostgreSQL (Supabase)
- Firebase Admin SDK 14.7.0
- Vitest
- Supertest
- Oxlint
- Prettier

### Hosting and External Services

- Vercel (Hobby): Angular frontend.
- Render (Free): NestJS backend.
- Supabase: managed PostgreSQL database.
- Firebase Authentication (Spark): user authentication.

### Planned Integrations

- Cloudinary.
- Artificial intelligence for adoption recommendations.
- Interactive map and activity calendar.
- Data visualization for dashboards and statistics.

## Prerequisites

- Node.js 24 LTS.
- npm.
- Git.
- PostgreSQL database.
- Firebase project with email and password authentication enabled.

Angular CLI 22 is installed as a local frontend dependency.

## Installation

Clone the repository:

```bash
git clone https://github.com/Evelynmerlo93/noi.git
cd noi
```

### Frontend

```bash
cd frontend
npm install
```

Configure the Firebase web application in `src/environments/firebase.config.ts`.

The Angular environment files define the API URL for development and production.

### Backend

From the project root:

```bash
cd backend
npm install
```

Create a `.env` file using `backend/.env.example` as a reference.

Configure the following environment variables:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection |
| `FRONTEND_URL` | Allowed frontend origin |
| `FIREBASE_PROJECT_ID` | Firebase project identifier |
| `FIREBASE_CLIENT_EMAIL` | Firebase service account email |
| `FIREBASE_PRIVATE_KEY` | Firebase Admin private key |

For local development, set `FRONTEND_URL` to `http://localhost:4200`.

Never commit private credentials, service account JSON files or the backend `.env` file.

Prisma Client is generated automatically after installation and before building the backend.

Apply the database migrations to your development database:

```bash
npx prisma migrate deploy --config prisma7.config.ts
```

For additional configuration, see the [Backend documentation](backend/README.md).

## Running the Application

### Frontend

From the frontend directory:

```bash
npx ng serve
```

Available at http://localhost:4200.

### Backend

From the backend directory, in a separate terminal:

```bash
npm run start:dev
```

Available at http://localhost:3000.

## Architecture

NOI follows a client-server architecture with a clear separation of responsibilities.

### Frontend

The frontend follows a feature-based architecture to ensure scalability, maintainability and separation of responsibilities.

- **Core:** Global services, providers, guards, interceptors and models.
- **Features:** Business functionalities organized by domain.
- **Layouts:** Common page structures for different user roles.
- **Shared:** Reusable components, directives, pipes and utility functions.

The routing structure includes standalone components, lazy loading, nested routes, dynamic routes and a not-found page.

#### Modern Angular Practices

The frontend was upgraded from Angular 21 to Angular 22 using the official Angular CLI migration tools.

Currently implemented:

- Standalone components.
- OnPush change detection.
- Lazy-loaded routes.
- Feature-based architecture.
- Automated component and routing tests with Vitest.
- Signals for connectivity and authentication state.
- Dependency injection using `inject()`.
- Modern template control flow using `@switch`.
- HttpClient and RxJS interoperability using `takeUntilDestroyed`.
- Functional HTTP interceptor.
- Firebase SDK integration through dependency injection.

Planned practices for business feature development:

- Signals and computed signals for business and derived state.
- Modern template control flow using `@if` and `@for`.
- Signal-based inputs and modern outputs.
- Functional route guards.
- Signal Forms for the adopter registration flow.
- Deferred loading where appropriate.
- Accessible and reusable UI components.

Technical decisions will be evaluated according to the requirements of each feature.

### Backend

The backend follows a modular architecture using NestJS.

- **Modules:** Organize application functionalities.
- **Controllers:** Handle HTTP requests.
- **Services:** Manage business logic.
- **Guards:** Protect endpoints and validate authentication.
- **Firebase Admin SDK:** Verifies Firebase ID tokens.
- **Prisma:** Provides type-safe database access.
- **PostgreSQL:** Stores application data and enforces database integrity.
- **Supabase:** Provides managed PostgreSQL hosting.

PrismaService manages the connection between NestJS and PostgreSQL.

### Architecture Overview

```mermaid
flowchart TD
    A[Angular Frontend] <-->|Authentication| F[Firebase Auth]
    A -->|HTTP / JSON / ID Token| B[NestJS REST API]
    B --> G[Firebase Auth Guard]
    G --> S[Firebase Admin SDK]
    S -->|Verify ID Token| F
    B --> P[Prisma ORM]
    P --> D[(PostgreSQL - Supabase)]
```

The technical connectivity and authentication infrastructure have been implemented and validated locally and through the public deployment.

Business feature integration and role-based authorization remain pending.

## Authentication

Firebase Authentication is responsible for managing user credentials and identity.

PostgreSQL is responsible for storing application profiles and business data.

The planned relationship between both systems is established through the unique `firebaseUid` field in the User entity.

### Frontend Authentication

- Firebase SDK initialization through dependency injection.
- Authentication service using Angular Signals.
- Reactive authentication initialization and user state.
- Functional HTTP interceptor that attaches Firebase ID tokens to requests directed to the NOI API.
- External requests are excluded from token attachment.
- Existing Authorization headers are preserved.

### Backend Authentication

- Firebase Admin SDK integration.
- FirebaseService for token verification.
- FirebaseAuthGuard for protected endpoints.
- Protected `GET /auth/me` endpoint.
- Rejection of missing, malformed, invalid and expired authentication tokens.

### Authentication Endpoint

| Endpoint | Authentication | Purpose |
| --- | --- | --- |
| `GET /auth/me` | Required | Returns the authenticated Firebase user's identity |

The endpoint returns:

- `uid`
- `email`
- `emailVerified`

Expected responses:

- HTTP 200: Valid Firebase ID token.
- HTTP 401: Missing, malformed, invalid or expired token.

### Authentication Scope

The current implementation establishes the authentication foundation.

The following functionalities remain pending:

- Adopter registration form.
- Login interface.
- Logout integration with the final interface.
- Creation and persistence of application user profiles.
- Email verification workflow.
- Password recovery.
- Role-based authorization.
- Resource ownership validation.

Authentication verifies who the user is. Authorization determines which actions the user is allowed to perform.

### Authentication Validation - December 23, 2026

- Firebase Authentication configured with email and password.
- Local authentication validated using a real Firebase ID token.
- Firebase Admin credentials configured in Render.
- Authentication changes merged into `develop` through Pull Request #7.
- Frontend and backend deployments validated.
- Production login tested through Firebase Authentication.
- Protected production endpoint successfully returned authenticated user information.
- Unauthenticated requests correctly returned HTTP 401.
- Temporary Firebase test user removed after validation.
- Private credentials excluded from the repository.

This validation confirms the authentication infrastructure, not a complete registration or login flow through the user interface.

## Deployment

Both hosting services currently deploy from the `develop` branch.

### Backend - Render

- Root directory: `backend`.
- Node.js runtime: 24.24.0.
- Build: `npm ci && npm run build`.
- Start: `npm run start:prod`.
- Runtime configuration: database, frontend origin, Firebase Admin credentials and platform-provided `PORT`.
- CORS allows the configured frontend origin.
- Private credentials are stored in secure backend environment variables.

### Frontend - Vercel

- Root directory: `frontend`.
- Framework: Angular.
- Build output: `dist/frontend/browser`.
- `frontend/vercel.json` configures the output directory and SPA routing.
- The production Angular environment points to the public Render API.
- The development Angular environment points to the local API.
- Firebase Authentication is initialized in the frontend.

### API Endpoints

| Endpoint | Purpose | Expected result |
| --- | --- | --- |
| `GET /health` | Application liveness | HTTP 200 |
| `GET /health/ready` | Database readiness | HTTP 200 or HTTP 503 |
| `GET /auth/me` | Authenticated user identity | HTTP 200 or HTTP 401 |

The readiness endpoint executes a lightweight database query through Prisma.

The temporary Angular home page displays connectivity and authentication state.

### Early Deployment Validation - December 17, 2026

- Render deployment succeeded.
- Vercel deployment succeeded after correcting the build output directory.
- Public API and health endpoints responded successfully.
- Frontend-to-backend and database connectivity validated.
- Public connectivity validated through Safari on an iPhone using 5G.
- Direct navigation to `/adoptar` validated.
- Local connectivity failure and recovery tested.
- Pull Request #6 merged into `develop`.
- Hosting branches switched to `develop`.

### Known Limitations

- Render's free instance may sleep during inactivity, delaying the first request by 50 seconds or more.
- Brave returned `ERR_BLOCKED_BY_CLIENT` during initial connectivity testing. Other browsers succeeded; the specific browser blocking rule was not identified.
- This is a technical deployment, not a production-ready adoption platform.
- Business functionalities and complete user-facing authentication flows remain pending.

## Database

The database schema contains six main entities:

- User
- Shelter
- Cat
- Favorite
- AdoptionRequest
- Activity

Database migrations, relationships, indexes and integrity constraints are managed through Prisma and PostgreSQL.

Row Level Security is enabled on all six application tables.

Implemented integrity constraints include:

- Unique Firebase UID and user email.
- Unique shelter NIF.
- Unique relationship between a user account and a shelter.
- Prevention of duplicate favorites for the same user and cat.
- Prevention of duplicate active adoption requests for the same user and cat.
- Prevention of multiple accepted adoption requests for the same cat.

Role-based authorization remains pending. Database security does not replace backend authorization.

For more information, see the [Backend documentation](backend/README.md).

## Planned Features

- User registration, login and profile management.
- Animal catalog with search, filters and adoption priority.
- Animal detail pages.
- Favorites.
- Adoption requests.
- Shelter management.
- Shelter verification and administration.
- NOI Match: AI-assisted adoption recommendations.
- Interactive map.
- Informational activity calendar.
- Dashboard and statistics.

## Testing

### Frontend

From the frontend directory:

```bash
npm run test -- --watch=false
```

For coverage:

```bash
npx ng test --watch=false --coverage
```

### Backend

From the backend directory:

```bash
npm run test
npm run test:e2e
npm run test:integration
npm run test:cov
npm run lint
```

Integration tests require a configured development or test database.

Persistence tests use transactions and rollback to avoid leaving temporary records in the database.

### Latest Test Results - Authentication Milestone

Recorded during the authentication infrastructure validation in December 2026.

| Test Type | Passed | Total |
| --- | ---: | ---: |
| Frontend | 61 | 61 |
| Backend unit | 31 | 31 |
| Backend E2E | 9 | 9 |
| PostgreSQL integration | 11 | 11 |
| **Total** | **112** | **112** |

Backend E2E tests use mocked infrastructure services where appropriate.

The real Firebase authentication and production endpoint were also validated manually.

### Build and Code Quality

| Validation | Result |
| --- | --- |
| Frontend production build | Successful |
| Backend production build | Successful |
| Backend lint | 0 errors and 0 warnings |
| Production authentication | Validated |
| Database connectivity | Validated |

### Backend Unit Test Coverage

| Metric | Coverage |
| --- | ---: |
| Statements | 84.37% |
| Branches | 85.71% |
| Functions | 100% |
| Lines | 84.37% |

Generated Prisma Client files, test files and the application entry point are excluded from coverage.

Coverage and test results will be updated as business functionalities are implemented.

Frontend coverage measurement remains pending.

### Previous Testing Milestones

| Milestone | Test results |
| --- | --- |
| Angular 22 upgrade | 39 frontend tests |
| Initial backend persistence | 17 backend tests |
| Early deployment | 72 tests across frontend and backend |
| Authentication infrastructure | 112 tests across frontend and backend |

These are separate milestone results, not cumulative test counts.

### Testing Strategy

As business functionalities are developed, the testing strategy will include:

- Unit tests for business logic.
- Component and routing tests.
- Database integration tests.
- Frontend-to-backend integration tests.
- Gherkin acceptance scenarios linked to business rules.
- End-to-end tests.
- Accessibility testing.
- Test coverage measurement.

## Build

Frontend:

```bash
npm run build
```

Backend:

```bash
npm run build
```

Run each command from its corresponding directory.

## Project Structure

The project follows a monorepo structure, keeping the frontend and backend in the same repository while maintaining a clear separation of responsibilities.

```text
noi/
|-- frontend/
|   |-- src/
|   |   |-- app/
|   |   |   |-- core/
|   |   |   |   |-- guards/
|   |   |   |   |-- interceptors/
|   |   |   |   |-- models/
|   |   |   |   |-- providers/
|   |   |   |   `-- services/
|   |   |   |-- features/
|   |   |   |   |-- admin/
|   |   |   |   |-- adoption-requests/
|   |   |   |   |-- auth/
|   |   |   |   |-- cats/
|   |   |   |   |-- favorites/
|   |   |   |   |-- home/
|   |   |   |   |-- match/
|   |   |   |   |-- not-found/
|   |   |   |   |-- profile/
|   |   |   |   `-- shelter/
|   |   |   |-- layouts/
|   |   |   |   |-- admin-layout/
|   |   |   |   |-- public-layout/
|   |   |   |   `-- shelter-layout/
|   |   |   `-- shared/
|   |   |       |-- components/
|   |   |       |-- directives/
|   |   |       |-- pipes/
|   |   |       `-- utils/
|   |   `-- environments/
|   |       |-- environment.ts
|   |       |-- environment.development.ts
|   |       `-- firebase.config.ts
|   |-- vercel.json
|   |-- angular.json
|   |-- package.json
|   `-- README.md
|-- backend/
|   |-- prisma/
|   |   |-- migrations/
|   |   `-- schema.prisma
|   |-- src/
|   |   |-- auth/
|   |   |-- firebase/
|   |   |   `-- guards/
|   |   |-- prisma/
|   |   |-- health/
|   |   |-- app.controller.ts
|   |   |-- app.controller.spec.ts
|   |   |-- app.module.ts
|   |   |-- app.service.ts
|   |   `-- main.ts
|   |-- test/
|   |-- .env.example
|   |-- prisma7.config.ts
|   |-- vitest.config.ts
|   |-- vitest.config.e2e.ts
|   |-- vitest.config.integration.ts
|   |-- package.json
|   `-- README.md
|-- .gitignore
`-- README.md
```

## Definition of Done

A business feature is considered complete when the applicable criteria are satisfied:

- Acceptance criteria are fulfilled.
- Business rules are implemented and verified.
- Gherkin scenarios are linked to relevant business rules.
- Appropriate automated tests are implemented.
- Errors, validations and permissions are handled.
- Responsive design and accessibility are verified.
- Modern Angular APIs are used where appropriate.
- Reactive state management and component responsibilities are justified.
- Technical and functional documentation is updated.
- Code review, tests and build validation are successful.
- Changes are integrated into develop through a Pull Request.
- Technical decisions and implementation can be explained and justified.

## Development Progress

### Completed

- [x] Initial Angular application setup.
- [x] GitHub repository and branching strategy.
- [x] Feature-based frontend structure.
- [x] Initial routing and page layouts.
- [x] NestJS application setup.
- [x] PostgreSQL database provisioning.
- [x] Prisma configuration.
- [x] Database models and initial migration.
- [x] Automated Prisma Client generation.
- [x] PrismaService implementation.
- [x] Database integrity constraints.
- [x] Row Level Security activation.
- [x] Initial backend automated tests.
- [x] Initial backend unit test coverage.
- [x] Angular 22 and TypeScript 6 upgrade.
- [x] OnPush change detection adoption.
- [x] Frontend regression testing after framework upgrade.
- [x] Frontend dependency security audit (Angular upgrade baseline).
- [x] API health and database readiness endpoints.
- [x] Local frontend-to-backend connectivity.
- [x] Initial public backend and frontend deployment.
- [x] Public connectivity and SPA navigation validation.
- [x] Hosting branches configured to deploy from develop.
- [x] Firebase Authentication configuration.
- [x] Firebase SDK integration in Angular.
- [x] Authentication service with Signals.
- [x] Functional authentication interceptor.
- [x] Firebase Admin SDK integration in NestJS.
- [x] Firebase authentication guard.
- [x] Protected authentication endpoint.
- [x] Local and production authentication validation.
- [x] Authentication automated tests.

### Pending

- [ ] Adopter registration using Signal Forms.
- [ ] Login and logout user interface.
- [ ] User profile persistence.
- [ ] Email verification and password recovery.
- [ ] Role-based authorization.
- [ ] End-to-end integration of business functionalities.
- [ ] Business functionalities.
- [ ] Apply a distinctive NOI visual identity to the main screens.
- [ ] Responsive user interface and accessibility.
- [ ] Align the sitemap, entity-relationship diagram, stories and pending product decisions.
- [ ] Address mentor feedback on the entity-relationship diagram.
- [ ] Gherkin scenarios and extended testing.
- [ ] Frontend test coverage measurement.
- [ ] Review remaining development dependency vulnerabilities.
- [ ] Final documentation and technical presentation.
- [ ] Final production release.

### Next Development Priorities

Following the mentor reviews, the next priorities are:

1. Develop the adopter registration flow using Signal Forms.
2. Connect Firebase Authentication with application profiles in PostgreSQL.
3. Implement authentication and role-based authorization features.
4. Apply NOI's visual identity consistently to the main screens.
5. Deliver complete business flows integrating frontend, backend, permissions and persistence.
6. Review the entity-relationship diagram and align it with the implemented data model and business rules.

Further technical preparation should be limited to what is needed to deliver these functionalities.

## Git Workflow

The project follows a simplified Git Flow strategy:

- `main`: Stable version of the application.
- `develop`: Integration branch for development.
- `feature/*`: Independent branches for new functionalities.
- `chore/*`: Technical maintenance and dependency updates.
- `fix/*`: Bug fixes.
- `docs/*`: Documentation updates.

Changes are integrated into `develop` through Pull Requests.

### Latest Technical Milestones

- [Pull Request #5 - Angular 22 upgrade](https://github.com/Evelynmerlo93/noi/pull/5)
- [Pull Request #6 - Early deployment](https://github.com/Evelynmerlo93/noi/pull/6)
- [Pull Request #7 - Authentication infrastructure](https://github.com/Evelynmerlo93/noi/pull/7)

## Documentation

- [Frontend documentation](frontend/README.md)
- [Backend documentation](backend/README.md)
- [Project management - Trello](https://trello.com/b/7F0y86k3/proyecto-final)
- [Angular documentation](https://angular.dev/)
- [NestJS documentation](https://docs.nestjs.com/)
- [Prisma documentation](https://www.prisma.io/docs)
- [Firebase Authentication documentation](https://firebase.google.com/docs/auth)

## Author

Evelyn Merlo

IT Academy - Barcelona Activa