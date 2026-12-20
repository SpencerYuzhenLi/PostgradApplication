# Postgraduate Applications

A local application for managing postgraduate applications, programme preferences, programme information, deadlines, referees and reference submission statuses.

The application supports both standalone everyday use through a Windows desktop launcher and a separate development workflow.

## Technology stack

- Frontend: React, TypeScript, Vite and TanStack Table
- Backend: Java 21 (compilation target), Spring Boot, Spring Data JPA and MapStruct
- Database: PostgreSQL 18
- Database migrations: Flyway
- Build tools: Maven and npm
- Desktop integration: Windows PowerShell and Windows file associations
- Credential protection: Windows Data Protection API (DPAPI)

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
├── scripts/
│   ├── icons/
│   │   ├── start.ico
│   │   └── stop.ico
│   ├── AppProcess.ps1
│   ├── Install-App.ps1
│   ├── Launch-App.ps1
│   ├── Start-App.ps1
│   ├── Stop-App.ps1
│   ├── Register-DesktopLauncher.ps1
│   └── Unregister-DesktopLauncher.ps1
├── .gitignore
└── README.md
```

## Programme management

### Programme preference tiers

Each programme may be assigned a personal preference tier.

| Tier | Intended preference |
|---|---|
| S | Exceptional |
| A | Highly preferred |
| B | Preferred |
| C | Alternative |
| D | Low preference |

Tier may also be left unspecified.

Preference tiers are independent of institutional rankings, application status and archive state. Archiving or unarchiving a programme preserves its assigned tier.

Tier can be assigned, changed or cleared through the ordinary Add Programme and Edit Programme forms.

The programme table supports sorting and multi-select filtering by tier. Ascending tier sorting follows the order S, A, B, C, D, with unspecified tiers appearing last in both sorting directions.

The Tier column is visible by default and can be hidden through the View menu.

### Application statuses

The following application statuses are supported:

- Considering
- Preparing
- Submitted
- Shortlisted
- Waitlisted
- Accepted
- Rejected

Application status may also be left unspecified.

### Programme table ordering

The natural ordering of programmes is alphabetical by programme short name.

When no explicit sorting rule is active, programmes appear in their natural alphabetical order and all column headers display neutral sorting indicators.

Explicit column sorting overrides the natural ordering. Clearing sorting restores alphabetical order.

Tier sorting follows the defined preference hierarchy rather than alphabetical order.

Status sorting follows the application workflow:

Considering → Preparing → Submitted → Shortlisted → Waitlisted → Accepted → Rejected.

Unspecified tiers and statuses appear last in both ascending and descending sorting directions.

Explicit sorting preferences are retained in local storage.

### Programme archiving

Programmes can be archived independently of their application status.

Archiving preserves all programme information, application statuses, deadlines, links, notes, referee assignments and reference submission statuses.

New programmes are active by default.

To archive or unarchive a programme, open its Edit Programme modal and select Archive or Unarchive. Both operations require confirmation and do not save unrelated form changes.

The View menu provides three programme visibility options:

- Active only
- Archived only
- All programmes

Active only is the default for a fresh browser session.

Archive visibility operates independently of search, column filters, sorting and column visibility.

The programme details panel displays whether the selected programme is active or archived.

### Programme details panel

The programme details panel provides a comprehensive overview of the selected programme, independently of the programme table's column visibility settings.

The identity header displays the institution name, programme name, preference tier, application status and archive state.

Unspecified tiers and application statuses are omitted. The separator between tier and status appears only when both are specified.

The remaining information is organised into the following sections:

1. Programme Information
2. Rankings
3. Application
4. Requirements
5. References
6. Referees
7. Finance
8. More Information
9. Notes
10. Referee Notes

Programme Information includes region, country, degree and programme length. Full location names are used regardless of the table's location display preference.

Rankings are displayed in a compact four-column table covering QS, US News, THE and ARWU. All four columns remain visible whenever at least one ranking is specified. Unspecified rankings are represented by an em dash.

Other unspecified detail values are generally omitted, and sections without relevant information are hidden.

Assigned referees are displayed alphabetically by name.

### Referee tracking

Reference assignments are separated into active and archived categories according to the associated programme's archived state.

The referee table displays separate submitted / assigned counts for active and archived references.

The referee details panel displays separate Active References and Archived References sections. The archived section is omitted when there are no archived assignments.

Within each section, references are sorted by submission status, deadline and programme short name, with outstanding references appearing first.

Archiving or unarchiving a programme moves its reference assignments between categories without changing their submission statuses.

Referee tracking is independent of the programme table's archive visibility setting.

## Local architecture

The application runs entirely on the local computer.

### Standalone mode

The compiled React frontend is bundled into an executable Spring Boot JAR. Spring Boot serves both the frontend and REST API.

| Service | Address |
|---|---|
| Application and REST API | http://127.0.0.1:8080 |
| PostgreSQL | localhost:5432 |

Neither IntelliJ IDEA nor a Vite development server is required during everyday use.

### Development mode

| Service | Address |
|---|---|
| React / Vite | http://127.0.0.1:5173 |
| Spring Boot | http://127.0.0.1:8080 |
| PostgreSQL | localhost:5432 |

Frontend API requests are forwarded to Spring Boot through the Vite proxy.

Both modes use the same authoritative PostgreSQL database. They cannot run simultaneously because their backend instances use the same port.

All services should be restricted to loopback interfaces. The application is intended for personal, local use and does not provide general user authentication.

Local API protection rejects cross-site requests and unexpected browser origins. Manual shutdown additionally requires a private shutdown token.

## Prerequisites

### Standalone runtime

- Windows
- Compatible Java runtime, version 21 or later
- PostgreSQL 18
- Windows PowerShell
- An existing application database or a valid database backup

### Development and building

- Compatible JDK
- Maven
- Node.js compatible with the installed Vite version
- npm

IntelliJ IDEA and DataGrip may be used for development and database administration.

The project targets Java 21 and has been built and tested using JDK 24.

Configure the Windows user environment variable `JAVA_HOME` to point to the installed JDK directory.

## Database configuration

The authoritative database is `postgrad_application_local`.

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

## Standalone installation

Run the following setup commands from an ordinary, non-administrator PowerShell session.

### 1. Configure JAVA_HOME

If not already configured, set the persistent user environment variable to the actual JDK installation directory:

```powershell
[Environment]::SetEnvironmentVariable(
    "JAVA_HOME",
    "C:\Program Files\Java\jdk-24",
    "User"
)
```

Adjust the path for the installed JDK.

Open a new PowerShell session or refresh the current environment:

```powershell
$env:JAVA_HOME = [Environment]::GetEnvironmentVariable(
    "JAVA_HOME",
    "User"
)
```

### 2. Create the application data directory

```powershell
$appDir = Join-Path $env:LOCALAPPDATA "PostgradApplication"

New-Item -ItemType Directory -Force -Path $appDir
```

The installed application, runtime configuration, encrypted credentials and logs are stored outside the Git repository.

### 3. Configure the database connection

```powershell
@{
    PGHOST = "localhost"
    PGPORT = "5432"
    PGDATABASE = "postgrad_application_local"
    PGUSER = "postgres"
} | ConvertTo-Json | Set-Content `
    -Path "$appDir\database.json" `
    -Encoding UTF8
```

Store the PostgreSQL password using Windows DPAPI:

```powershell
Read-Host "Enter PostgreSQL password" -AsSecureString |
    ConvertFrom-SecureString |
    Set-Content `
        -Path "$appDir\database-password.enc" `
        -Encoding UTF8 `
        -NoNewline
```

The encrypted password is decrypted automatically by the launcher.

### 4. Generate the shutdown token

Generate a separate random token for authenticating manual shutdown requests:

```powershell
$bytes = New-Object byte[] 32

$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()

try {
    $rng.GetBytes($bytes)
}
finally {
    $rng.Dispose()
}

$token = [Convert]::ToBase64String($bytes)

ConvertTo-SecureString `
    -String $token `
    -AsPlainText `
    -Force |
    ConvertFrom-SecureString |
    Set-Content `
        -Path "$appDir\shutdown-token.enc" `
        -Encoding UTF8 `
        -NoNewline

Remove-Variable token, bytes
```

The database password and shutdown token are encrypted using Windows DPAPI. They should be recreated when moving the application to another computer or Windows user account.

DPAPI does not protect credentials from malicious software already running under the same Windows account.

### 5. Build and install the application

Ensure no application instance is running on port 8080.

From the repository root:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass `
    -File .\scripts\Install-App.ps1
```

The installation script:

- Installs frontend dependencies using npm ci.
- Builds the React frontend.
- Compiles and packages the Java backend.
- Bundles the frontend into the executable Spring Boot JAR.
- Copies the executable JAR into the local application data directory.

The installed JAR is independent of subsequent development builds.

### 6. Register the desktop launcher

From the repository root:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass `
    -File .\scripts\Register-DesktopLauncher.ps1
```

This registers a dedicated `.postgradapp` file type for the current Windows user and creates a desktop launcher named **Postgraduate Applications**.

The launcher uses the custom application icon and provides two actions:

- Open: start or reopen the application.
- Stop application: request graceful shutdown.

On Windows 11, the Stop application action may appear under Show more options.

No administrator privileges are required.

The file association and desktop launcher can be removed using:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass `
    -File .\scripts\Unregister-DesktopLauncher.ps1
```

Unregistration does not remove the installed JAR, database, credentials or logs.

If the repository is moved, rerun the registration script from its new location to update the registered paths.

## Everyday use

Ensure the PostgreSQL Windows service is running.

Double-click **Postgraduate Applications** on the desktop.

The launcher automatically:

1. Checks whether the installed application is already running.
2. Loads the database configuration and encrypted credentials.
3. Starts Spring Boot in the background if necessary.
4. Waits for the application to become available.
5. Opens http://127.0.0.1:8080 in the default browser.

No terminal window, IntelliJ instance or Vite server needs to remain open.

Launching again reuses the existing Java process, although the browser may open another tab.

### Automatic shutdown

The standalone frontend sends a heartbeat approximately every 15 seconds.

If the backend receives no heartbeat for 120 seconds, it initiates graceful shutdown.

Closing the last application tab therefore normally shuts down the application automatically after approximately two minutes.

The timeout is measured from the last received heartbeat rather than the exact moment the tab closes.

PostgreSQL remains running independently.

Automatic startup at Windows login is not configured.

### Manual shutdown

Right-click the desktop launcher and select **Stop application**.

Alternatively, from the repository root:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass `
    -File .\scripts\Stop-App.ps1
```

The stop script verifies the running application process and requests authenticated graceful shutdown.

### Disconnection and reconnection

If the backend becomes unavailable while a browser tab remains open, the frontend displays a blocking disconnection dialog after consecutive failed heartbeats.

The existing application interface remains mounted, preserving unsaved form values.

The frontend checks for reconnection approximately every three seconds while disconnected.

Restarting the application through the desktop launcher allows the original tab to reconnect automatically without refreshing the page.

Programme and referee data are revalidated after reconnection. If a form is open, revalidation is deferred until the form closes.

Interrupted save and delete requests are not automatically repeated.

Closing or refreshing the browser tab may discard unsaved in-memory form state.

### Known limitations

- Browser background-tab suspension may interrupt heartbeats and cause automatic shutdown even when a tab remains open.
- Laptop sleep or hibernation may require restarting the application.
- Launching the application again may open an additional browser tab.
- Concurrent edits to the same record in multiple tabs may overwrite one another.
- An interrupted write request may have completed on the server even if the frontend did not receive its response.
- Runtime logs accumulate and may require periodic cleanup.

## Browser preferences and session state

Persistent display preferences are stored in local storage:

- Appearance preference
- Location name display preference
- Programme table column visibility
- Programme table sorting

Temporary working state is stored in session storage:

- Programme search query
- Programme column filters
- Programme archive visibility
- Saved programme draft

Persistent preferences survive ordinary browser restarts.

Temporary working state is retained during page refreshes and navigation between application views, but normally resets when a fresh browser session is opened.

Browser session restoration may also restore session storage.

Development mode and standalone mode use different browser origins and therefore maintain independent preferences and session state.

Programme information, preference tiers, application statuses, archive states and reference assignments are stored in PostgreSQL rather than browser storage.

## Runtime files

The installed application directory is:

```text
%LOCALAPPDATA%\PostgradApplication\
```

Its contents include:

```text
PostgradApplication/
├── application.jar
├── application.pid
├── database.json
├── database-password.enc
├── shutdown-token.enc
└── logs/
```

The PID file is used for diagnostics. Launcher scripts verify the actual running process rather than relying solely on the recorded PID.

Automatic shutdown may leave a stale PID file, which is handled during subsequent startup.

Runtime files and credentials must not be committed to Git.

## Development workflow

Stop the standalone application before starting the development backend.

### 1. Start PostgreSQL

Ensure the local PostgreSQL service is running.

### 2. Start the backend

Configure the five PostgreSQL environment variables in the IntelliJ IDEA Spring Boot run configuration.

Run `PostgradApplication.java` through IntelliJ IDEA.

Alternatively, with the required environment variables configured in the current shell:

```powershell
cd backend
mvn spring-boot:run
```

Standalone lifecycle management and automatic inactivity shutdown are disabled by default in development mode.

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
npm audit
```

To preview the compiled frontend, stop the development server and run:

```powershell
npm run preview
```

The backend must remain running for API requests to succeed.

### Build the standalone JAR

From the backend directory:

```powershell
mvn clean package -Pstandalone
```

The standalone Maven profile uses the installed Node.js and npm environment to build the frontend and copy its compiled assets into Maven's generated static resources.

The executable JAR is generated at:

```text
backend/target/PostgradApplication-1.0-SNAPSHOT.jar
```

The standalone build profile is currently Windows-specific.

### Install an updated version

After completing development and testing, stop the standalone and development backend instances.

From the repository root:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass `
    -File .\scripts\Install-App.ps1
```

The desktop launcher will use the updated installed JAR the next time it starts the application.

There is no need to recreate credentials or register the desktop launcher again unless its paths have changed.

## Launcher scripts

| Script | Purpose |
|---|---|
| AppProcess.ps1 | Shared Java resolution, process identification, credentials and lifecycle locking |
| Install-App.ps1 | Build and install the standalone application |
| Start-App.ps1 | Start or reopen the installed application |
| Stop-App.ps1 | Request graceful shutdown |
| Launch-App.ps1 | Hidden launcher wrapper with visible Windows error dialogs |
| Register-DesktopLauncher.ps1 | Register the custom file type and desktop launcher |
| Unregister