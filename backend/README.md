# NOI - Backend

REST API for NOI, an animal adoption platform developed as a final project at IT Academy - Barcelona Activa.

## Project Status

In development - backend foundation, database persistence and early public deployment validated.

## Technologies

- Node.js 24 LTS
- NestJS 12
- TypeScript 6
- Prisma ORM 7
- PostgreSQL (Supabase)
- Vitest
- Supertest
- Oxlint
- Prettier

## Prerequisites

- Node.js 24 LTS
- npm
- PostgreSQL database

## Installation

From the backend directory:

```bash
npm install
```

Prisma Client is generated automatically after installation and before building the application.

## Environment Variables

Create a `.env` file using `.env.example` as a reference.

Configure the following variables:

```env
DATABASE_URL=""
FRONTEND_URL="http://localhost:4200"
```

Use a valid PostgreSQL connection string.

Never commit real environment variables or database credentials. Keep secrets in the local `.env` file or the hosting provider’s environment settings. Render supplies `PORT`; the local fallback is 3000.

## Development Server

```bash
npm run start:dev
```

The API runs at http://localhost:3000.

## Public Deployment

- API: https://noi-backend.onrender.com
- Frontend: https://noi-roan.vercel.app
- Database: PostgreSQL hosted by Supabase.

Render uses the `backend` directory. The application can be built with `npm ci` followed by `npm run build`, and started with `npm run start:prod`. Configure `DATABASE_URL` securely and set `FRONTEND_URL` to `https://noi-roan.vercel.app` (without a trailing slash). CORS permits the configured frontend origin; it is not an authentication mechanism.

The free Render service may sleep when idle, so the first request can take longer. The initial deployment was validated on December 17, 2026, including a successful frontend connectivity check in Safari over mobile data. Brave reported `ERR_BLOCKED_BY_CLIENT`; the exact blocking rule remains unconfirmed.

The deployment currently represents a technical baseline, not a finished product. The deployment branch must be aligned with `develop` before deleting the temporary feature branch.

## Health Checks

| Endpoint | Purpose | Expected response |
| --- | --- | --- |
| `GET /` | Initial API endpoint | 200, Hello World |
| `GET /health` | Liveness | 200, status ok |
| `GET /health/ready` | Database readiness | 200, status ok and database up; 503 if the query fails |

Readiness executes `SELECT 1` through Prisma. Database failures return a sanitized response without exposing credentials. Prisma also connects during application startup, so an unavailable database can prevent startup. Shutdown hooks support connection cleanup.

## Architecture

The backend follows a modular architecture using NestJS.

- Modules organize application functionalities.
- Controllers handle HTTP requests.
- Services manage business logic.
- PrismaService manages database access through Prisma Client.
- PostgreSQL stores application data and enforces database constraints.
- Supabase provides managed PostgreSQL hosting.

PrismaService uses the PostgreSQL driver adapter and implements NestJS lifecycle hooks to manage database connections.

## Database Models

The database contains six main entities:

| Entity | Responsibility |
| --- | --- |
| User | User information and roles |
| Shelter | Animal shelter information and verification |
| Cat | Cats available for adoption and their adoption status |
| Favorite | Cats saved by adopters |
| AdoptionRequest | Adoption applications and their status |
| Activity | Solidarity activities organized by shelters |

The database schema is defined in `prisma/schema.prisma`.

## Database Configuration

Validate the Prisma schema:

```bash
npx prisma validate --config prisma7.config.ts
```

Generate Prisma Client:

```bash
npm run prisma:generate
```

Apply existing database migrations:

```bash
npx prisma migrate deploy --config prisma7.config.ts
```

Check migration status:

```bash
npx prisma migrate status --config prisma7.config.ts
```

Open Prisma Studio:

```bash
npx prisma studio --config prisma7.config.ts
```

## Database Integrity

The database includes primary keys, foreign keys, unique constraints, indexes and custom SQL constraints.

The following rules are enforced at database level:

- A user cannot save the same cat as a favorite twice.
- An adopter cannot have multiple active requests for the same cat.
- A cat cannot have multiple accepted adoption requests.
- An activity cannot end before its starting date.
- Geographic coordinates must be within valid ranges.
- Latitude and longitude must be provided together or both omitted.

Custom SQL constraints and partial unique indexes are included in the initial migration.

Future migrations must be reviewed to preserve these constraints.

## Database Security

Row Level Security (RLS) is enabled on all six application tables.

Database access is managed through the NestJS backend.

Authentication, role-based authorization and resource ownership validation will be implemented in subsequent development stages.

RLS does not replace backend authorization.

## Testing

The backend uses Vitest and Supertest to validate different aspects of the application.

### Unit Tests

```bash
npm run test
```

Unit tests validate individual components and services without requiring a live database connection.

### End-to-End Tests

```bash
npm run test:e2e
```

The four end-to-end tests validate the initial HTTP endpoint, liveness, successful readiness and readiness failure (HTTP 503), using a mocked Prisma provider. They do not validate live CORS or database connectivity; these were checked separately.

### Integration Tests

```bash
npm run test:integration
```

Integration tests require a valid PostgreSQL connection and an up-to-date database schema.

Use a development or dedicated test database, never a production database.

The tests validate:

- PostgreSQL connectivity.
- Access to all six database models.
- User creation and retrieval.
- Relationships between cats and shelters.
- Database uniqueness constraints.
- Adoption request restrictions.
- Activity date validation.
- Geographic coordinate validation.

Persistence tests use transactions and rollback to prevent temporary test records from remaining in the database.

### Test Results

Updated on December 17, 2026.

| Test Type | Passed | Total |
| --- | ---: | ---: |
| Unit | 9 | 9 |
| End-to-end | 4 | 4 |
| Integration | 11 | 11 |
| Total | 24 | 24 |

### Code Coverage

Generate the unit test coverage report:

```bash
npm run test:cov
```

Coverage is measured using the V8 coverage provider.

| Metric | Coverage |
| --- | ---: |
| Statements | 80% |
| Branches | 66.66% |
| Functions | 100% |
| Lines | 80% |

The coverage configuration excludes:

- Automatically generated Prisma Client files.
- Test files.
- The application entry point (`main.ts`).

Reports are available in text, HTML and JSON formats.

The HTML report is generated at `coverage/index.html`.

These results represent the backend foundation and health checks, not the complete application. Coverage will be reviewed as new business functionalities are implemented.

## Build

```bash
npm run build
```

## Code Quality

Run the linter:

```bash
npm run lint
```

## Project Structure

```text
backend/
|-- prisma/
|   |-- migrations/
|   `-- schema.prisma
|-- src/
|   |-- health/
|   |   |-- health.controller.ts
|   |   |-- health.controller.spec.ts
|   |   `-- health.module.ts
|   |-- generated/
|   |   `-- prisma/
|   |-- prisma/
|   |   |-- prisma.module.ts
|   |   |-- prisma.service.ts
|   |   `-- prisma.service.spec.ts
|   |-- app.controller.ts
|   |-- app.controller.spec.ts
|   |-- app.module.ts
|   |-- app.service.ts
|   `-- main.ts
|-- test/
|   |-- app.e2e-spec.ts
|   |-- prisma.integration-spec.ts
|   `-- persistence.integration-spec.ts
|-- .env.example
|-- prisma7.config.ts
|-- vitest.config.ts
|-- vitest.config.e2e.ts
|-- vitest.config.integration.ts
|-- package.json
`-- README.md
```

Generated Prisma Client files are excluded from version control and recreated automatically.

## Current Implementation

- NestJS application initialized.
- PostgreSQL database provisioned on Supabase.
- Six database models defined.
- Initial database migration applied.
- Prisma Client generation automated.
- PrismaService connected to PostgreSQL.
- Database integrity constraints implemented.
- Row Level Security enabled.
- Unit, end-to-end and integration tests passing.
- Unit test coverage measured.
- Health and readiness endpoints implemented and tested.
- CORS configured through environment variables.
- Public deployment and frontend connectivity validated.

## Next Steps

- Align deployment branches with develop after merging the deployment PR.
- Authentication with Firebase Authentication.
- Role-based authorization.
- Business modules and REST endpoints.
- Deliver complete business flows integrating frontend, backend, authentication and persistence.
- Coordinate UI implementation with NOI’s visual identity.
- Review the entity-relationship diagram with the mentor and align the sitemap, map/calendar, statistics, NOI Match and shelter access decisions.
- Avoid expanding infrastructure without a business requirement.
- Gherkin scenarios linked to business rules.
- Extended integration and end-to-end testing.
- Continuous documentation and coverage updates.

## Author

Evelyn Merlo

IT Academy - Barcelona Activa
