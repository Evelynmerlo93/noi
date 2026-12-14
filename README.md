# NOI – Animal Adoption Platform

## Description

NOI is a web application designed to facilitate animal adoption and connect animal shelters with potential adopters.

This project is part of the final project of the Front-End Development specialization at IT Academy – Barcelona Activa.

## Project Status

Currently in development.

## Technologies

### Frontend

- Angular 21
- TypeScript
- SCSS
- Angular Router
- Vitest

### Planned technologies

- NestJS
- PostgreSQL
- Prisma ORM
- Firebase Authentication
- Cloudinary

## Prerequisites

- Node.js 24 LTS
- npm
- Angular CLI 21
- Git

## Installation

Clone the repository:

```bash
git clone https://github.com/Evelynmerlo93/noi.git
```

Navigate to the frontend directory:

```bash
cd noi/frontend
```

Install dependencies:

```bash
npm install
```

## Running the application

```bash
ng serve
```

Open the application at:

http://localhost:4200/

## Testing

Run the unit tests:

```bash
ng test --watch=false
```

## Project Structure

The frontend follows a feature-based architecture to ensure scalability, maintainability and separation of responsibilities.

```text
noi/
├── frontend/
│   └── src/
│       └── app/
│           ├── core/
│           │   ├── guards/
│           │   ├── interceptors/
│           │   ├── models/
│           │   └── services/
│           ├── features/
│           │   ├── admin/
│           │   ├── adoption-requests/
│           │   ├── auth/
│           │   ├── cats/
│           │   ├── favorites/
│           │   ├── home/
│           │   ├── match/
│           │   ├── profile/
│           │   └── shelter/
│           ├── layouts/
│           │   ├── admin-layout/
│           │   ├── public-layout/
│           │   └── shelter-layout/
│           └── shared/
│               ├── components/
│               ├── directives/
│               ├── pipes/
│               └── utils/
├── .gitignore
└── README.md
```

### Architecture

- **Core:** Global services, guards, interceptors and models.
- **Features:** Business functionalities organized by domain.
- **Layouts:** Common page structures for different user roles.
- **Shared:** Reusable components, directives, pipes and utility functions.

The backend directory will be added during the backend setup phase.

## Git Workflow

The project follows a simplified Git Flow strategy:

- `main`: Stable version of the application.
- `develop`: Integration branch for development.
- `feature/*`: Independent branches for new functionalities and development tasks.

## Author

Evelyn Merlo

IT Academy – Barcelona Activa