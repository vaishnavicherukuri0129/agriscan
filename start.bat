@echo off
title Scan2Farm AI Server
cd /d "%~dp0"

if not exist "backend\.venv\Scripts\python.exe" (
  echo [Scan2Farm AI] Python virtual environment not found at backend\.venv
  echo.
  echo Please complete one-time setup:
  echo   1. Install Python 3.12 from https://www.python.org/downloads/ (check "Add python.exe to PATH")
  echo   2. Open Command Prompt in this folder and run:
  echo        cd backend
  echo        py -3.12 -m venv .venv
  echo        .venv\Scripts\activate
  echo        pip install -r requirements.txt
  echo.
  pause
  exit /b 1
)

echo Starting Scan2Farm AI at http://localhost:5000 ...
start "" http://localhost:5000
"backend\.venv\Scripts\python.exe" backend\app.py
pause
