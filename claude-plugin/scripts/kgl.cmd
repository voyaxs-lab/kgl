@echo off
rem kgl launcher for Windows (cmd, PowerShell). Use as:  "%CLAUDE_PLUGIN_ROOT%\scripts\kgl.cmd" <args>
rem Hands over to kgl.ps1 next to it; see ./kgl (the POSIX sh launcher) for the behaviour.
rem Git Bash users can run the sh launcher `kgl` instead; both share the same cache.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0kgl.ps1" %*
exit /b %ERRORLEVEL%
