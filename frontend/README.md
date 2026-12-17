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
| Vitest | 4.1.12 |

Additional technologies:

- SCSS
- Angular Router
- Angular Signals
- Angular HttpClient
- Vercel

## Installation

From the frontend directory:

```bash
npm install
```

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

## Architecture

The frontend follows a feature-based architecture with a clear separation of responsibilities.

```text
src/app/
|-- core/
|   |-- guards/
|   |-- interceptors/
|   |-- models/
|   `-- services/
|-- features/
|   |-- admin/
|   |-- adoption-requests/
|   |-- auth/
|   |-- cats/
|   |-- favorites/
|   |-- home/
|   |-- match/
|   |-- not-found/
|   |-- profile/
|   `-- shelter/
|-- layouts/
|   |-- admin-layout/
|   |-- public-layout/
|   `-- shelter-layout/
|-- shared/
|   |-- components/
|   |-- directives/
|   |-- pipes/
|   `-- utils/
|-- app.ts
|-- app.config.ts
`-- app.routes.ts
```

### Core

Global services, models, guards and interceptors.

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
- Signals for connection state, dependency injection with `inject()`, and template control flow with `@switch`.
- RxJS subscription cleanup with `takeUntilDestroyed`.
- HTTP requests using `provideHttpClient()` and a dedicated health service.

### Planned Practices

- Computed signals for derived state.
- Signal-based inputs and modern outputs.
- Functional guards and interceptors.
- Modern form APIs.
- Accessible and reusable UI components.
- Deferred loading where appropriate.

These practices will be introduced according to the requirements of each business feature.

## API Integration

`HealthService` sends a GET request to `/health/ready` through Angular HttpClient. The temporary Home page uses a signal to represent idle, loading, success and error states, prevents duplicate requests while loading and allows manual retry. The readiness endpoint checks database connectivity through NestJS and Prisma. This is a technical connectivity test, not a completed business feature.

### Environments

| Environment | API URL |
| --- | --- |
| Development | `http://localhost:3000` |
| Production | `https://noi-backend.onrender.com` |

Angular environment files are public build-time configuration; never put credentials in them. The backend CORS configuration must allow the frontend origin.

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

Display available Angular CLI schematics:

```bash
npx ng generate --help
```

New components should follow the existing feature-based architecture.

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

### Test Results

Baseline recorded on December 16, 2026.

| Metric | Result |
| --- | ---: |
| Test files | 21/21 |
| Total tests | 39/39 |
| Routing tests | 18/18 |

All existing tests passed after the Angular 22 upgrade.

Updated results recorded on December 17, 2026: 22/22 test files and 48/48 tests passed. New tests cover HTTP success and failure, Home connection states, retry and duplicate request prevention.

Run coverage with `npx ng test --watch=false --coverage`. The coverage percentage is not recorded here because the final report has not been verified.

### Planned Testing Improvements

- Business logic unit tests.
- Frontend integration tests.
- Frontend-to-backend integration tests.
- Gherkin acceptance scenarios.
- Review and document coverage results.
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

The production build was successfully validated after the Angular 22 upgrade.

## Early Deployment

Public frontend: https://noi-roan.vercel.app

Vercel uses `frontend` as the project root. The `vercel.json` file defines `npm ci`, `npm run build`, the output directory `dist/frontend/browser`, and a rewrite to `/index.html` for SPA navigation.

The deployment was validated on December 17, 2026: the public Home page loaded, the API and database connectivity check succeeded in Safari over mobile data, and direct navigation and reload at `/adoptar` worked. Brave reported `ERR_BLOCKED_BY_CLIENT`; the exact blocking rule was not established. Render free-tier startup can delay the first request.

The deployment branch must be switched to `develop` after the pull request is merged and verified, before deleting the temporary branch.

## Dependency Security

Run the dependency security audit:

```bash
npm audit
```

The frontend audit reported zero vulnerabilities on December 16 and December 17, 2026.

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
- [x] Dependency security audit.
- [x] Early Vercel deployment and SPA route validation.
- [x] Public API and database connectivity validation.

### Pending

- [ ] Switch deployment branch to develop and verify again.
- [ ] Design system and reusable UI components.
- [ ] Firebase Authentication.
- [ ] Route protection and role-based access.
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

## Next Priorities

Following mentor feedback, prioritize a recognizable NOI visual identity across the main screens, including typography, composition, imagery, navigation and accessible reusable components. Complete business features end to end across Angular, NestJS and PostgreSQL before expanding technical infrastructure. Align the sitemap and pending product decisions with the agreed MVP.

## Documentation

- [Project documentation](../README.md)
- [Backend documentation](../backend/README.md)
- [Angular documentation](https://angular.dev/)
- [Angular CLI documentation](https://angular.dev/tools/cli)
- [Angular Signals](https://angular.dev/guide/signals)
- [Vitest documentation](https://vitest.dev/)

## Author

Evelyn Merlo

IT Academy - Barcelona Activa
