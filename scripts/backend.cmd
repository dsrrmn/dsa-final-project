@echo off
rem Starts the Spring Boot backend on http://localhost:8080.
rem Works from any folder, terminal or IDE. Finds Java by itself.
setlocal
cd /d "%~dp0..\backend"

rem 1. Settings file: make one from the example the first time.
if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo.
  echo  [!] Created backend\.env from backend\.env.example.
  echo      Open backend\.env, fill in DB_PASSWORD and ADMIN_PASSWORD ^(8+ characters^),
  echo      then start the backend again.
  echo.
  exit /b 1
)

rem 2. Java: use JAVA_HOME if it is valid, otherwise look in the usual install folders.
if defined JAVA_HOME if exist "%JAVA_HOME%\bin\java.exe" goto run
set "JAVA_HOME="
for /d %%D in ("%ProgramFiles%\Java\jdk*" "%ProgramFiles%\Eclipse Adoptium\jdk*" "%ProgramFiles%\Microsoft\jdk*" "%ProgramFiles%\Amazon Corretto\jdk*" "%ProgramFiles%\Zulu\zulu*" "%ProgramFiles%\BellSoft\LibericaJDK*") do (
  if exist "%%~D\bin\java.exe" set "JAVA_HOME=%%~D"
)
if defined JAVA_HOME goto run
where java >nul 2>nul && goto run
echo.
echo  [!] Java not found. Install JDK 25 or newer (https://adoptium.net), then try again.
echo.
exit /b 1

:run
if defined JAVA_HOME echo Using Java: %JAVA_HOME%
rem Full path: some Windows setups don't run commands from the current folder by name.
call "%~dp0..\backend\mvnw.cmd" spring-boot:run %*
