This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Local PostgreSQL with Docker

The repository includes a Docker Compose service for the PostgreSQL database
used by Prisma. It uses PostgreSQL 18, a persistent named volume, and a health
check so the database is ready before it is used.

1. Copy the example environment file:

   ```bash
   cp .env.example .env
   ```

2. Start PostgreSQL:

   ```bash
   npm run db:start
   ```

3. Create the tables described by
   [`server/generated/schema.prisma`](server/generated/schema.prisma):

   ```bash
   npm run db:init
   ```

4. Start the application:

   ```bash
   npm run dev
   ```

The default local connection is
`postgresql://postgres:postgres@localhost:5432/fed_project`. Change the
`POSTGRES_*` values and `DATABASE_URL` together if you use different credentials
or a different port.

Useful database commands:

- `npm run db:status` shows the container state.
- `npm run db:stop` stops the container without deleting data.
- `npm run db:down` removes the container but keeps the named volume.
- `npm run db:reset` removes the container and all database data.

The existing `npm run create:db` script still initializes the legacy SQLite
database and does not use this PostgreSQL container. The Prisma-generated
database client is the PostgreSQL integration.

# Use of Artificial Intelligence

AI was used in this project for:

- Creation of the initial mockup data for the database.
- Creation of the Docker compose YAML file, README Docker documentation, database script creation in package.json and .env.example variables.
- Transforming SQLite DB creation to Prisma models.
- Transforming the previous seed generation to a version compatible with Prisma.
- Comics initial data loading and useEffect and state hooks inside ComicsProvider.
