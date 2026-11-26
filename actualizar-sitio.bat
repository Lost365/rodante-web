@echo off
setlocal
cd /d "%~dp0"
echo [Backline Rodante] Generando sitio de produccion en dist\...
node scripts\build.mjs
if errorlevel 1 (
  echo Error al construir dist\.
  pause
  exit /b 1
)
echo Verificando dist\...
node scripts\verificar.mjs
if errorlevel 1 (
  echo Verificacion con errores. Revisa los mensajes anteriores.
  pause
  exit /b 1
)
echo Listo. Carpeta dist\ lista para subir a hosting estatico.
pause
