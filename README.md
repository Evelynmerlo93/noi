# NOI - Animal Adoption Platform

## Description

NOI is a web application designed to facilitate animal adoption and connect animal shelters with potential adopters.

The platform aims to promote responsible adoption, increase the visibility of animals in need and help adopters find a suitable companion.

This project is part of the final project of the Front-End Development specialization at IT Academy - Barcelona Activa.

## Project Status

Currently in development.

The initial frontend architecture, backend foundation and database persistence have been implemented.

## Technologies

### Frontend

- Angular 21
- TypeScript
- SCSS
- Angular Router
- Vitest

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

### Planned Integrations

- Firebase Authentication
- Cloudinary
- Artificial intelligence for adoption recommendations
- Interactive map and activity calendar

## Prerequisites

- Node.js 24 LTS
- npm
- Angular CLI 21
- Git
- PostgreSQL database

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

Create a `.env` file using `backend/.env.example` as a reference and configure the `DATABASE_URL` variable.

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
ng serve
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

### Backend

The backend follows a modular architecture using NestJS.

- **Modules:** Organize application functionalities.
- **Controllers:** Handle HTTP requests.
- **Services:** Manage business logic.
- **Prisma:** Provides type-safe database access.
- **PostgreSQL:** Stores application data and enforces database integrity.
- **Supabase:** Provides managed PostgreSQL hosting.

PrismaService manages the connection between NestJS and PostgreSQL.

### Planned Communication Flow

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

The backend-to-database connection is implemented. Frontend-to-backend integration and authentication are planned for subsequent development stages.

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

Authentication and role-based authorization remain pending.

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
ng test --watch=false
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

## Build

Frontend:

```bash
ng build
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
|   |-- angular.json
|   `-- package.json
|-- backend/
|   |-- prisma/
|   |   |-- migrations/
|   |   `-- schema.prisma
|   |-- src/
|   |   |-- prisma/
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

### Pending

- [ ] Early deployment validation.
- [ ] Angular version and modern API review.
- [ ] Authentication and authorization.
- [ ] Frontend and backend integration.
- [ ] Business functionalities.
- [ ] Responsive user interface and accessibility.
- [ ] Gherkin scenarios and extended testing.
- [ ] Final documentation and technical presentation.
- [ ] Production deployment.

## Git Workflow

The project follows a simplified Git Flow strategy:

- `main`: Stable version of the application.
- `develop`: Integration branch for development.
- `feature/*`: Independent branches for new functionalities and development tasks.

Changes are integrated into `develop` through Pull Requests.

## Author

Evelyn Merlo

IT Academy - Barcelona Activa
