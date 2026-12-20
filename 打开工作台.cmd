@echo off
setlocal
set "WB=%CODEX_HOME%\skills\video-shotcraft\workbench\scripts\open.mjs"
if not exist "%WB%" set "WB=D:\OpenAI-Storage-20261015\CodexHome\skills\video-shotcraft\workbench\scripts\open.mjs"
if not exist "%WB%" set "WB=%USERPROFILE%\.codex\skills\video-shotcraft\workbench\scripts\open.mjs"
if not exist "%WB%" (
 echo Install video-shotcraft locally or use npm run dev in this project.
 pause
 exit /b 1
)
node "%WB%" "%~dp0."
if errorlevel 1 pause

