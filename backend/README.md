# NOI - Backend

REST API for NOI, an animal adoption platform developed as a final project at IT Academy - Barcelona Activa.

## Project Status

In development.

The backend foundation, database persistence, public technical deployment and Firebase authentication infrastructure have been implemented and validated.

Business functionalities, application user registration and role-based authorization remain pending.

## Technologies

- Node.js 24 LTS
- NestJS 12
- TypeScript 6
- Prisma ORM 7.10.1
- PostgreSQL (Supabase)
- Firebase Admin SDK 14.7.0
- Vitest
- Supertest
- Oxlint
- Prettier

## Prerequisites

- Node.js 24 LTS.
- npm.
- PostgreSQL database.
- Firebase project.
- Firebase service account credentials.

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

FIREBASE_PROJECT_ID=""
FIREBASE_CLIENT_EMAIL=""
FIREBASE_PRIVATE_KEY=""
```

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `FRONTEND_URL` | Allowed frontend origin |
| `FIREBASE_PROJECT_ID` | Firebase project identifier |
| `FIREBASE_CLIENT_EMAIL` | Firebase service account email |
| `FIREBASE_PRIVATE_KEY` | Firebase service account private key |

The local API uses port 3000 by default. Render provides the production `PORT` environment variable.

### Environment Security

- Keep real credentials in the local `.env` file.
- Store production credentials in Render environment variables.
- Never commit the `.env` file.
- Never commit Firebase service account JSON files.
- Never expose Firebase Admin private keys or database credentials in the frontend.
- Use `.env.example` to document required variables without including secrets.
- Rotate credentials if they are exposed.

## Development Server

```bash
npm run start:dev
```

The API runs at http://localhost:3000.

## Public Deployment

- API: https://noi-backend.onrender.com
- Frontend: https://noi-roan.vercel.app
- Database: PostgreSQL hosted by Supabase.

### Render Configuration

| Setting | Value |
| --- | --- |
| Branch | `develop` |
| Root directory | `backend` |
| Node.js version | 24.24.0 |
| Build command | `npm ci && npm run build` |
| Start command | `npm run start:prod` |

Configure all required backend environment variables securely in Render.

Set `FRONTEND_URL` to `https://noi-roan.vercel.app` without a trailing slash.

CORS permits the configured frontend origin; it is not an authentication mechanism.

### Deployment Limitations

The free Render service may sleep when idle, so the first request can take longer.

During the initial deployment, Brave reported `ERR_BLOCKED_BY_CLIENT`; the exact blocking rule remains unconfirmed. Connectivity was successfully validated through other browsers.

The deployment represents a technical baseline, not a finished production-ready application.

## API Endpoints

| Endpoint | Authentication | Purpose |
| --- | --- | --- |
| `GET /` | Not required | Initial API endpoint |
| `GET /health` | Not required | Application liveness |
| `GET /health/ready` | Not required | Database readiness |
| `GET /auth/me` | Required | Authenticated Firebase user identity |

## Health Checks

| Endpoint | Expected response |
| --- | --- |
| `GET /` | HTTP 200, Hello World |
| `GET /health` | HTTP 200, status ok |
| `GET /health/ready` | HTTP 200 when available; HTTP 503 when unavailable |

Readiness executes `SELECT 1` through Prisma.

Database failures return a sanitized response without exposing credentials.

Prisma also connects during application startup, so an unavailable database can prevent startup.

Shutdown hooks support connection cleanup.

## Architecture

The backend follows a modular architecture using NestJS.

- **Modules:** Organize application functionalities.
- **Controllers:** Handle HTTP requests.
- **Services:** Manage business logic.
- **Guards:** Control access to protected endpoints.
- **Firebase Admin SDK:** Verifies Firebase ID tokens.
- **PrismaService:** Manages database access through Prisma Client.
- **PostgreSQL:** Stores application data and enforces database constraints.
- **Supabase:** Provides managed PostgreSQL hosting.

PrismaService uses the PostgreSQL driver adapter and implements NestJS lifecycle hooks to manage database connections.

```mermaid
flowchart TD
    A[Angular Frontend] -->|HTTP Request| B[NestJS API]
    A <-->|Authentication| F[Firebase Auth]
    B --> G[FirebaseAuthGuard]
    G --> S[FirebaseService]
    S -->|Verify ID Token| F
    B --> C[Controllers and Services]
    C --> P[PrismaService]
    P --> D[(PostgreSQL - Supabase)]
```

## Authentication

Firebase Authentication is responsible for managing user identity and credentials.

NestJS verifies Firebase ID tokens using the Firebase Admin SDK.

PostgreSQL stores application profiles, roles and business data.

### Firebase Module

The Firebase module encapsulates the Firebase Admin SDK integration.

Its responsibilities include:

- Initializing Firebase Admin.
- Reading credentials from secure environment variables.
- Providing Firebase authentication services.
- Exporting authentication dependencies required by other modules.

### Firebase Service

`FirebaseService` manages Firebase Admin initialization and ID token verification.

The service obtains its configuration from backend environment variables.

### Firebase Authentication Guard

`FirebaseAuthGuard` protects endpoints that require authentication.

Its responsibilities include:

- Reading the Authorization header.
- Validating the Bearer token format.
- Verifying the Firebase ID token through FirebaseService.
- Rejecting invalid or expired tokens.
- Attaching the authenticated Firebase user to the request.

Requests with missing, malformed, invalid or expired tokens are rejected with HTTP 401 Unauthorized.

### Auth Module

The authentication module provides the initial protected authentication endpoint.

It uses the Firebase authentication guard to restrict access to authenticated users.

### Authenticated User Endpoint

```http
GET /auth/me
Authorization: Bearer <FIREBASE_ID_TOKEN>
```

Example response:

```json
{
  "uid": "example-firebase-uid",
  "email": "user@example.com",
  "emailVerified": false
}
```

| Status | Description |
| --- | --- |
| 200 | Valid Firebase ID token |
| 401 | Missing or malformed authorization header |
| 401 | Invalid or expired Firebase ID token |

The endpoint returns Firebase identity information.

It does not currently retrieve the application user profile from PostgreSQL or enforce email verification.

### Authentication and Authorization

Authentication verifies the identity of a user.

Authorization determines which actions the authenticated user is permitted to perform.

The planned application roles are:

| Role | Responsibility |
| --- | --- |
| `ADOPTER` | Adopter-related functionalities |
| `SHELTER` | Shelter and owned resource management |
| `ADMIN` | Platform administration and shelter verification |

Public visitors are unauthenticated users, not an additional database role.

Application roles and resource ownership must be validated by the backend.

The client must not be trusted to assign privileged roles.

Role-based authorization remains pending implementation.

### Firebase and PostgreSQL

Firebase manages authentication credentials.

PostgreSQL manages application-specific user profiles and roles.

The unique `firebaseUid` field in the User entity provides the relationship between Firebase identity and the application database.

Passwords must not be stored in PostgreSQL.

Application profile creation and synchronization will be implemented in the upcoming registration feature.

### Authentication Validation

Authentication infrastructure was integrated into `develop` through Pull Request #7.

Validation completed on December 23, 2026:

- Firebase Admin credentials configured locally.
- Firebase Admin credentials configured securely in Render.
- Firebase token verification validated.
- Missing and invalid authentication tokens rejected.
- Local protected endpoint tested with a real Firebase ID token.
- Production protected endpoint tested with a real Firebase ID token.
- Firebase UID, email and email verification status returned successfully.
- Temporary Firebase authentication test user removed.
- Private credentials excluded from version control.
- Credential rotation completed and validated.

These checks validate the authentication infrastructure, not a complete registration or authorization workflow.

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

- Firebase UID and user email must be unique.
- Shelter NIF must be unique.
- A user account cannot be linked to multiple shelters.
- A user cannot save the same cat as a favorite twice.
- An adopter cannot have multiple active requests for the same cat.
- A cat cannot have multiple accepted adoption requests.
- An activity cannot end before its starting date.
- Geographic coordinates must be within valid ranges.
- Latitude and longitude must be provided together or both omitted.

Custom SQL constraints and partial unique indexes are included in the initial migration.

Future migrations must be reviewed to preserve these constraints.

Business state transitions and authorization rules must also be enforced at the service level.

## Database Security

Row Level Security (RLS) is enabled on all six application tables.

Database access is managed through the NestJS backend.

Firebase authentication infrastructure has been implemented.

Role-based authorization, resource ownership validation and complete business rule enforcement remain pending.

RLS does not replace backend authorization.

## Testing

The backend uses Vitest and Supertest to validate different aspects of the application.

### Unit Tests

```bash
npm run test
```

Unit tests validate individual components and services without requiring a live database connection.

Implemented tests cover:

- Application controller.
- PrismaService.
- Health controller.
- FirebaseService.
- FirebaseAuthGuard.
- AuthController.

### End-to-End Tests

```bash
npm run test:e2e
```

The end-to-end tests validate:

- Initial HTTP endpoint.
- Application liveness.
- Successful database readiness.
- Database readiness failure.
- Protected authentication endpoint.
- Missing or invalid authentication tokens.
- Successful authenticated responses.

Prisma and Firebase dependencies are mocked where appropriate.

These tests do not replace manual production validation or complete business-flow end-to-end tests.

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

### Latest Test Results

Authentication infrastructure milestone - December 2026.

| Test Type | Passed | Total |
| --- | ---: | ---: |
| Unit | 31 | 31 |
| End-to-end | 9 | 9 |
| Integration | 11 | 11 |
| **Total** | **51** | **51** |

The backend contributes 51 of the 112 automated tests recorded across the NOI project.

### Previous Testing Milestones

| Milestone | Unit | E2E | Integration | Total |
| --- | ---: | ---: | ---: | ---: |
| Initial persistence | 5 | 1 | 11 | 17 |
| Early deployment | 9 | 4 | 11 | 24 |
| Authentication infrastructure | 31 | 9 | 11 | 51 |

### Code Coverage

Generate the unit test coverage report:

```bash
npm run test:cov
```

Coverage is measured using the V8 coverage provider.

Latest results:

| Metric | Coverage |
| --- | ---: |
| Statements | 84.37% |
| Branches | 85.71% |
| Functions | 100% |
| Lines | 84.37% |

The coverage configuration excludes:

- Automatically generated Prisma Client files.
- Test files.
- The application entry point (`main.ts`).

Reports are available in text, HTML and JSON formats.

The HTML report is generated at `coverage/index.html`.

These results represent the backend foundation, health checks and authentication infrastructure, not the complete application.

Coverage will be reviewed as new business functionalities are implemented.

## Build

```bash
npm run build
```

The production build was successfully validated after the authentication infrastructure integration.

## Code Quality

Run the linter:

```bash
npm run lint
```

Latest validation:

| Metric | Result |
| --- | --- |
| Errors | 0 |
| Warnings | 0 |
| Production build | Successful |

### Dependency Security

Run the production dependency audit:

```bash
npm audit --omit=dev
```

The production dependency audit reported zero known vulnerabilities after Firebase Admin SDK installation.

The full dependency audit reported remaining vulnerabilities. Development dependencies require further review.

## Project Structure

```text
backend/
|-- prisma/
|   |-- migrations/
|   `-- schema.prisma
|-- src/
|   |-- auth/
|   |   |-- auth.controller.ts
|   |   |-- auth.controller.spec.ts
|   |   `-- auth.module.ts
|   |-- firebase/
|   |   |-- guards/
|   |   |   `-- firebase-auth/
|   |   |       |-- firebase-auth.guard.ts
|   |   |       `-- firebase-auth.guard.spec.ts
|   |   |-- firebase.module.ts
|   |   |-- firebase.service.ts
|   |   `-- firebase.service.spec.ts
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

- [x] NestJS application initialized.
- [x] PostgreSQL database provisioned on Supabase.
- [x] Six database models defined.
- [x] Initial database migration applied.
- [x] Prisma Client generation automated.
- [x] PrismaService connected to PostgreSQL.
- [x] Database integrity constraints implemented.
- [x] Row Level Security enabled.
- [x] Initial unit, end-to-end and integration tests.
- [x] Unit test coverage measured.
- [x] Health and readiness endpoints implemented and tested.
- [x] CORS configured through environment variables.
- [x] Public deployment and frontend connectivity validated.
- [x] Render deployment configured from develop.
- [x] Firebase Admin SDK integration.
- [x] Firebase module and service.
- [x] Firebase authentication guard.
- [x] Protected authentication endpoint.
- [x] Authentication unit and E2E tests.
- [x] Production authentication validation.

## Next Steps

- [ ] Implement application profile creation for adopter registration.
- [ ] Assign the adopter role through the backend.
- [ ] Implement email verification requirements.
- [ ] Implement role-based authorization.
- [ ] Implement resource ownership validation.
- [ ] Review token revocation requirements.
- [ ] Develop business modules and REST endpoints.
- [ ] Deliver complete business flows integrating frontend, backend, authentication and persistence.
- [ ] Review the entity-relationship diagram following mentor feedback.
- [ ] Align the data model with the agreed business rules.
- [ ] Review remaining dependency vulnerabilities.
- [ ] Implement Gherkin scenarios linked to business rules.
- [ ] Extend integration and end-to-end testing.
- [ ] Maintain technical documentation and coverage reports.

Infrastructure improvements should be driven by actual business requirements.

## Documentation

- [Project documentation](../README.md)
- [Frontend documentation](../frontend/README.md)
- [NestJS documentation](https://docs.nestjs.com/)
- [Prisma documentation](https://www.prisma.io/docs)
- [Firebase Admin SDK documentation](https://firebase.google.com/docs/admin/setup)

## Author

Evelyn Merlo

IT Academy - Barcelona Activa