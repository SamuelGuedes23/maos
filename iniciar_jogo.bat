@echo off
title O Plantão da Assepsia - Servidor Local
echo ========================================================
echo   O PLANTAO DA ASSEPSIA - AMBIENTE HOSPITALAR (ANVISA / OMS)
echo ========================================================
echo Iniciando servidor local em http://localhost:8000 ...
echo.
start http://localhost:8000
python -m http.server 8000
pause
