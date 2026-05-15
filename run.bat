@echo off
setlocal enabledelayedexpansion

:: ═══════════════════════════════════════════════════
::  Ranko Ecosystem — Unified Runner (Windows)
::  Starts: PostgreSQL, Redis, RabbitMQ, API, Web
:: ═══════════════════════════════════════════════════

echo ===================================================
echo    Ranko Production Ecosystem — Startup Script     
echo ===================================================

:: 1. Environment Check
if not exist .env (
    echo [WARNING] .env file not found. Copying from .env.example...
    if exist .env.example (
        copy .env.example .env
    ) else (
        echo [ERROR] No .env.example found. Creating minimal .env...
        (
            echo POSTGRES_USER=ranko
            echo POSTGRES_PASSWORD=ranko_secret_change_in_prod
            echo POSTGRES_DB=ranko
            echo POSTGRES_PORT=5433
            echo JWT_SECRET=ranko-jwt-master-secret-2025-prod-secure-key-minimum-48-chars
            echo REDIS_PORT=6380
            echo RABBITMQ_USER=ranko
            echo RABBITMQ_PASS=ranko_secret_change_in_prod
            echo RABBITMQ_PORT=5673
            echo RABBITMQ_MANAGEMENT_PORT=15673
            echo GOOGLE_CLIENT_ID=181620552130-mljrodbq5j9b66f6d4701oaa13d9i65k.apps.googleusercontent.com
            echo GOOGLE_CLIENT_SECRET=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
            echo APP_BASE_URL=http://localhost:3001
            echo WEB_BASE_URL=http://localhost:3000
            echo API_PORT=3001
            echo WEB_PORT=3000
        ) > .env
    )
    echo [OK] .env created. Please update it with your actual credentials!
)

:: 2. Build and Start Infrastructure
echo.
echo [1/4] Starting Core Infrastructure (Postgres, Redis, RabbitMQ)...
docker compose up -d postgres redis rabbitmq

:: 3. Wait for Postgres
echo [WAIT] Waiting for PostgreSQL health check...
:wait_postgres
set "STATUS="
for /f "tokens=*" %%i in ('docker inspect -f {{.State.Health.Status}} ranko-postgres 2^>nul') do set STATUS=%%i
if "!STATUS!"=="healthy" (
    echo [OK] PostgreSQL is healthy!
    goto build_services
)
timeout /t 2 /nobreak >nul
goto wait_postgres

:: 4. Build and Start All Services
:build_services
echo.
echo [2/4] Building and Starting all Ranko services...
echo [INFO] This ensures you are running the LATEST code (like npm run dev).
docker compose up -d --build --remove-orphans

:: 5. Run Migrations
echo.
echo [3/4] Ensuring Database is up to date...
docker compose run --rm ranko-api npm run migrate
if %ERRORLEVEL% neq 0 (
    echo [WARNING] Migration check skipped or not needed.
) else (
    echo [OK] Migrations check completed!
)

echo.
echo ===================================================
echo    ✨ Ranko Ecosystem is now UP and RUNNING!        
echo ===================================================
echo   - Web Dashboard: http://localhost:3000
echo   - API Backend:   http://localhost:3001/api/health
echo   - RabbitMQ UI:   http://localhost:15673 (ranko/ranko_secret)
echo ===================================================
echo Use 'docker compose logs -f' to see real-time logs.
echo If you still see old code, run: docker compose down -v
echo ===================================================
pause
pause
