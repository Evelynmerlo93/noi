# NOI - Frontend

## Overview

The NOI frontend is an Angular single-page application designed to connect potential adopters with animal shelters and promote responsible animal adoption.

This application is part of the NOI final project developed at IT Academy - Barcelona Activa.

The first business functionality, adopter registration with email verification, has been implemented and validated locally in the `feature/hu-02-1-register` branch.

The registration interface integrates Angular Signal Forms, Firebase Authentication and the NestJS REST API.

The functionality remains pending final review and integration into `develop`.

## Technology Stack

| Technology | Version |
| --- | --- |
| Angular | 22.3.3 |
| Angular CLI | 22.3.2 |
| TypeScript | 6.0.3 |
| Node.js | 24.24.0 |
| RxJS | 7.8.2 |
| Firebase SDK | 13.5.1 |
| Vitest | 4.1.12 |

Additional technologies:

- SCSS.
- CSS Grid and Flexbox.
- Angular Router.
- Angular Signals.
- Angular Signal Forms.
- Angular HttpClient.
- Firebase Authentication.
- Fontsource variable fonts.
- Vercel.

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

The local NestJS backend must be running at http://localhost:3000 to validate API connectivity and complete the registration functionality.

The adopter registration page is available at:

http://localhost:4200/auth

## Architecture

The frontend follows a feature-based architecture with a clear separation of responsibilities.

```text
frontend/
|-- public/
|   `-- images/
|       `-- noi-logo.svg
|-- src/
|   |-- app/
|   |   |-- core/
|   |   |   |-- guards/
|   |   |   |-- interceptors/
|   |   |   |-- models/
|   |   |   |-- providers/
|   |   |   `-- services/
|   |   |-- features/
|   |   |   |-- admin/
|   |   |   |-- adoption-requests/
|   |   |   |-- auth/
|   |   |   |-- cats/
|   |   |   |-- favorites/
|   |   |   |-- home/
|   |   |   |-- match/
|   |   |   |-- not-found/
|   |   |   |-- profile/
|   |   |   `-- shelter/
|   |   |-- layouts/
|   |   |   |-- admin-layout/
|   |   |   |-- public-layout/
|   |   |   `-- shelter-layout/
|   |   |-- shared/
|   |   |   |-- components/
|   |   |   |-- directives/
|   |   |   |-- pipes/
|   |   |   `-- utils/
|   |   |-- app.ts
|   |   |-- app.config.ts
|   |   `-- app.routes.ts
|   |-- environments/
|   |   |-- environment.ts
|   |   |-- environment.development.ts
|   |   `-- firebase.config.ts
|   `-- styles.scss
|-- angular.json
|-- package.json
|-- vercel.json
`-- README.md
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
- Signals for connectivity, authentication and registration states.
- Signal Forms for adopter registration.
- Dependency injection using `inject()`.
- Modern template control flow using `@if`, `@for` and `@switch`.
- RxJS subscription cleanup with `takeUntilDestroyed` where appropriate.
- HTTP requests using `provideHttpClient()`.
- Dependency injection for Firebase Authentication.
- Functional HTTP authentication interceptor.
- Reactive form validation.
- Separation between presentation, authentication and business-flow orchestration.

### Planned Practices

- Computed signals for derived state where appropriate.
- Signal-based inputs and modern outputs.
- Functional route guards.
- Accessible and reusable UI components.
- Deferred loading where appropriate.

These practices will be introduced according to the requirements of each business feature.

### Forms Strategy

Signal Forms is used for adopter registration.

This decision is aligned with the project's Angular 22 architecture and its use of Signals for reactive state management.

The registration form uses a signal as its data model and defines validation rules through the Angular Signal Forms API.

Form validation, submission state and error messages are connected to the reactive form state.

## API Integration

`HealthService` sends a GET request to `/health/ready` through Angular HttpClient.

The temporary Home page uses a signal to represent idle, loading, success and error states, prevents duplicate requests while loading and allows manual retry.

The readiness endpoint checks database connectivity through NestJS and Prisma.

This is a technical connectivity test, not a completed business feature.

`RegistrationService` integrates the adopter registration flow with Firebase Authentication and the NestJS registration endpoint.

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

### Authentication and Registration Files

| File | Responsibility |
| --- | --- |
| `src/environments/firebase.config.ts` | Firebase web application configuration |
| `src/app/core/providers/firebase.provider.ts` | Firebase initialization and dependency injection |
| `src/app/core/services/auth.ts` | Reactive authentication state and Firebase authentication operations |
| `src/app/core/services/auth.spec.ts` | Authentication service tests |
| `src/app/core/services/registration.ts` | Registration business-flow orchestration |
| `src/app/core/services/registration.spec.ts` | Registration service tests |
| `src/app/core/interceptors/auth-interceptor.ts` | Attaches Firebase ID tokens to API requests |
| `src/app/app.config.ts` | Angular application and interceptor configuration |
| `src/app/features/auth/pages/auth/auth.ts` | Registration page and Signal Forms |
| `src/app/features/auth/pages/auth/auth.html` | Registration and confirmation templates |
| `src/app/features/auth/pages/auth/auth.scss` | Registration component styles |
| `src/app/features/auth/pages/auth/auth.spec.ts` | Registration component tests |

### Firebase Configuration

The Firebase web configuration is shared by the development and production Angular environments.

Firebase web configuration is public client-side configuration.

Firebase Admin credentials, service account private keys and database credentials must never be included in the frontend.

### AuthService

The authentication service uses Angular Signals to expose reactive authentication state.

Its responsibilities include:

- Observing Firebase authentication state.
- Exposing the current authenticated user.
- Exposing the authentication initialization state.
- Creating Firebase accounts using email and password.
- Requesting email verification.
- Releasing the authentication state subscription when the service is destroyed.

The authentication state is exposed through readonly signals.

`onAuthStateChanged` synchronizes the Firebase authentication state with Angular.

`DestroyRef` is used to register the subscription cleanup.

The temporary Home page displays:

- Authentication initialization state.
- Unauthenticated state.
- Authenticated state.

### HTTP Authentication Interceptor

The functional interceptor is responsible for:

- Obtaining the current Firebase user's ID token when available.
- Attaching the token to requests directed to the NOI backend.
- Preserving existing Authorization headers.
- Excluding requests directed to external services.
- Allowing public API requests without a token when the user is unauthenticated.

The token is transmitted using the HTTP Authorization header with the Bearer scheme.

The registration service obtains the ID token directly from the Firebase user returned by the account creation operation.

It explicitly supplies the Authorization header for the registration request.

The interceptor preserves this header.

This avoids relying exclusively on the timing of the authentication state observer immediately after account creation.

### Authentication Architecture

```mermaid
flowchart TD
    A[Angular Component] --> B[AuthService]
    B --> C[Angular Signals]
    B --> D[Firebase Authentication]
    A --> R[RegistrationService]
    R --> B
    R --> E[Angular HttpClient]
    E --> F[Authentication Interceptor]
    F -->|Request with ID Token| G[NestJS API]
    G --> H[Firebase Auth Guard]
    H --> I[Firebase Admin SDK]
```

The backend is responsible for verifying authentication tokens and enforcing authorization rules.

Frontend route protection alone does not provide backend security.

## Adopter Registration - HU-02.1

### Overview

The first NOI business functionality allows potential adopters to create an account and application profile and request email verification.

Route:

```text
/auth
```

The registration page is implemented as a standalone Angular component using OnPush change detection.

### Registration Responsibilities

| Component or Service | Responsibility |
| --- | --- |
| Auth component | Form state, validation and user interaction |
| AuthService | Firebase identity and authentication operations |
| RegistrationService | Coordination of the registration workflow |
| HTTP interceptor | Authentication token attachment for API requests |
| NestJS API | Trusted identity verification and business rules |
| PostgreSQL | Application profile persistence |
| Firebase Authentication | Account credentials and email verification |

The frontend does not access the PostgreSQL database directly.

### Signal Forms

The registration form is implemented using:

```typescript
@angular/forms/signals
```

The form model is represented by a writable Angular signal.

It contains the following fields:

- `firstName`
- `lastName`
- `locality`
- `email`
- `password`
- `confirmPassword`
- `acceptTerms`

The form schema defines validation rules for the model.

The `FormField` directive connects the template inputs to the corresponding form fields.

Validation errors and submission state are accessed through the form field signals.

### Form Validation

| Field | Validation |
| --- | --- |
| First name | Required, non-blank, maximum 80 characters |
| Last name | Required, non-blank, maximum 80 characters |
| Locality | Required, non-blank, maximum 100 characters |
| Email | Required, valid email format |
| Password | Required, minimum 12 characters |
| Confirm password | Required, must match the password |
| Terms and conditions | Must be accepted |

The minimum password length reflects the configured Firebase password requirement.

Firebase Authentication remains responsible for enforcing its password policy.

The frontend validation improves the user experience but does not replace backend validation.

### Registration State

The component uses signals to manage:

- Registration form data.
- Registration result.
- Error messages.
- Verification email retry state.

Signal Forms provides validation and submission state.

The form submission is prevented while:

- Authentication is initializing.
- A registration submission is already in progress.
- A registration result has already been returned.

The password and password confirmation are cleared from the form model after successful registration.

### RegistrationService

RegistrationService coordinates the operations required to complete the registration flow.

Its responsibilities include:

- Normalizing registration data.
- Checking whether authentication is initializing.
- Checking terms acceptance.
- Creating or reusing a compatible Firebase account.
- Rejecting registration when another account is authenticated.
- Obtaining a Firebase ID token.
- Sending the authenticated registration request to the backend.
- Requesting email verification when appropriate.
- Returning the application profile and verification result.
- Supporting retries after recoverable registration failures.

### Registration Workflow

```mermaid
sequenceDiagram
    actor U as Adopter
    participant A as Auth Component
    participant R as RegistrationService
    participant F as Firebase Auth
    participant N as NestJS API

    U->>A: Complete registration form
    A->>A: Validate Signal Form
    A->>R: Submit registration data
    R->>F: Create or reuse account
    F-->>R: Firebase user
    R->>F: Obtain ID token
    F-->>R: ID token
    R->>N: POST /auth/register/adopter
    N-->>R: Persisted adopter profile
    R->>F: Request email verification
    F-->>R: Verification request result
    R-->>A: Registration result
    A-->>U: Display confirmation
```

### Backend Integration

RegistrationService sends an authenticated request to:

```http
POST /auth/register/adopter
Authorization: Bearer <Firebase ID token>
Content-Type: application/json
```

Example request:

```json
{
  "firstName": "Test",
  "lastName": "Adopter",
  "locality": "Barcelona",
  "acceptTerms": true
}
```

The Firebase UID, email, password and user role are not included in the backend registration request body.

The password is sent to Firebase Authentication for account creation, not to the NOI REST API.

The backend obtains the Firebase identity from the verified ID token and assigns the `ADOPTER` role.

The backend returns the persisted application profile.

### Email Verification

After successful profile persistence, the frontend requests a verification email through Firebase Authentication when the Firebase email is not already verified.

The registration result distinguishes the following verification states:

| Status | Meaning |
| --- | --- |
| `sent` | Verification email request completed successfully |
| `failed` | Verification email request failed |
| `already-verified` | The Firebase user's email is already verified |

The registration confirmation informs the user about the current verification state.

When appropriate, the user can request another verification email.

The resend action prevents concurrent requests and checks that the current authenticated session corresponds to the registered profile.

Failure to send the verification email does not invalidate the persisted profile.

A successful email request does not, by itself, guarantee delivery to the inbox.

### Error Handling

The registration interface handles:

- Required field validation errors.
- Invalid email format.
- Invalid password length.
- Password confirmation mismatch.
- Missing terms acceptance.
- Firebase email already in use errors.
- Firebase password policy errors.
- Firebase network errors.
- Excessive authentication requests.
- Backend registration errors.
- Existing account conflicts.
- Missing or incompatible authenticated sessions.
- Verification email request failures.

Error messages are displayed in Spanish.

The component uses reactive error state and appropriate form feedback to inform the user.

### Retry Behavior

If Firebase account creation succeeds but backend profile creation fails, the Firebase account may already exist.

The registration service supports retrying with the same compatible authenticated account instead of creating another Firebase account.

The backend also prevents duplicate application profiles through its registration logic and database constraints.

Firebase account creation and PostgreSQL profile creation are separate operations and are not part of a single database transaction.

Complete recovery after losing the authenticated session remains pending.

### Manual Validation

The complete local registration flow was manually validated on December 23, 2026.

Verified results:

- Registration form displayed correctly.
- Angular Signal Forms validation executed.
- Firebase account created.
- Firebase ID token accepted by NestJS.
- Application profile persisted in PostgreSQL.
- `ADOPTER` role assigned by the backend.
- Verification email received.
- Email verification completed through the Firebase verification link.

The verification email was initially delivered to the spam folder.

The interface includes a reminder to check the spam folder and a verification email resend action.

### Current Limitations

- Registration is available for adopters.
- Registration has not yet been integrated into the public deployment.
- Login and logout interfaces remain pending.
- Password recovery remains pending.
- Profile management remains pending.
- Verification status is not automatically refreshed after the external verification link is opened.
- Complete registration recovery after session loss remains pending.
- Terms acceptance is required but its version and timestamp are not yet persisted.
- Final terms and privacy content remain pending.
- Complete frontend route protection and backend role-based authorization remain pending.
- Comprehensive accessibility testing remains pending.

## Visual Identity

The initial NOI visual identity has been applied to the registration interface.

### Brand

NOI aims to communicate proximity, empathy, trust and companionship.

The original logo incorporates organic shapes and a cat-inspired visual identity.

The current slogan is:

> La vida es mejor compartida.

The original logo is available at:

```text
public/images/noi-logo.svg
```

The supplied SVG contains an embedded raster image.

### Color Palette

| Color | Hexadecimal | Purpose |
| --- | --- | --- |
| Dark purple | `#453560` | Primary brand color |
| Sage green | `#BBCE9F` | Secondary brand color |
| Warm ivory | `#FAF9F6` | Application background |
| White | `#FFFFFF` | Content surfaces |
| Lavender | `#EDE7F7` | Optional secondary detail |
| Peach | `#F2C18D` | Optional accent |
| Dark neutral | `#292532` | Main text |
| Muted neutral | `#706B78` | Secondary text |
| Border neutral | `#DCD8E2` | Form and surface borders |
| Error red | `#B33A3A` | Validation and error messages |
| Success green | `#2B533E` | Success states |

The original logo and its main purple and green colors define the established brand identity.

Additional colors and interface styling remain subject to design iteration.

### Typography

| Typeface | Purpose |
| --- | --- |
| Bricolage Grotesque | Headings and brand typography |
| DM Sans | Body text, forms and buttons |

The typefaces are installed through Fontsource:

```text
@fontsource-variable/bricolage-grotesque
@fontsource-variable/dm-sans
```

Both typefaces are bundled locally in WOFF2 format.

This avoids requiring an external font service during application use.

### Styling Architecture

The frontend uses SCSS with global CSS custom properties.

Global design tokens are defined in:

```text
src/styles.scss
```

These tokens centralize:

- Brand colors.
- Neutral colors.
- Semantic colors.
- Font families.
- Border radius values.

Example:

```scss
:root {
    --color-primary: #453560;
    --color-secondary: #BBCE9F;
    --color-background: #FAF9F6;
    --color-surface: #FFFFFF;

    --font-heading: 'Bricolage Grotesque Variable', sans-serif;
    --font-body: 'DM Sans Variable', sans-serif;

    --radius-sm: 8px;
    --radius-md: 16px;
    --radius-lg: 24px;
    --radius-full: 999px;
}
```

Component-specific styles are defined in the corresponding SCSS files.

This approach supports consistency and maintainability without introducing an additional UI framework.

The registration form provides the initial foundation for a reusable design system.

### Responsive Design

The registration interface follows a mobile-first approach.

| Viewport | Layout |
| --- | --- |
| Mobile | Single-column registration form with logo |
| Tablet, from 768px | Wider registration layout and paired name fields |
| Desktop, from 1024px | Two-column brand and registration layout |

CSS Grid is used for the main registration layout and form field organization.

Flexbox is used for vertical and horizontal alignment within individual interface sections.

The registration interface was visually validated in desktop and mobile browser views, including a simulated 440px mobile viewport.

### Accessibility Considerations

The initial implementation includes:

- Associated form labels.
- Appropriate input types.
- Input autocomplete attributes.
- Password requirement information.
- Error messages.
- Live registration confirmation messages.
- Visible keyboard focus styles.
- Disabled states during applicable asynchronous operations.
- Reduced-motion preference support.
- Alternative text for the logo.

Semantic HTML is preferred where appropriate.

Generic containers are used only when a more suitable semantic element is not required.

Comprehensive keyboard, screen reader and accessibility testing remains pending.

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
npx ng test --watch=false
```

Run tests in watch mode:

```bash
npm run test
```

Run authentication service tests:

```bash
npx ng test --watch=false --include="src/app/core/services/auth.spec.ts"
```

Run registration service tests:

```bash
npx ng test --watch=false --include="src/app/core/services/registration.spec.ts"
```

Run registration component tests:

```bash
npx ng test --watch=false --include="src/app/features/auth/pages/auth/auth.spec.ts"
```

Run coverage:

```bash
npx ng test --watch=false --coverage
```

Angular CLI initializes the Angular testing environment required by Angular TestBed.

Running Angular component tests directly through Vitest without the required Angular initialization may fail.

### TypeScript Validation

Validate application TypeScript configuration:

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Validate test TypeScript configuration:

```bash
npx tsc --noEmit -p tsconfig.spec.json
```

Both TypeScript configurations were successfully validated during the authentication infrastructure milestone.

Application TypeScript validation and Angular build validation were also completed during adopter registration development.

### Latest Test Results

Adopter registration and initial visual identity milestone - December 23, 2026.

| Metric | Result |
| --- | --- |
| Test files | 25/25 |
| Total frontend tests | 97/97 |
| Test status | Passed |
| Production build | Successful |
| Responsive browser validation | Completed |
| Local registration validation | Successful |

### Previous Testing Milestones

| Milestone | Passed tests |
| --- | ---: |
| Angular 22 upgrade | 39/39 |
| Early deployment | 48/48 |
| Authentication infrastructure | 61/61 |
| Adopter registration | 97/97 |

These results represent separate milestones, not cumulative test counts.

### Authentication Service Tests

The authentication service has 9 tests covering:

- Initial authentication state.
- Reactive authenticated state.
- Reactive unauthenticated state.
- Subscription cleanup.
- Firebase account creation.
- Account creation errors.
- Verification email requests.
- Already verified email handling.
- Verification email errors.

### Registration Service Tests

The registration service has 11 tests covering:

- Successful registration and verification email request.
- Registration data normalization.
- Reuse of a compatible authenticated account.
- Rejection of another authenticated account.
- Terms acceptance requirements.
- Authentication initialization state.
- Firebase account creation errors.
- ID token errors.
- Retry after backend registration failure.
- Already verified accounts.
- Application profile preservation when email verification fails.

### Registration Component Tests

The registration component has 21 tests covering:

- Component creation and form rendering.
- Reactive form model updates.
- Required field validation.
- Whitespace validation.
- Invalid email format.
- Password length validation.
- Password confirmation mismatch.
- Terms acceptance.
- Acceptance of a password with exactly 12 characters.
- Successful form submission.
- User-facing error messages.
- Firebase password policy errors.
- Authentication initialization state.
- Verification email retry and resend.
- Verification email error handling.
- Missing authenticated session.

### Routing and Interceptor Tests

Routing tests validate public, adopter, shelter and administrator routes, redirects and the not-found page.

Authentication interceptor tests validate:

- HTTP token attachment.
- Requests without an authenticated user.
- Preservation of existing Authorization headers.
- Exclusion of external API requests.

Firebase and API dependencies are mocked in automated frontend tests where appropriate.

The real registration flow was also validated manually using Firebase Authentication, the NestJS backend and PostgreSQL.

### Planned Testing Improvements

- Gherkin acceptance scenarios linked to registration business rules.
- Extended business logic tests.
- Frontend integration tests.
- Frontend-to-backend automated integration tests.
- Frontend coverage measurement and documentation.
- Browser-based end-to-end testing.
- Comprehensive accessibility testing.

The frontend coverage percentage remains pending verification and documentation.

## Production Build

```bash
npm run build
```

Alternatively:

```bash
npx ng build
```

Build artifacts are generated in:

```text
dist/frontend/browser/
```

The production build was successfully validated following adopter registration implementation and visual identity integration.

### Build Results - December 23, 2026

| Metric | Result |
| --- | ---: |
| Initial JavaScript and CSS bundle | 384.76 kB |
| Estimated initial transfer size | 100.09 kB |
| Lazy-loaded registration chunk | 69.91 kB |
| Build status | Successful |

These initial bundle measurements do not represent the complete loaded page size, including fonts, images and subsequent network requests.

### Asset Validation

The production build includes:

- Original NOI logo.
- Bricolage Grotesque WOFF2 font files.
- DM Sans WOFF2 font files.

The registration route remains lazy loaded.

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

The current adopter registration functionality is implemented in:

```text
feature/hu-02-1-register
```

It remains pending integration and public deployment validation.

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

The frontend dependency audit reported zero known vulnerabilities on December 23, 2026, following the installation of the local typography dependencies.

Dependency security should be reviewed regularly throughout project development.

A successful npm audit does not guarantee that the application is free of security issues.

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
- [x] Adopter registration using Signal Forms.
- [x] Registration form validation.
- [x] Firebase account creation.
- [x] Registration service orchestration.
- [x] Backend application profile integration.
- [x] Email verification workflow.
- [x] Verification email resend action.
- [x] Registration error handling.
- [x] Reactive form and submission state.
- [x] Registration service and component tests.
- [x] Initial NOI visual identity.
- [x] Original logo integration.
- [x] Locally bundled variable fonts.
- [x] Global design tokens.
- [x] Mobile-first responsive registration layout.
- [x] Desktop and mobile browser layout validation.
- [x] Real local registration validation.
- [x] Production build and asset validation.
- [x] Frontend regression testing after registration implementation.

### Pending

- [ ] Final review and integration of HU-02.1 into develop.
- [ ] Public registration deployment validation.
- [ ] Login and logout interface.
- [ ] User profile management.
- [ ] Password recovery.
- [ ] Automatic email verification status synchronization.
- [ ] Complete registration recovery after session loss.
- [ ] Final terms and privacy content.
- [ ] Route protection and role-based access.
- [ ] Reusable design system components.
- [ ] Apply NOI's visual identity to the remaining screens.
- [ ] Additional business feature API integration.
- [ ] Animal catalog and filters.
- [ ] Favorites.
- [ ] Adoption requests.
- [ ] Shelter management.
- [ ] Administration.
- [ ] NOI Match.
- [ ] Interactive map and activity calendar.
- [ ] Dashboard and statistics.
- [ ] Comprehensive accessibility testing.
- [ ] Gherkin acceptance scenarios.
- [ ] Extended automated testing.
- [ ] Frontend coverage measurement.

## Next Priorities

Following mentor feedback, the next development priorities are:

1. Complete documentation, acceptance scenarios and mentor review for adopter registration.
2. Integrate and validate registration in the public deployment.
3. Implement login, logout and email verification status handling.
4. Implement protected routes and role-based navigation with corresponding backend authorization.
5. Apply NOI's visual identity consistently to the main screens.
6. Develop accessible and reusable UI components.
7. Complete additional business features end to end across Angular, NestJS and PostgreSQL.
8. Align the sitemap and pending product decisions with the agreed MVP.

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