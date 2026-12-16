# NOI - Animal Adoption Platform

## Description

NOI is a web application designed to facilitate animal adoption and connect animal shelters with potential adopters.

The platform aims to promote responsible adoption, increase the visibility of animals in need and help adopters find a suitable companion.

This project is part of the final project of the Front-End Development specialization at IT Academy - Barcelona Activa.

## Project Status

Currently in development.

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

### Planned integrations

- Firebase Authentication
- Cloudinary
- Artificial intelligence for adoption recommendations
- Interactive map and activity calendar

## Prerequisites

- Node.js 24 LTS
- npm
- Angular CLI 21
- Git
- PostgreSQL database for database connectivity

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

## Running the application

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

## Testing

### Frontend

```bash
ng test --watch=false
```

### Backend

Unit tests:

```bash
npm run test
```

End-to-end tests:

```bash
npm run test:e2e
```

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
|   |-- package.json
|   `-- README.md
|-- .gitignore
`-- README.md
```

## Architecture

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
- **Prisma:** Provides the foundation for database access.

PostgreSQL is hosted on Supabase. Database connectivity has been verified through the Prisma CLI.

The integration between PrismaService and PostgreSQL is pending.

## Planned Features

- User registration, authentication and profile management.
- Animal catalog with search and filters.
- Animal detail pages.
- Favorites.
- Adoption requests.
- Shelter management.
- Shelter verification and administration.
- NOI Match: AI-assisted adoption recommendations.
- Interactive map.
- Informational activity calendar.
- Dashboard and statistics.

## Development Progress

### Completed

- Initial Angular application setup.
- GitHub repository and branching strategy.
- Feature-based frontend structure.
- Initial routing and page layouts.
- NestJS application setup.
- PostgreSQL database provisioning.
- Prisma configuration and CLI database connectivity.
- Initial Prisma module and service structure.
- Initial automated tests and build validation.

### Pending

- Database models and migrations.
- Prisma Client generation and service implementation.
- Frontend and backend integration.
- Authentication and authorization.
- Business functionalities.
- Responsive user interface and accessibility.
- Production deployment.

## Git Workflow

The project follows a simplified Git Flow strategy:

- `main`: Stable version of the application.
- `develop`: Integration branch for development.
- `feature/*`: Independent branches for new functionalities and development tasks.

Changes are integrated into `develop` through Pull Requests.

## Author

Evelyn Merlo

IT Academy - Barcelona Activa
