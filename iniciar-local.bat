@echo off
setlocal
cd /d "%~dp0"
echo [Backline Rodante] Construyendo modo revision (dist-dev)...
node scripts\build.mjs --dev
if errorlevel 1 (
  echo Error en el build de desarrollo.
  pause
  exit /b 1
)
start "" "http://localhost:8080"
where python >nul 2>&1
if %errorlevel%==0 (
  echo Sirviendo dist-dev en http://localhost:8080 con Python 3...
  python -m http.server 8080 --directory dist-dev
) else (
  echo Sirviendo dist-dev en http://localhost:8080 con npx serve...
  npx --yes serve dist-dev -l 8080
)
