# NOI - Backend

REST API for NOI, an animal adoption platform developed as a final project at IT Academy - Barcelona Activa.

## Project Status

In development.

The backend foundation, database persistence, public technical deployment and Firebase authentication infrastructure have been implemented and validated.

The first business functionality, adopter registration, has been implemented and validated locally in the `feature/hu-02-1-register` branch.

The backend verifies Firebase identities, validates registration data, assigns the adopter role and persists application profiles in PostgreSQL.

Additional business functionalities, role-based authorization and resource ownership validation remain pending.

## Technologies

- Node.js 24 LTS
- NestJS 12
- TypeScript 6
- Prisma ORM 7.10.1
- Prisma PostgreSQL adapter 7.10.1
- PostgreSQL (Supabase)
- Firebase Admin SDK 14.7.0
- class-validator
- class-transformer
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

The adopter registration endpoint is implemented in the feature branch and remains pending public deployment.

## API Endpoints

| Endpoint | Authentication | Purpose |
| --- | --- | --- |
| `GET /` | Not required | Initial API endpoint |
| `GET /health` | Not required | Application liveness |
| `GET /health/ready` | Not required | Database readiness |
| `GET /auth/me` | Required | Authenticated Firebase user identity |
| `POST /auth/register/adopter` | Required | Create or retrieve an adopter profile |

## Health Checks

| Endpoint | Expected response |
| --- | --- |
| `GET /` | HTTP 200, Hello World |
| `GET /health` | HTTP 200, status ok |
| `GET /health/ready` | HTTP 200 when available; HTTP 503 when unavailable |

Readiness executes a lightweight database query through Prisma.

Database failures return a sanitized response without exposing credentials.

Prisma also connects during application startup, so an unavailable database can prevent startup.

Shutdown hooks support connection cleanup.

## Architecture

The backend follows a modular architecture using NestJS.

- **Modules:** Organize application functionalities and dependencies.
- **Controllers:** Handle HTTP requests and responses.
- **Services:** Manage business logic.
- **DTOs:** Define the structure of incoming request data.
- **Validation pipes:** Validate and transform incoming request data.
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
    G --> C[AuthController]
    C --> V[DTO Validation]
    V --> AS[AuthService]
    AS --> P[PrismaService]
    P --> D[(PostgreSQL - Supabase)]
```

The architecture separates HTTP handling, authentication, validation, business logic and database persistence.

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

The authentication module organizes authentication-related controllers, services and dependencies.

It imports FirebaseModule and PrismaModule.

It provides:

- AuthController.
- AuthService.

The authentication guard is used to restrict access to authenticated users.

### Auth Controller

`AuthController` exposes the authentication and adopter registration endpoints.

Its responsibilities include:

- Handling HTTP requests.
- Applying the Firebase authentication guard.
- Obtaining the authenticated identity.
- Applying registration DTO validation.
- Delegating registration business logic to AuthService.
- Returning the corresponding response.

The controller does not directly implement database persistence.

### Auth Service

`AuthService` implements adopter registration business rules.

Its responsibilities include:

- Validating the authenticated email.
- Normalizing the email address.
- Checking whether a Firebase identity already has an application profile.
- Assigning the adopter role.
- Creating the profile through Prisma.
- Handling repeated registration requests.
- Preventing incompatible account registration.
- Handling unique constraint conflicts.
- Returning a selected user profile.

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

## Adopter Registration - HU-02.1

Status: Implemented and validated locally. Pending final review and integration into `develop`.

### Registration Endpoint

```http
POST /auth/register/adopter
Authorization: Bearer <FIREBASE_ID_TOKEN>
Content-Type: application/json
```

The endpoint requires a valid Firebase ID token.

Example request:

```json
{
  "firstName": "Test",
  "lastName": "Adopter",
  "locality": "Barcelona",
  "acceptTerms": true
}
```

Example successful response:

```json
{
  "id": "example-database-user-id",
  "firstName": "Test",
  "lastName": "Adopter",
  "email": "adopter@example.com",
  "locality": "Barcelona",
  "role": "ADOPTER",
  "createdAt": "2026-12-23T12:00:00.000Z",
  "updatedAt": "2026-12-23T12:00:00.000Z"
}
```

The response intentionally includes only the selected application profile fields.

### HTTP Responses

| Status | Description |
| --- | --- |
| 200 | Adopter profile created successfully |
| 200 | Existing compatible adopter profile retrieved |
| 400 | Invalid registration data |
| 400 | Authenticated identity does not contain an email |
| 401 | Missing, malformed or invalid Firebase ID token |
| 409 | Existing account conflict |
| 500 | Unexpected internal error |

HTTP 200 is used for both initial registration and compatible registration retries.

### Data Transfer Object

`RegisterAdopterDto` defines the accepted registration request body.

| Property | Type | Validation |
| --- | --- | --- |
| `firstName` | string | Required, non-empty after trimming, maximum 80 characters |
| `lastName` | string | Required, non-empty after trimming, maximum 80 characters |
| `locality` | string | Required, non-empty after trimming, maximum 100 characters |
| `acceptTerms` | boolean | Must be `true` |

The DTO uses class-validator and class-transformer.

The registration endpoint applies a NestJS ValidationPipe configured with:

```typescript
new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
})
```

These options:

- Transform incoming request data into the DTO.
- Restrict accepted properties to those defined by the DTO.
- Reject unexpected properties instead of silently accepting them.

The validation is applied independently of the frontend validation.

### Trusted Authentication Data

The following properties are not accepted from the registration request body:

- `firebaseUid`
- `email`
- `password`
- `role`

The Firebase UID and email are obtained from the verified Firebase ID token.

The `ADOPTER` role is assigned by the backend.

The password is managed exclusively through Firebase Authentication and is never persisted in PostgreSQL.

This prevents the client from directly selecting another user's identity or assigning privileged application roles through the registration payload.

### Registration Flow

1. Receive an authenticated registration request.
2. Extract and verify the Firebase ID token through FirebaseAuthGuard.
3. Validate and transform the registration request body.
4. Obtain the Firebase UID and email from the authenticated identity.
5. Normalize the email by trimming whitespace and converting it to lowercase.
6. Search for an existing profile using the Firebase UID.
7. Return the existing profile if the identity, email and role are compatible.
8. Reject incompatible existing accounts.
9. Create a new profile with the `ADOPTER` role when no profile exists.
10. Handle database uniqueness conflicts.
11. Return the selected application profile.

```mermaid
flowchart TD
    A[Registration request] --> B[FirebaseAuthGuard]
    B --> C{Valid ID token?}
    C -->|No| D[HTTP 401]
    C -->|Yes| E[Validate registration DTO]
    E --> F{Valid data and email?}
    F -->|No| G[HTTP 400]
    F -->|Yes| H[Find user by Firebase UID]
    H --> I{Existing profile?}
    I -->|Yes| J{Compatible email and ADOPTER role?}
    J -->|Yes| K[Return existing profile]
    J -->|No| L[HTTP 409]
    I -->|No| M[Create ADOPTER profile]
    M --> N{Unique constraint conflict?}
    N -->|No| O[Return created profile]
    N -->|Yes| P[Retrieve profile by Firebase UID]
    P --> Q{Compatible profile?}
    Q -->|Yes| K
    Q -->|No| L
```

### Business Rules

- The registration endpoint requires an authenticated Firebase identity.
- The authenticated identity must provide an email address.
- Registration data must satisfy DTO validation.
- Terms and conditions must be accepted.
- The backend assigns the `ADOPTER` role.
- Firebase UID and email must remain unique.
- An existing compatible adopter profile must not be duplicated.
- An existing shelter or administrator account must not be converted into an adopter account.
- An email or identity conflict must be rejected.
- Credentials must not be persisted in the application database.

### Idempotency and Database Conflicts

Registration can be repeated after an interrupted or failed client request.

The backend searches for an existing application profile using the unique Firebase UID.

When the existing profile has the same normalized email and the `ADOPTER` role, the service returns that profile instead of creating another record.

Prisma and PostgreSQL unique constraints provide an additional protection against duplicate accounts.

The service handles Prisma error `P2002`, which indicates a unique constraint violation.

After this error, the service checks whether a compatible profile already exists.

If it does, the profile is returned.

Otherwise, a conflict exception is returned with HTTP 409.

The service does not silently overwrite an existing profile during a repeated registration request.

### Email Verification

Email verification is requested by the frontend through the Firebase SDK after the application profile has been persisted.

The backend uses Firebase to validate identity tokens and exposes the email verification status through `GET /auth/me`.

At this stage:

- Unverified authenticated users can register an application profile.
- Email verification is not required by the registration endpoint.
- Email verification is not yet enforced for future protected business operations.
- A failed verification email request does not delete the persisted application profile.

The Firebase account and PostgreSQL profile belong to separate systems and are not created within a single database transaction.

The current implementation supports compatible registration retries to help recover from partial registration failures.

Complete cross-system recovery after session loss remains pending.

### Authentication and Authorization

Authentication verifies the identity of a user.

Authorization determines which actions the authenticated user is permitted to perform.

The defined application roles are:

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

The adopter registration functionality implements application profile creation using this relationship.

The application profile has its own internal UUID, which is independent of the Firebase UID.

### Authentication Infrastructure Validation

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

### Adopter Registration Manual Validation

The local adopter registration functionality was manually tested on December 23, 2026.

Verified results:

- Firebase user account created.
- Firebase ID token accepted by the protected endpoint.
- Registration data persisted in PostgreSQL.
- Firebase UID associated with the application profile.
- `ADOPTER` role assigned correctly.
- Verification email received.
- Email verification completed through the Firebase verification link.

The complete registration functionality remains pending public deployment validation.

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

### User Entity

The User entity stores the application profile associated with a Firebase identity.

| Field | Purpose |
| --- | --- |
| `id` | Internal UUID primary key |
| `firebaseUid` | Unique Firebase identity identifier |
| `firstName` | User first name |
| `lastName` | User last name |
| `email` | Unique user email |
| `phone` | Optional phone number |
| `locality` | User locality |
| `role` | Application role |
| `createdAt` | Profile creation timestamp |
| `updatedAt` | Profile update timestamp |

The user profile can be associated with favorites, adoption requests and an optional shelter.

No password is stored in this entity.

The implemented adopter registration flow does not require a new database migration because the existing schema supports all required profile fields.

Terms acceptance is validated during registration but is not yet persisted as a separate field, version or timestamp.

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

The registration service uses a verified Firebase identity to create application profiles.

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
- AuthService.
- RegisterAdopterDto.

Registration unit tests validate business logic, input validation, existing profiles, conflict handling and error propagation.

### End-to-End Tests

```bash
npm run test:e2e
```

The end-to-end tests validate the NestJS HTTP application and request handling.

Implemented scenarios include:

- Initial HTTP endpoint.
- Application liveness.
- Successful database readiness.
- Database readiness failure.
- Protected authentication endpoint.
- Missing or invalid authentication tokens.
- Successful authenticated responses.
- Successful adopter registration.
- Rejection of invalid registration data.
- Rejection of unexpected email, password and role properties.
- Rejection of registration without a valid token.
- Registration retries.
- Rejection of accounts with incompatible roles.

Prisma and Firebase dependencies are mocked where appropriate.

These tests do not replace manual production validation or complete browser-based business-flow end-to-end tests.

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
- Adopter profile persistence.
- Idempotent registration retries.
- Rejection of registration for an existing shelter account.

Persistence tests use transactions and rollback to prevent temporary test records from remaining in the database.

### Latest Test Results

Adopter registration and dependency maintenance milestone - December 26, 2026.

| Test Type | Test Files | Passed | Total |
| --- | ---: | ---: | ---: |
| Unit | 8 | 58 | 58 |
| End-to-end | 1 | 22 | 22 |
| Integration | 2 | 14 | 14 |
| **Total** | **11** | **94** | **94** |

The backend contributes 94 of the 191 automated tests recorded across the NOI project.

### Previous Testing Milestones

| Milestone | Unit | E2E | Integration | Total |
| --- | ---: | ---: | ---: | ---: |
| Initial persistence | 5 | 1 | 11 | 17 |
| Early deployment | 9 | 4 | 11 | 24 |
| Authentication infrastructure | 31 | 9 | 11 | 51 |
| Adopter registration | 58 | 22 | 14 | 94 |

These are separate milestone results, not cumulative test counts.

### Code Coverage

Generate the unit test coverage report:

```bash
npm run test:cov
```

Coverage is measured using the V8 coverage provider.

Latest results - December 26, 2026:

| Metric | Coverage |
| --- | ---: |
| Statements | 89.24% |
| Branches | 89.79% |
| Functions | 100% |
| Lines | 89.24% |

#### Authentication and Registration Coverage

| Component | Statements | Branches | Functions | Lines |
| --- | ---: | ---: | ---: | ---: |
| AuthController | 100% | 90% | 100% | 100% |
| AuthService | 100% | 94.44% | 100% | 100% |
| RegisterAdopterDto | 100% | 100% | 100% | 100% |
| FirebaseService | 100% | 100% | 100% | 100% |
| FirebaseAuthGuard | 100% | 75% | 100% | 100% |
| PrismaService | 100% | 100% | 100% | 100% |

The coverage configuration excludes:

- Automatically generated Prisma Client files.
- Test files.
- The application entry point (`main.ts`).

Reports are available in text, HTML and JSON formats.

The HTML report is generated at `coverage/index.html`.

These results represent the implemented backend foundation, authentication infrastructure and adopter registration functionality, not the complete application.

Coverage will be reviewed as new business functionalities are implemented.

## Build

```bash
npm run build
```

The production build was successfully revalidated on December 26, 2026, following dependency maintenance.

Prisma Client generation is executed automatically before the build.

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
| Backend automated tests | 94 passed |

### Dependency Security

Run the production dependency audit:

```bash
npm audit --omit=dev
```

Run the complete dependency audit:

```bash
npm audit
```

Latest results - December 26, 2026:

| Audit | Detected vulnerabilities |
| --- | ---: |
| Production dependencies | 0 |
| Complete dependency tree | 0 |

### Dependency Maintenance

The backend dependency tree was reviewed following the implementation of adopter registration.

Maintenance activities:

- Updated the transitive `mysql2` dependency from 3.24.4 to 3.27.0 through a scoped npm override.
- Preserved Prisma ORM 7.10.1.
- Preserved Prisma Client 7.10.1.
- Preserved Prisma PostgreSQL adapter 7.10.1.
- Removed the unused `@nestjs/mau` dependency.
- Removed the unused `nest deploy` script.
- Removed associated unnecessary transitive dependencies.
- Resolved remaining compatible dependency updates using `npm audit fix`.
- Avoided forced major-version upgrades.

The project retains the existing override configuration:

```json
"overrides": {
  "@prisma/config": {
    "effect": "3.22.6"
  },
  "prisma": {
    "mysql2": "3.27.0"
  }
}
```

The `mysql2` dependency is introduced by Prisma, but NOI uses PostgreSQL through the PostgreSQL adapter.

NestJS Mau was removed because it is not used by the current Render deployment workflow.

The maintenance changes were validated through:

- Successful Prisma Client generation.
- Successful production build.
- Successful lint execution.
- 58 unit tests.
- 22 end-to-end tests.
- 14 PostgreSQL integration tests.

Dependency overrides must be reviewed during future Prisma updates.

Installation script approval warnings remain subject to dependency-specific review.

A successful npm audit does not guarantee that the application is free of security issues; it confirms that no known dependency vulnerabilities were reported at the time of the audit.

## Project Structure

```text
backend/
|-- prisma/
|   |-- migrations/
|   `-- schema.prisma
|-- src/
|   |-- auth/
|   |   |-- dto/
|   |   |   |-- register-adopter.dto.ts
|   |   |   `-- register-adopter.dto.spec.ts
|   |   |-- auth.controller.ts
|   |   |-- auth.controller.spec.ts
|   |   |-- auth.service.ts
|   |   |-- auth.service.spec.ts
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
- [x] Production authentication infrastructure validation.
- [x] Protected adopter registration endpoint.
- [x] RegisterAdopterDto validation.
- [x] AuthService implementation.
- [x] Application profile persistence.
- [x] Backend-controlled adopter role assignment.
- [x] Email normalization.
- [x] Compatible registration retry behavior.
- [x] Existing account conflict handling.
- [x] Prisma unique constraint conflict handling.
- [x] Adopter registration unit tests.
- [x] Adopter registration E2E tests.
- [x] Adopter registration PostgreSQL integration tests.
- [x] Manual registration validation.
- [x] Backend dependency security maintenance.
- [x] Production build and lint revalidation.

## Next Steps

- [ ] Complete acceptance scenarios and mentor review for adopter registration.
- [ ] Integrate adopter registration into develop.
- [ ] Validate the registration endpoint in the public deployment.
- [ ] Implement email verification requirements for applicable business operations.
- [ ] Implement role-based authorization.
- [ ] Implement resource ownership validation.
- [ ] Review token revocation requirements.
- [ ] Review terms acceptance persistence requirements.
- [ ] Define recovery behavior for partially completed registrations.
- [ ] Develop business modules and REST endpoints.
- [ ] Deliver complete business flows integrating frontend, backend, authentication and persistence.
- [ ] Review the entity-relationship diagram following mentor feedback.
- [ ] Align the data model with the agreed business rules.
- [ ] Maintain dependency security audits.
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