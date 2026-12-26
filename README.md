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

The first business functionality, adopter registration with email verification, has been implemented and validated locally in the `feature/hu-02-1-register` branch.

This functionality integrates Angular Signal Forms, Firebase Authentication, the NestJS REST API and PostgreSQL persistence through Prisma.

The registration interface includes the initial NOI visual identity and a responsive, mobile-first layout.

The functionality is pending final documentation, mentor review and integration into `develop`.

## Live Technical Demo

- Frontend (Vercel): https://noi-roan.vercel.app
- Backend (Render): https://noi-backend.onrender.com
- API health: https://noi-backend.onrender.com/health
- Database readiness: https://noi-backend.onrender.com/health/ready

The public deployment currently provides technical validation of the application infrastructure.

The adopter registration functionality has been validated locally and is pending integration and public deployment.

## Technologies

### Frontend

- Angular 22.3.3
- Angular CLI 22.3.2
- TypeScript 6.0.3
- SCSS
- CSS Grid and Flexbox
- Angular Router
- Angular Signals
- Angular Signal Forms
- RxJS 7.8.2
- Firebase SDK 13.5.1
- Fontsource variable fonts
- Vitest 4.1.12

### Backend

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

The adopter registration page is available at:

http://localhost:4200/auth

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
- Signals for connectivity, authentication and registration state.
- Signal Forms for adopter registration.
- Dependency injection using `inject()`.
- Modern template control flow using `@if`, `@for` and `@switch`.
- HttpClient and RxJS interoperability using `takeUntilDestroyed` where appropriate.
- Functional HTTP interceptor.
- Firebase SDK integration through dependency injection.
- Separation between authentication, registration and presentation responsibilities.

Planned practices for future business features:

- Signals and computed signals for business and derived state.
- Signal-based inputs and modern outputs.
- Functional route guards.
- Deferred loading where appropriate.
- Accessible and reusable UI components.

Technical decisions will be evaluated according to the requirements of each feature.

### Backend

The backend follows a modular architecture using NestJS.

- **Modules:** Organize application functionalities.
- **Controllers:** Handle HTTP requests.
- **Services:** Manage business logic.
- **DTOs:** Define and validate incoming request data.
- **Validation pipes:** Reject invalid or unexpected request properties.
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
    B --> AS[Auth Service]
    AS --> P[Prisma ORM]
    P --> D[(PostgreSQL - Supabase)]
```

The technical connectivity and authentication infrastructure have been implemented and validated locally and through the public deployment.

The adopter registration flow integrates these systems locally.

Additional business features and role-based authorization remain pending.

## Authentication

Firebase Authentication is responsible for managing user credentials and identity.

PostgreSQL is responsible for storing application profiles and business data.

The relationship between both systems is established through the unique `firebaseUid` field in the User entity.

Authentication verifies who the user is. Authorization determines which actions the user is allowed to perform.

### Frontend Authentication

- Firebase SDK initialization through dependency injection.
- Authentication service using Angular Signals.
- Reactive authentication initialization and user state.
- Firebase account creation using email and password.
- Verification email requests through the Firebase SDK.
- Functional HTTP interceptor that attaches Firebase ID tokens to requests directed to the NOI API.
- External requests are excluded from token attachment.
- Existing Authorization headers are preserved.

### Backend Authentication

- Firebase Admin SDK integration.
- FirebaseService for token verification.
- FirebaseAuthGuard for protected endpoints.
- Protected `GET /auth/me` endpoint.
- Protected `POST /auth/register/adopter` endpoint.
- Rejection of missing, malformed, invalid and expired authentication tokens.

### Authentication Endpoints

| Endpoint | Authentication | Purpose |
| --- | --- | --- |
| `GET /auth/me` | Required | Returns the authenticated Firebase user's identity |
| `POST /auth/register/adopter` | Required | Creates or retrieves the authenticated adopter profile |

The `GET /auth/me` endpoint returns:

- `uid`
- `email`
- `emailVerified`

Expected responses:

- HTTP 200: Valid Firebase ID token.
- HTTP 401: Missing, malformed, invalid or expired token.

### Authentication Infrastructure Validation - December 23, 2026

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

This milestone validated the authentication infrastructure before the implementation of the complete adopter registration interface.

## Implemented Business Features

### HU-02.1 - Adopter Registration

Status: Implemented and validated locally. Pending final review and integration into `develop`.

The registration functionality allows a potential adopter to create an account, persist their application profile and request email verification.

#### Registration Form

The registration form is implemented using Angular Signal Forms.

Required fields:

- First name.
- Last name.
- Locality.
- Email address.
- Password.
- Password confirmation.
- Acceptance of terms and conditions.

The form validates:

- Required values.
- Empty and whitespace-only text fields.
- Maximum length of profile fields.
- Email format.
- Minimum password length of 12 characters.
- Password confirmation.
- Acceptance of terms and conditions.

The password length validation is aligned with the configured Firebase password requirement.

Firebase remains responsible for enforcing its authentication password policy.

#### Registration Flow

1. The adopter completes the registration form.
2. Angular validates the form.
3. Firebase Authentication creates the account.
4. The frontend obtains a Firebase ID token.
5. The frontend sends an authenticated request to the NestJS API.
6. FirebaseAuthGuard verifies the ID token.
7. NestJS validates the registration DTO.
8. AuthService creates the adopter profile through Prisma.
9. PostgreSQL persists the user profile.
10. The frontend requests a verification email through Firebase.
11. The registration confirmation is displayed.

```mermaid
sequenceDiagram
    actor U as Adopter
    participant A as Angular
    participant F as Firebase Auth
    participant N as NestJS API
    participant D as PostgreSQL

    U->>A: Complete registration form
    A->>A: Validate form
    A->>F: Create Firebase account
    F-->>A: Firebase user and ID token
    A->>N: POST /auth/register/adopter
    N->>F: Verify ID token
    F-->>N: Authenticated identity
    N->>N: Validate data and assign ADOPTER role
    N->>D: Create or retrieve user profile
    D-->>N: Persisted profile
    N-->>A: HTTP 200 and user profile
    A->>F: Request verification email
    F-->>A: Verification request result
    A-->>U: Display registration confirmation
```

#### Registration API

```http
POST /auth/register/adopter
Authorization: Bearer <Firebase ID token>
Content-Type: application/json
```

Example request body:

```json
{
  "firstName": "Test",
  "lastName": "Adopter",
  "locality": "Barcelona",
  "acceptTerms": true
}
```

The frontend does not send the Firebase UID, email, password or user role in the registration API body.

The backend obtains the Firebase UID and email from the verified ID token and assigns the `ADOPTER` role.

Expected responses:

| HTTP Status | Description |
| --- | --- |
| 200 | Profile created or existing compatible profile retrieved |
| 400 | Invalid or unexpected registration data |
| 401 | Missing or invalid authentication token |
| 409 | Existing account conflict |

#### Business Rules

- Registration requires an authenticated Firebase identity.
- Required profile fields must contain valid data.
- Acceptance of terms and conditions is required.
- The adopter role is assigned by the backend.
- The client cannot choose an administrative or shelter role.
- The Firebase UID and email must be unique.
- Passwords are managed by Firebase and are not stored in PostgreSQL.
- Repeating a registration request for the same compatible adopter must not create duplicate profiles.
- An existing account with another role must not be converted into an adopter account.
- Failure to send the verification email must not remove an already persisted profile.
- The user can retry the verification email request.

#### Error Handling

The registration flow handles:

- Invalid form data.
- Firebase account creation errors.
- Existing email addresses.
- Password policy errors.
- Network connection errors.
- Invalid authentication tokens.
- Backend registration errors.
- Existing account conflicts.
- Verification email failures.

The frontend displays user-facing error messages and allows appropriate retry operations.

#### Manual Validation - December 23, 2026

The complete local registration flow was manually validated using a real Firebase account and PostgreSQL database.

Verified results:

- Angular registration form submitted successfully.
- Firebase account created.
- Firebase ID token accepted by the backend.
- User profile persisted in PostgreSQL.
- `ADOPTER` role assigned correctly.
- Verification email received.
- Email verification completed through the Firebase verification link.

The verification email was initially delivered to the spam folder.

A message recommending that the user check the spam folder and an email resend action were added to the registration interface.

#### Current Scope and Limitations

- Registration is implemented for adopters.
- Public deployment of the registration feature remains pending.
- A complete login, logout and password recovery interface remains pending.
- Verification is handled through the Firebase verification link.
- The registration page does not automatically refresh verification status after the external link is opened.
- Email verification is not yet enforced through protected business route authorization.
- Retry of a partially completed registration is supported while the compatible Firebase session is available.
- Recovery after losing that session remains pending.
- Terms acceptance is validated but is not yet persisted with a version or timestamp.
- Final terms and privacy content must be defined before public use.
- Comprehensive accessibility testing remains pending.

## Visual Identity

An initial visual identity has been applied to the adopter registration page.

### Brand

NOI aims to communicate proximity, empathy, trust and companionship.

The current slogan is:

> La vida es mejor compartida.

The original NOI logo is stored in:

`frontend/public/images/noi-logo.svg`

The supplied SVG contains an embedded raster image.

### Color Palette

| Color | Hexadecimal | Purpose |
| --- | --- | --- |
| Dark purple | `#453560` | Primary brand color |
| Sage green | `#BBCE9F` | Secondary brand color |
| Warm ivory | `#FAF9F6` | Application background |
| White | `#FFFFFF` | Form and content surfaces |
| Lavender | `#EDE7F7` | Optional secondary detail |
| Peach | `#F2C18D` | Optional accent |

The original logo and its main colors define the established brand identity.

Additional colors and interface styling remain subject to design iteration.

### Typography

- Bricolage Grotesque: headings and brand typography.
- DM Sans: forms, buttons and general interface text.

Both typefaces are installed through Fontsource and served locally as WOFF2 assets.

### Styling Strategy

- SCSS.
- Global CSS custom properties as design tokens.
- Component-level styling.
- Mobile-first responsive design.
- CSS Grid and Flexbox.
- Media queries.
- Semantic HTML where appropriate.
- Visible keyboard focus styles.
- Reduced-motion preference support.

The registration layout was visually checked in desktop and mobile browser views.

## Authentication Roadmap

The following functionalities remain pending:

- Login interface.
- Logout integration with the final interface.
- Password recovery.
- User profile management.
- Role-based authorization.
- Resource ownership validation.
- Shelter registration and verification.
- Verification status synchronization in the application.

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
| `POST /auth/register/adopter` | Adopter registration | HTTP 200, 400, 401 or 409 |

The registration endpoint is implemented in the feature branch and is pending public deployment.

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

- Render's free instance may sleep during inactivity, delaying the first request.
- Brave returned `ERR_BLOCKED_BY_CLIENT` during initial connectivity testing. Other browsers succeeded; the specific browser blocking rule was not identified.
- This is a technical deployment, not a production-ready adoption platform.
- Further business functionalities and complete user-facing authentication flows remain pending.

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

The adopter registration functionality persists the corresponding application profile in the User entity.

Firebase Authentication manages account credentials separately from the PostgreSQL database.

Role-based authorization remains pending. Database security does not replace backend authorization.

For more information, see the [Backend documentation](backend/README.md).

## Planned Features

- Login, logout and profile management.
- Password recovery.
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
npx ng test --watch=false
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

### Latest Test Results - Adopter Registration Milestone

Frontend results recorded on December 23, 2026.

Backend results revalidated on December 26, 2026, following dependency maintenance.

| Test Type | Passed | Total |
| --- | ---: | ---: |
| Frontend | 97 | 97 |
| Backend unit | 58 | 58 |
| Backend E2E | 22 | 22 |
| PostgreSQL integration | 14 | 14 |
| **Total** | **191** | **191** |

Backend E2E tests use mocked infrastructure services where appropriate.

PostgreSQL integration tests validate real database persistence and constraints.

The real Firebase registration, PostgreSQL profile creation and email verification were also validated manually.

### Build and Code Quality

| Validation | Result |
| --- | --- |
| Frontend production build | Successful |
| Backend production build | Successful |
| Backend lint | 0 errors and 0 warnings |
| Production authentication infrastructure | Validated |
| Local adopter registration | Validated |
| Database connectivity | Validated |
| Real email verification | Validated |
| Responsive browser validation | Completed |

### Backend Unit Test Coverage

Coverage measured on December 26, 2026.

| Metric | Coverage |
| --- | ---: |
| Statements | 89.24% |
| Branches | 89.79% |
| Functions | 100% |
| Lines | 89.24% |

#### Registration Coverage

| Component | Statement Coverage | Branch Coverage |
| --- | ---: | ---: |
| AuthController | 100% | 90% |
| AuthService | 100% | 94.44% |
| RegisterAdopterDto | 100% | 100% |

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
| Adopter registration | 191 tests across frontend and backend |

These are separate milestone results, not cumulative test counts.

### Testing Strategy

As business functionalities are developed, the testing strategy includes:

- Unit tests for business logic.
- Component and routing tests.
- Database integration tests.
- Frontend-to-backend integration validation.
- Gherkin acceptance scenarios linked to business rules.
- End-to-end tests.
- Accessibility testing.
- Test coverage measurement.

## Security and Dependency Maintenance

### Authentication and Data Protection

- Firebase ID token validation on protected endpoints.
- Backend-controlled role assignment.
- DTO validation and rejection of unexpected request properties.
- Password management delegated to Firebase Authentication.
- Unique database constraints.
- CORS configuration through environment variables.
- Backend credentials excluded from version control.
- Separation between authentication identity and application profiles.

These measures provide the initial security foundation but do not replace comprehensive security testing or role-based authorization.

### Dependency Audit - December 26, 2026

| Scope | Detected vulnerabilities |
| --- | ---: |
| Backend production dependencies | 0 |
| Backend complete dependency tree | 0 |
| Frontend dependency tree (December 23, 2026) | 0 |

Maintenance activities:

- Updated the transitive `mysql2` dependency from 3.24.4 to 3.27.0 through a scoped npm override.
- Preserved Prisma ORM, Prisma Client and the PostgreSQL adapter at version 7.10.1.
- Removed the unused `@nestjs/mau` dependency and its deployment script.
- Resolved remaining compatible dependency updates using `npm audit fix`.
- Avoided forced major-version upgrades.
- Revalidated backend build, lint and all 94 backend tests.

The existing `effect` dependency override was preserved.

Dependency overrides should be reviewed during future Prisma updates.

The npm installation script approval warnings remain subject to dependency-specific review.

A successful npm audit indicates that no known vulnerabilities were reported for the audited dependency tree at the time of execution. It does not guarantee that the application is free of security issues.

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
|   |-- public/
|   |   `-- images/
|   |       `-- noi-logo.svg
|   |-- src/
|   |   |-- app/
|   |   |   |-- core/
|   |   |   |   |-- guards/
|   |   |   |   |-- interceptors/
|   |   |   |   |-- models/
|   |   |   |   |-- providers/
|   |   |   |   `-- services/
|   |   |   |       |-- auth.ts
|   |   |   |       |-- auth.spec.ts
|   |   |   |       |-- registration.ts
|   |   |   |       |-- registration.spec.ts
|   |   |   |       `-- health.ts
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
|   |   |-- environments/
|   |   |   |-- environment.ts
|   |   |   |-- environment.development.ts
|   |   |   `-- firebase.config.ts
|   |   `-- styles.scss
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
|   |   |   |-- dto/
|   |   |   |   |-- register-adopter.dto.ts
|   |   |   |   `-- register-adopter.dto.spec.ts
|   |   |   |-- auth.controller.ts
|   |   |   |-- auth.controller.spec.ts
|   |   |   |-- auth.service.ts
|   |   |   |-- auth.service.spec.ts
|   |   |   `-- auth.module.ts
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
|   |   |-- app.e2e-spec.ts
|   |   |-- prisma.integration-spec.ts
|   |   `-- persistence.integration-spec.ts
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
- [x] Local and production authentication infrastructure validation.
- [x] Authentication automated tests.
- [x] Adopter registration using Signal Forms.
- [x] Registration service orchestration.
- [x] Protected adopter registration REST endpoint.
- [x] Backend DTO validation.
- [x] Adopter profile persistence.
- [x] Server-controlled adopter role assignment.
- [x] Idempotent registration retry behavior.
- [x] Email verification workflow.
- [x] Verification email resend action.
- [x] Registration error handling.
- [x] Initial NOI visual identity applied to registration.
- [x] Local variable font integration.
- [x] Global design tokens.
- [x] Responsive registration layout.
- [x] Manual registration and email verification validation.
- [x] Registration automated tests.
- [x] Backend dependency security maintenance.
- [x] Frontend and backend production build validation.

### Pending

- [ ] Final review and integration of HU-02.1 into develop.
- [ ] Public deployment validation of adopter registration.
- [ ] Gherkin scenarios for adopter registration.
- [ ] Login and logout user interface.
- [ ] Password recovery.
- [ ] User profile management.
- [ ] Email verification status synchronization.
- [ ] Complete registration recovery after session loss.
- [ ] Final terms and privacy content and acceptance tracking decision.
- [ ] Role-based authorization.
- [ ] Resource ownership validation.
- [ ] End-to-end integration of additional business functionalities.
- [ ] Apply NOI's visual identity to the remaining screens.
- [ ] Comprehensive accessibility testing.
- [ ] Align the sitemap, entity-relationship diagram, stories and pending product decisions.
- [ ] Address mentor feedback on the entity-relationship diagram.
- [ ] Extended business acceptance and automated testing.
- [ ] Frontend test coverage measurement.
- [ ] Final documentation and technical presentation.
- [ ] Final production release.

### Next Development Priorities

Following the mentor reviews, the next priorities are:

1. Complete documentation, acceptance scenarios and mentor review for adopter registration.
2. Integrate and validate the registration functionality in the public deployment.
3. Implement login, logout and email verification status handling.
4. Implement role-based authorization and protected business routes.
5. Deliver additional business flows integrating frontend, backend, permissions and persistence.
6. Apply NOI's visual identity consistently to the main screens.
7. Review the entity-relationship diagram and align it with the implemented data model and business rules.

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
- [Pull Request #8 - Authentication and deployment documentation](https://github.com/Evelynmerlo93/noi/pull/8)

### Current Business Feature Branch

`feature/hu-02-1-register`

| Commit | Description |
| --- | --- |
| `1477e77` | Implement adopter registration with email verification |
| `46963a4` | Apply NOI visual identity to registration |
| `797c34e` | Resolve backend dependency vulnerabilities |

The feature branch is pending final documentation, review and integration.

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