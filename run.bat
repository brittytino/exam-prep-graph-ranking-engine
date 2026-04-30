@echo off
setlocal enabledelayedexpansion

:: ═══════════════════════════════════════════════════
::  Ranko Ecosystem — Unified Runner (Windows)
:: ═══════════════════════════════════════════════════

echo ===================================================
echo    Ranko Production Ecosystem — Startup Script     
echo ===================================================

:: 1. Environment Check
if not exist .env (
    echo [WARNING] .env file not found. Copying from .env.example...
    copy .env.example .env
    echo [OK] .env created. Please update it with your actual credentials!
)

:: 2. Build and Start Infrastructure
echo.
echo [1/4] Starting Core Infrastructure (Postgres, Redis, RabbitMQ)...
docker compose up -d postgres redis rabbitmq

:: 3. Wait for Postgres
echo [WAIT] Waiting for PostgreSQL health check...
:wait_postgres
for /f "tokens=*" %%i in ('docker inspect -f {{.State.Health.Status}} ranko-postgres 2^>nul') do set STATUS=%%i
if "!STATUS!"=="healthy" (
    echo [OK] PostgreSQL is healthy!
    goto build_api
)
timeout /t 2 /nobreak >nul
goto wait_postgres

:: 4. Build API for Migrations
:build_api
echo.
echo [2/4] Building API image for migrations...
docker compose build ranko-api

:: 5. Run Migrations
echo.
echo [3/4] Running Database Migrations...
docker compose run --rm ranko-api npm run migrate
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Migration failed!
    pause
    exit /b %ERRORLEVEL%
)
echo [OK] Migrations completed successfully!

:: 6. Start Services
echo.
echo [4/4] Starting All Ranko Services...
docker compose up -d

echo.
echo ===================================================
echo    ✨ Ranko Ecosystem is now UP and RUNNING!        
echo ===================================================
echo   - API Backend:   http://localhost:3001/api/health
echo   - Web Dashboard: http://localhost:3000
echo   - Mobile Web:    http://localhost:8080
echo   - RabbitMQ UI:   http://localhost:15672 (ranko/ranko_secret)
echo ===================================================
echo Use 'docker compose logs -f' to see real-time logs.
pause
