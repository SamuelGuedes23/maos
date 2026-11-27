@echo off
title Espelho Magico do Plantao - Servidor Local
echo ========================================================
echo   ESPELHO MAGICO DO PLANTAO - AMBIENTE HOSPITALAR LOCAL
echo ========================================================
echo Iniciando servidor local na porta 8000...
echo O Chrome/Edge exige http://localhost para liberar a camera!
echo.
start http://localhost:8000
python -m http.server 8000
pause
