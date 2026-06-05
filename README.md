# Qubra V1

Qubra is a highly scalable, enterprise-grade educational platform featuring comprehensive testing, study materials, creator earnings, and progress tracking.

## Architecture

Qubra is built as a robust monorepo powered by Turborepo. It consists of the following workspaces:

- **`@qubra/api`**: The backend Next.js application handling the core business logic, webhooks, and database communication. Utilizes Prisma ORM, PostgreSQL, Redis, and RabbitMQ.
- **`@qubra/web`**: The Next.js frontend consumer application.
- **`@qubra/shared`**: Shared TypeScript utilities, DTOs, and schemas shared between the frontend and backend.

## Prerequisites

- Node.js >= 20
- Docker & Docker Compose

## Getting Started

1. **Clone the repository:**

   ```bash
   git clone <repository_url>
   cd qubra
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure the environment:**

   Copy the provided `.env.example` file to create your own local `.env`:

   ```bash
   cp .env.example .env
   ```

4. **Start the Infrastructure (Database, Redis, RabbitMQ):**

   ```bash
   docker compose -f docker-compose.dev.yml up -d postgres redis rabbitmq
   ```

5. **Run database migrations and generate the Prisma Client:**

   ```bash
   npx turbo run build --filter=@qubra/shared
   npx prisma generate --schema=qubra-api/prisma/schema.prisma
   npx prisma migrate deploy --schema=qubra-api/prisma/schema.prisma
   ```

6. **Start the development servers:**

   ```bash
   npm run dev
   ```

## Building for Production

To build the monorepo locally:

```bash
npx turbo run build
```

To run the entire platform in a production Docker environment:

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

## Testing

To run the Vitest unit test suite:
```bash
npm run test:unit
```

To run the Playwright End-to-End tests:
```bash
npm run test:e2e
```

## License

This project is **Closed Source** and proprietary. See the [LICENSE](./LICENSE) file for more details.
