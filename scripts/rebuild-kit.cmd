@echo off
setlocal
set "PYTHONUTF8=1"
set "PYTHONDONTWRITEBYTECODE=1"
where py >nul 2>nul
if not errorlevel 1 (
    py -3.12 -c "import sys" >nul 2>nul
    if not errorlevel 1 (
        py -3.12 -B "%~dp0rebuild-kit.py" %*
        goto end
    )
    py -3 -B "%~dp0rebuild-kit.py" %*
    goto end
)
python -B "%~dp0rebuild-kit.py" %*
:end
set "status=%ERRORLEVEL%"
if "%~1"=="" pause
exit /b %status%
