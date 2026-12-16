# NOI - Backend

REST API for NOI, an animal adoption platform developed as a final project at IT Academy - Barcelona Activa.

## Project Status

In development - backend foundation and database persistence implemented.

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

Configure the following variable:

```env
DATABASE_URL=""
```

Use a valid PostgreSQL connection string.

Never commit environment variables or database credentials.

## Development Server

```bash
npm run start:dev
```

The API runs at http://localhost:3000.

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

The current end-to-end test validates the initial HTTP endpoint using an isolated database provider.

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

Baseline recorded on December 16, 2026.

| Test Type | Passed | Total |
| --- | ---: | ---: |
| Unit | 5 | 5 |
| End-to-end | 1 | 1 |
| Integration | 11 | 11 |
| Total | 17 | 17 |

### Code Coverage

Generate the unit test coverage report:

```bash
npm run test:cov
```

Coverage is measured using the V8 coverage provider.

| Metric | Coverage |
| --- | ---: |
| Statements | 80% |
| Branches | 75% |
| Functions | 100% |
| Lines | 80% |

The coverage configuration excludes:

- Automatically generated Prisma Client files.
- Test files.
- The application entry point (`main.ts`).

Reports are available in text, HTML and JSON formats.

The HTML report is generated at `coverage/index.html`.

These results represent the initial backend foundation, not the complete application. Coverage will be reviewed as new business functionalities are implemented.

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
- Initial unit test coverage measured.

## Next Steps

- Early deployment validation.
- Authentication with Firebase Authentication.
- Role-based authorization.
- Business modules and REST endpoints.
- Frontend and backend integration.
- Gherkin scenarios linked to business rules.
- Extended integration and end-to-end testing.
- Continuous documentation and coverage updates.

## Author

Evelyn Merlo

IT Academy - Barcelona Activa
