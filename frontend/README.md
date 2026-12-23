# NOI - Frontend

## Overview

The NOI frontend is an Angular single-page application designed to connect potential adopters with animal shelters and promote responsible animal adoption.

This application is part of the NOI final project developed at IT Academy - Barcelona Activa.

## Technology Stack

| Technology | Version |
| --- | --- |
| Angular | 22.3.3 |
| Angular CLI | 22.3.2 |
| TypeScript | 6.0.3 |
| Node.js | 24.24.0 |
| npm | 11.21.3 |
| RxJS | 7.8.2 |
| Firebase SDK | 13.5.1 |
| Vitest | 4.1.12 |

Additional technologies:

- SCSS
- Angular Router
- Angular Signals
- Angular HttpClient
- Firebase Authentication
- Vercel

## Installation

From the frontend directory:

```bash
npm install
```

Configure the Firebase web application in:

```text
src/environments/firebase.config.ts
```

Email and password authentication must be enabled in the corresponding Firebase project.

## Development Server

```bash
npm start
```

Alternatively:

```bash
npx ng serve
```

The application is available at:

http://localhost:4200

The local NestJS backend must be running at http://localhost:3000 to validate API connectivity.

## Architecture

The frontend follows a feature-based architecture with a clear separation of responsibilities.

```text
src/
|-- app/
|   |-- core/
|   |   |-- guards/
|   |   |-- interceptors/
|   |   |-- models/
|   |   |-- providers/
|   |   `-- services/
|   |-- features/
|   |   |-- admin/
|   |   |-- adoption-requests/
|   |   |-- auth/
|   |   |-- cats/
|   |   |-- favorites/
|   |   |-- home/
|   |   |-- match/
|   |   |-- not-found/
|   |   |-- profile/
|   |   `-- shelter/
|   |-- layouts/
|   |   |-- admin-layout/
|   |   |-- public-layout/
|   |   `-- shelter-layout/
|   |-- shared/
|   |   |-- components/
|   |   |-- directives/
|   |   |-- pipes/
|   |   `-- utils/
|   |-- app.ts
|   |-- app.config.ts
|   `-- app.routes.ts
`-- environments/
    |-- environment.ts
    |-- environment.development.ts
    `-- firebase.config.ts
```

### Core

Global services, models, providers, guards and interceptors.

### Features

Business functionalities organized by domain.

### Layouts

Common page structures for public users, shelters and administrators.

### Shared

Reusable components, directives, pipes and utility functions.

## Modern Angular

The application uses modern Angular architecture and APIs.

### Currently Implemented

- Standalone components.
- OnPush change detection.
- Lazy-loaded routes.
- Nested and dynamic routes.
- Feature-based organization.
- Automated component and routing tests.
- Signals for connectivity and authentication states.
- Dependency injection using `inject()`.
- Modern template control flow using `@switch`.
- RxJS subscription cleanup with `takeUntilDestroyed`.
- HTTP requests using `provideHttpClient()`.
- Dependency injection for Firebase Authentication.
- Functional HTTP authentication interceptor.

### Planned Practices

- Computed signals for derived state.
- Signal-based inputs and modern outputs.
- Functional route guards.
- Modern template control flow using `@if` and `@for`.
- Signal Forms for user registration.
- Accessible and reusable UI components.
- Deferred loading where appropriate.

These practices will be introduced according to the requirements of each business feature.

### Forms Strategy

Signal Forms has been selected for the upcoming adopter registration feature.

The decision is aligned with the project's Angular 22 architecture and its use of Signals for reactive state management.

The registration form and its validation rules have not yet been implemented.

## API Integration

`HealthService` sends a GET request to `/health/ready` through Angular HttpClient.

The temporary Home page uses a signal to represent idle, loading, success and error states, prevents duplicate requests while loading and allows manual retry.

The readiness endpoint checks database connectivity through NestJS and Prisma.

This is a technical connectivity test, not a completed business feature.

### Environments

| Environment | API URL |
| --- | --- |
| Development | `http://localhost:3000` |
| Production | `https://noi-backend.onrender.com` |

Angular environment files contain public build-time configuration.

The backend CORS configuration must allow the corresponding frontend origin.

## Authentication

Firebase Authentication provides the authentication foundation for the NOI frontend.

The Firebase JavaScript SDK is integrated directly into Angular through dependency injection.

### Authentication Files

| File | Responsibility |
| --- | --- |
| `src/environments/firebase.config.ts` | Firebase web application configuration |
| `src/app/core/providers/firebase.provider.ts` | Firebase initialization and dependency injection |
| `src/app/core/services/auth.ts` | Reactive authentication state |
| `src/app/core/interceptors/auth-interceptor.ts` | Attaches Firebase ID tokens to API requests |
| `src/app/app.config.ts` | Angular application and interceptor configuration |

### Firebase Configuration

The Firebase web configuration is shared by the development and production Angular environments.

Firebase web configuration is public client-side configuration.

Firebase Admin credentials, service account private keys and database credentials must never be included in the frontend.

### Authentication State

The authentication service uses Angular Signals to expose reactive authentication state.

The temporary Home page displays:

- Authentication initialization state.
- Unauthenticated state.
- Authenticated state.

This allows authentication initialization to be validated independently of the final user interface.

### HTTP Authentication Interceptor

The functional interceptor is responsible for:

- Obtaining the current Firebase user's ID token when available.
- Attaching the token to requests directed to the NOI backend.
- Preserving existing Authorization headers.
- Excluding requests directed to external services.
- Allowing public API requests without a token when the user is unauthenticated.

The token is transmitted using the HTTP Authorization header with the Bearer scheme.

### Authentication Architecture

```mermaid
flowchart TD
    A[Angular Component] --> B[Authentication Service]
    B --> C[Angular Signals]
    B --> D[Firebase Authentication]
    A --> E[Angular HttpClient]
    E --> F[Authentication Interceptor]
    F -->|Request with ID Token| G[NestJS API]
    G --> H[Firebase Auth Guard]
    H --> I[Firebase Admin SDK]
```

The backend is responsible for verifying authentication tokens and enforcing authorization rules.

Frontend route protection alone does not provide backend security.

### Authentication Scope

Currently implemented:

- Firebase SDK configuration.
- Firebase initialization.
- Reactive authentication state.
- Functional HTTP authentication interceptor.
- Automated authentication tests.
- Authentication initialization in the public deployment.

Pending:

- Adopter registration using Signal Forms.
- Login and logout user interface.
- User profile persistence.
- Email verification workflow.
- Password recovery.
- Protected frontend routes.
- Role-based navigation and access control.
- Full authentication flow integration through the Angular interface.

The current implementation establishes the authentication infrastructure, not a complete user-facing authentication system.

## Angular 22 Upgrade

The application was upgraded from Angular 21 to Angular 22 on December 16, 2026.

The upgrade was performed using the official Angular CLI migration tools.

Main changes:

- Angular updated to 22.3.3.
- Angular CLI updated to 22.3.2.
- TypeScript updated to 6.0.3.
- Framework dependencies updated.
- OnPush change detection adopted.
- Existing routes and component tests preserved.
- Production build validated.
- Dependency security audit completed.

Optional migrations for Karma, legacy application builders and library builders were not required.

## Code Scaffolding

Generate a new component:

```bash
npx ng generate component component-name
```

Generate a new service:

```bash
npx ng generate service service-name
```

Generate a functional interceptor:

```bash
npx ng generate interceptor interceptor-name --functional
```

Display available Angular CLI schematics:

```bash
npx ng generate --help
```

New components and services should follow the existing feature-based architecture.

## Testing

The frontend uses Vitest through Angular CLI.

Run all tests:

```bash
npm run test -- --watch=false
```

Run tests in watch mode:

```bash
npm run test
```

Run a specific test file:

```bash
npx ng test --watch=false --include="src/app/core/services/auth.spec.ts"
```

Run coverage:

```bash
npx ng test --watch=false --coverage
```

### TypeScript Validation

Validate application TypeScript configuration:

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Validate test TypeScript configuration:

```bash
npx tsc --noEmit -p tsconfig.spec.json
```

Both TypeScript configurations were successfully validated during the authentication milestone.

### Latest Test Results

Authentication infrastructure milestone - December 2026.

| Metric | Result |
| --- | --- |
| Total frontend tests | 61/61 |
| Test status | Passed |
| Production build | Successful |
| Application TypeScript validation | Successful |
| Test TypeScript validation | Successful |

### Previous Testing Milestones

| Milestone | Passed tests |
| --- | ---: |
| Angular 22 upgrade | 39/39 |
| Early deployment | 48/48 |
| Authentication infrastructure | 61/61 |

### Authentication Test Coverage

Authentication-related tests cover:

- Authentication service initialization.
- Reactive authentication state.
- Authenticated and unauthenticated states.
- Authentication initialization state in the Home component.
- HTTP token attachment.
- Requests without an authenticated user.
- Preservation of existing Authorization headers.
- Exclusion of external API requests.

Firebase dependencies are mocked in automated frontend tests where appropriate.

The frontend coverage percentage remains pending verification and documentation.

### Planned Testing Improvements

- Registration form validation tests.
- Business logic unit tests.
- Frontend integration tests.
- Frontend-to-backend integration tests.
- Gherkin acceptance scenarios.
- Coverage measurement and documentation.
- End-to-end testing.
- Accessibility testing.

## Production Build

```bash
npm run build
```

Build artifacts are generated in:

```text
dist/frontend/browser/
```

The production build was successfully validated after the Angular 22 upgrade, early deployment and authentication infrastructure integration.

## Deployment

Public frontend:

https://noi-roan.vercel.app

Vercel uses `frontend` as the project root.

The `vercel.json` file configures:

- Dependency installation.
- Production build.
- Output directory: `dist/frontend/browser`.
- SPA routing fallback to `/index.html`.

### Deployment Branch

The Vercel project deploys from the `develop` branch.

### Early Deployment Validation - December 17, 2026

- Public Home page successfully loaded.
- API and database connectivity validated.
- Public connectivity tested in Safari over mobile data.
- Direct navigation and reload at `/adoptar` validated.
- SPA routing fallback validated.

Brave reported `ERR_BLOCKED_BY_CLIENT`; the exact blocking rule was not established.

Render free-tier startup can delay the first backend request.

### Authentication Deployment Validation - December 23, 2026

- Authentication infrastructure integrated into `develop` through Pull Request #7.
- Vercel deployment completed successfully.
- Firebase initialization validated in the public frontend.
- Unauthenticated state correctly displayed.
- Frontend-to-backend and database connectivity validated.

Production Firebase authentication and the protected backend endpoint were also validated manually outside the Angular interface.

## Dependency Security

Run the dependency security audit:

```bash
npm audit
```

The frontend audit reported zero vulnerabilities on December 16 and December 17, 2026.

Dependency security should be reviewed regularly throughout project development.

## Current Status

### Completed

- [x] Angular application setup.
- [x] Feature-based architecture.
- [x] Initial routing.
- [x] Public, shelter and administrator layouts.
- [x] Lazy loading.
- [x] Angular 22 upgrade.
- [x] TypeScript 6 upgrade.
- [x] OnPush change detection.
- [x] Initial automated tests.
- [x] Production build validation.
- [x] Initial dependency security audit.
- [x] Early Vercel deployment and SPA route validation.
- [x] Public API and database connectivity validation.
- [x] Deployment from develop.
- [x] Firebase SDK configuration.
- [x] Firebase provider.
- [x] Authentication service using Signals.
- [x] Functional authentication interceptor.
- [x] Authentication state tests.
- [x] Authentication interceptor tests.
- [x] Public authentication initialization validation.

### Pending

- [ ] Adopter registration using Signal Forms.
- [ ] Login and logout interface.
- [ ] User profile integration.
- [ ] Email verification and password recovery.
- [ ] Route protection and role-based access.
- [ ] Design system and reusable UI components.
- [ ] Apply NOI's visual identity to the main screens.
- [ ] Business feature API integration.
- [ ] Animal catalog and filters.
- [ ] Favorites.
- [ ] Adoption requests.
- [ ] Shelter management.
- [ ] Administration.
- [ ] NOI Match.
- [ ] Interactive map and activity calendar.
- [ ] Dashboard and statistics.
- [ ] Responsive design and accessibility.
- [ ] Extended automated testing.
- [ ] Frontend coverage measurement.

## Next Priorities

Following mentor feedback, the next development priorities are:

1. Implement the adopter registration flow using Signal Forms.
2. Connect registration to Firebase Authentication and backend profile persistence.
3. Apply a recognizable NOI visual identity across the main screens.
4. Develop accessible and reusable UI components.
5. Complete business features end to end across Angular, NestJS and PostgreSQL.
6. Align the sitemap and pending product decisions with the agreed MVP.

## Documentation

- [Project documentation](../README.md)
- [Backend documentation](../backend/README.md)
- [Angular documentation](https://angular.dev/)
- [Angular CLI documentation](https://angular.dev/tools/cli)
- [Angular Signals](https://angular.dev/guide/signals)
- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [Vitest documentation](https://vitest.dev/)

## Author

Evelyn Merlo

IT Academy - Barcelona Activa