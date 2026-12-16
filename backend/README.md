# NOI — Backend

REST API for NOI, an animal adoption platform developed as a final project at IT Academy — Barcelona Activa.

## Project status

In development — initial backend setup.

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

```bash
npm install
```

## Environment variables

Create a `.env` file using `.env.example` as a reference.

Configure `DATABASE_URL` with your PostgreSQL connection string.

Never commit environment variables or database credentials.

## Development server

```bash
npm run start:dev
```

The API runs at http://localhost:3000.

## Database configuration

Validate the Prisma schema:

```bash
npx prisma validate --config prisma7.config.ts
```

## Testing

Unit tests:

```bash
npm run test
```

End-to-end tests:

```bash
npm run test:e2e
```

## Build

```bash
npm run build
```

## Project structure

```text
backend/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── prisma/
│   │   ├── prisma.module.ts
│   │   ├── prisma.service.ts
│   │   └── prisma.service.spec.ts
│   ├── app.controller.ts
│   ├── app.controller.spec.ts
│   ├── app.module.ts
│   ├── app.service.ts
│   └── main.ts
├── test/
├── .env.example
├── prisma7.config.ts
└── package.json
```

## Current implementation

- NestJS application initialized.
- PostgreSQL database provisioned on Supabase.
- Prisma configured and database connectivity verified through the CLI.
- Prisma module and service structure created.
- Initial unit and end-to-end tests passing.

## Next steps

- Define database models and migrations.
- Generate Prisma Client.
- Implement database access through PrismaService.
- Implement authentication and authorization.
- Develop business features and REST endpoints.

## Author

Evelyn Merlo
