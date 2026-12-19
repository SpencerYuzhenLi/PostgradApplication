# Postgraduate Applications

A local application for managing postgraduate applications, programme information, deadlines, referees and reference submission statuses.

## Technology stack

- Frontend: React, TypeScript, Vite and TanStack Table
- Backend: Java 21, Spring Boot, Spring Data JPA and MapStruct
- Database: PostgreSQL 18
- Database migrations: Flyway
- Build tools: Maven and npm

## Project structure

```text
PostgradApplication/
├── backend/
│   ├── src/
│   └── pom.xml
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
├── .gitignore
└── README.md
```

## Local architecture

The application runs entirely on the local computer.

| Service | Address |
|---|---|
| React / Vite | http://127.0.0.1:5173 |
| Spring Boot | http://127.0.0.1:8080 |
| PostgreSQL | localhost:5432 |

Frontend API requests are forwarded to Spring Boot through the Vite proxy.

All services are restricted to local network interfaces. The application is intended for personal, local use and does not provide user authentication.

## Prerequisites

- Java 21
- Maven
- Node.js compatible with the installed Vite version
- npm
- PostgreSQL 18
- An existing application database or a valid database backup

IntelliJ IDEA and DataGrip may be used for development and database administration.

## Database configuration

The authoritative database is `postgrad_application_local`.

Configure the following environment variables in the Spring Boot run configuration:

| Variable | Value |
|---|---|
| PGHOST | localhost |
| PGPORT | 5432 |
| PGDATABASE | postgrad_application_local |
| PGUSER | postgres |
| PGPASSWORD | Local PostgreSQL password |

Do not commit database credentials to Git.

PostgreSQL should listen only on loopback interfaces and use SCRAM-SHA-256 password authentication.

Flyway manages database schema migrations. Hibernate validates the resulting schema rather than modifying it automatically.

The database was originally created manually before Flyway was introduced. Its migration history therefore starts with a baseline at version 1. An empty database cannot currently be initialised solely by running the existing Flyway migrations.

## Running the application

### 1. Start PostgreSQL

Ensure the local PostgreSQL service is running.

### 2. Start the backend

Run `PostgradApplication.java` through IntelliJ IDEA using the configured environment variables.

Alternatively, with the required environment variables configured in the current shell:

```powershell
cd backend
mvn spring-boot:run
```

### 3. Start the frontend

From the repository root:

```powershell
cd frontend
npm ci
npm run dev
```

Open http://127.0.0.1:5173 in a browser.

The frontend does not require an environment file.

## Building and checking the application

Backend:

```powershell
cd backend
mvn clean verify
```

Frontend:

```powershell
cd frontend
npm run build
npm run lint
```

To preview the compiled frontend, stop the development server and run:

```powershell
npm run preview
```

The backend must remain running for API requests to succeed.

## Database backups

Keep database backups outside the Git repository.

From PowerShell:

```powershell
$backupDir = "$HOME\PostgradApplicationBackups"

New-Item -ItemType Directory -Force -Path $backupDir

$timestamp = Get-Date -Format "yyyy-MM-dd_HHmmss"

pg_dump `
    -h localhost `
    -p 5432 `
    -U postgres `
    -d postgrad_application_local `
    -Fc `
    --no-owner `
    --no-privileges `
    -f "$backupDir\postgrad-$timestamp.dump" `
    -W
```

Check that the command exits successfully and inspect the archive with `pg_restore --list`.

Backups contain personal application data and should be stored securely.

## Database restoration

Stop Spring Boot before restoring a database.

Create a new, empty database rather than overwriting the existing authoritative database:

```powershell
createdb `
    -h localhost `
    -p 5432 `
    -U postgres `
    -W `
    postgrad_application_restored
```

Restore the selected backup:

```powershell
pg_restore `
    -h localhost `
    -p 5432 `
    -U postgres `
    -d postgrad_application_restored `
    --no-owner `
    --no-privileges `
    --single-transaction `
    --exit-on-error `
    -W `
    PATH_TO_BACKUP.dump
```

Replace `PATH_TO_BACKUP.dump` with the actual backup path.

Verify the restored data and Flyway migration history before changing the application's PGDATABASE environment variable.

## Database migration policy

- Never modify or delete previously applied Flyway migrations.
- Introduce schema changes through new versioned migrations.
- Back up the authoritative database before destructive schema changes.
- Verify database integrity after applying migrations.
- Git commits preserve source code, not database contents.

## Deployment

The application was previously deployed using Railway and GitHub Pages, with a separate referee-facing application.

The current architecture is local-only. The referee-facing application, access-link management and remote API authentication have been removed.