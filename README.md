# NOI - Animal Adoption Platform

## Description

NOI is a web application designed to facilitate animal adoption and connect animal shelters with potential adopters.

The platform aims to promote responsible adoption, increase the visibility of animals in need and help adopters find a suitable companion.

This project is part of the final project of the Front-End Development specialization at IT Academy - Barcelona Activa.

## Project Status

Currently in development. An initial technical deployment is publicly available. Business features and the final visual identity are not yet implemented.

The initial frontend architecture, backend foundation and database persistence have been implemented.

The frontend has been upgraded to Angular 22 and TypeScript 6, adopting modern Angular practices and OnPush change detection.

## Live Technical Demo

- Frontend (Vercel): https://noi-roan.vercel.app
- Backend (Render): https://noi-backend.onrender.com
- Database readiness: https://noi-backend.onrender.com/health/ready

The current interface is a temporary technical connectivity test, not the final product.

## Technologies

### Frontend

- Angular 22.3.3
- Angular CLI 22.3.2
- TypeScript 6.0.3
- SCSS
- Angular Router
- RxJS 7.8.2
- Vitest 4.1.12

### Backend

- Node.js 24 LTS
- NestJS 12
- TypeScript 6
- Prisma ORM 7
- PostgreSQL (Supabase)
- Vitest
- Supertest
- Oxlint
- Prettier

### Hosting

- Vercel (Hobby): Angular frontend.
- Render (Free): NestJS backend.
- Supabase: managed PostgreSQL database.

### Planned Integrations

- Firebase Authentication
- Cloudinary
- Artificial intelligence for adoption recommendations
- Interactive map and activity calendar

## Prerequisites

- Node.js 24 LTS
- npm
- Git
- PostgreSQL database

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

### Backend

From the project root:

```bash
cd backend
npm install
```

Create a `.env` file using `backend/.env.example` as a reference and configure `DATABASE_URL` and `FRONTEND_URL` (`http://localhost:4200` for local development).

Never commit environment variables or database credentials.

Prisma Client is generated automatically after installation and before building the backend.

Apply the database migrations to your development database:

```bash
npx prisma migrate deploy --config prisma7.config.ts
```

For additional database configuration, see the [Backend documentation](backend/README.md).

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

- **Core:** Global services, guards, interceptors and models.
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
- Signals for connectivity state.
- Dependency injection using `inject()`.
- Modern template control flow using `@switch`.
- HttpClient and RxJS interoperability using `takeUntilDestroyed`.

Planned practices for business feature development:

- Signals and computed signals for business and derived state.
- Modern template control flow using `@if` and `@for` where appropriate.
- Signal-based inputs and modern outputs.
- Functional guards and interceptors.
- Modern form APIs where appropriate.
- Deferred loading where appropriate.
- Accessible and reusable UI components.

Technical decisions will be evaluated according to the requirements of each feature.

### Backend

The backend follows a modular architecture using NestJS.

- **Modules:** Organize application functionalities.
- **Controllers:** Handle HTTP requests.
- **Services:** Manage business logic.
- **Prisma:** Provides type-safe database access.
- **PostgreSQL:** Stores application data and enforces database integrity.
- **Supabase:** Provides managed PostgreSQL hosting.

PrismaService manages the connection between NestJS and PostgreSQL.

### Implemented Communication Flow

```text
Angular
   |
   | HTTP / JSON
   v
NestJS REST API
   |
   v
Prisma ORM
   |
   v
PostgreSQL (hosted on Supabase)
```

The technical connectivity flow is implemented and validated locally and through the public deployment. Authentication and business feature integration remain pending.

## Early Deployment

### Backend — Render

- Root directory: `backend`.
- Node.js runtime: 24.24.0.
- Build: `npm ci && npm run build`.
- Start: `npm run start:prod`.
- Runtime configuration: `DATABASE_URL`, `FRONTEND_URL` and the platform-provided `PORT`.
- CORS allows the configured frontend origin.
- Database credentials are stored in backend environment variables, never in the frontend or Git repository.

### Frontend — Vercel

- Root directory: `frontend`.
- Framework: Angular.
- Build output: `dist/frontend/browser`.
- `frontend/vercel.json` configures the output directory and SPA routing.
- The production Angular environment points to the public Render API.
- The development Angular environment points to the local API.

### Health Endpoints

| Endpoint | Purpose | Expected result |
| --- | --- | --- |
| `GET /health` | Application liveness | HTTP 200, status ok |
| `GET /health/ready` | Database readiness | HTTP 200 when available; HTTP 503 when unavailable |

The readiness endpoint executes a lightweight database query through Prisma. The temporary Angular home page displays idle, loading, success and error states and allows manual retry.

### Deployment Validation — December 17, 2026

- Render deployment succeeded.
- Vercel deployment succeeded after correcting the build output directory.
- Public API and health endpoints responded successfully.
- The Angular frontend successfully connected to the API and database from Safari on an iPhone using 5G.
- Direct navigation to `/adoptar` was validated, including the SPA routing check.
- Local connectivity failure and recovery were manually tested.

### Known Limitations

- Render's free instance may sleep during inactivity, delaying the first request by 50 seconds or more.
- Brave returned `ERR_BLOCKED_BY_CLIENT` during connectivity testing. Safari succeeded; the specific browser blocking rule has not been identified.
- The initial deployment uses the temporary `feature/early-deployment` branch. Both hosting services must be switched to `develop` after the pull request is merged and before the temporary branch is deleted.
- This is a technical deployment, not a production-ready adoption platform.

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

Authentication and role-based authorization remain pending. Database security does not replace backend authorization.

For more information, see the [Backend documentation](backend/README.md).

## Planned Features

- User registration, authentication and profile management.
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

### Backend

From the backend directory:

```bash
npm run test
npm run test:e2e
npm run test:integration
npm run test:cov
```

Integration tests require a configured development or test database.

Persistence tests use transactions and rollback to avoid leaving temporary records in the database.

### Frontend Test Results

Baseline recorded on December 16, 2026, after the Angular 22 upgrade.

| Metric | Result |
| --- | ---: |
| Test files passed | 21/21 |
| Tests passed | 39/39 |
| Routing tests passed | 18/18 |
| Production build | Successful |
| npm audit | 0 vulnerabilities |

All existing frontend tests passed after the framework upgrade and the adoption of OnPush change detection.

Routing tests are included in the total frontend test count.

### Backend Test Results

Baseline recorded on December 16, 2026.

| Test Type | Passed | Total |
| --- | ---: | ---: |
| Unit | 5 | 5 |
| End-to-end | 1 | 1 |
| Integration | 11 | 11 |
| Total | 17 | 17 |

### Backend Unit Test Coverage

| Metric | Coverage |
| --- | ---: |
| Statements | 80% |
| Branches | 75% |
| Functions | 100% |
| Lines | 80% |

These results represent the initial backend foundation.

Generated Prisma Client files, test files and the application entry point are excluded from coverage.

Coverage and test results will be updated as business functionalities are implemented.

### Early Deployment Test Evidence

The deployment work adds HTTP service tests, connectivity state handling, health endpoint tests and database readiness checks. Backend test runs recorded 9 unit, 4 end-to-end and 11 integration tests passing. Backend unit coverage was 80% statements, 66.66% branches, 100% functions and 80% lines.

The frontend HTTP service test run recorded 42 passing tests across 22 files before the subsequent home-page validation work. These are intermediate results, not a final deployment regression count.

Manual public deployment checks are documented in the Early Deployment section. They do not replace automated business-flow end-to-end tests.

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
|   |-- vercel.json
|   |-- angular.json
|   |-- package.json
|   `-- README.md
|-- backend/
|   |-- prisma/
|   |   |-- migrations/
|   |   `-- schema.prisma
|   |-- src/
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

### Pending

- [ ] Merge early deployment changes and switch hosting branches to `develop`.
- [ ] Apply and evaluate modern Angular APIs during business feature development.
- [ ] Authentication and authorization.
- [ ] End-to-end integration of business functionalities.
- [ ] Business functionalities.
- [ ] Apply a distinctive NOI visual identity to the main screens.
- [ ] Responsive user interface and accessibility.
- [ ] Align the sitemap, entity-relationship diagram, stories and pending product decisions.
- [ ] Gherkin scenarios and extended testing.
- [ ] Frontend test coverage measurement.
- [ ] Final documentation and technical presentation.
- [ ] Final production release.

### Next Development Priorities

Following the mentor review on December 17, 2026, the next priorities are a recognizable visual identity and a complete business flow integrating frontend, backend, permissions and persistence. Further technical preparation should be limited to what is needed to deliver those features.

## Git Workflow

The project follows a simplified Git Flow strategy:

- `main`: Stable version of the application.
- `develop`: Integration branch for development.
- `feature/*`: Independent branches for new functionalities.
- `chore/*`: Technical maintenance and dependency updates.
- `fix/*`: Bug fixes.

Changes are integrated into `develop` through Pull Requests.

## Documentation

- [Frontend documentation](frontend/README.md)
- [Backend documentation](backend/README.md)
- [Angular documentation](https://angular.dev/)
- [NestJS documentation](https://docs.nestjs.com/)
- [Prisma documentation](https://www.prisma.io/docs)

## Author

Evelyn Merlo

IT Academy - Barcelona Activa
