@echo off
REM Edge DevTools MCP - 启动Edge调试模式脚本 (Windows)

echo 正在启动Edge浏览器调试模式...

REM 设置默认参数
set PORT=%EDGE_DEBUG_PORT%
if "%PORT%"=="" set PORT=9222

set USER_DATA_DIR=%EDGE_USER_DATA_DIR%
if "%USER_DATA_DIR%"=="" set USER_DATA_DIR=edge-debug-data

set HEADLESS=%EDGE_HEADLESS%
if "%HEADLESS%"=="" set HEADLESS=false

REM 查找Edge浏览器路径
set EDGE_EXEC=
if exist "C:\Program Files\Microsoft\Edge\Application\msedge.exe" (
    set EDGE_EXEC=C:\Program Files\Microsoft\Edge\Application\msedge.exe
) else if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
    set EDGE_EXEC=C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe
)

if "%EDGE_EXEC%"=="" (
    echo 错误: 找不到Edge浏览器安装路径
    pause
    exit /b 1
)

REM 构建启动参数
set ARGS=--remote-debugging-port=%PORT% --user-data-dir="%USER_DATA_DIR%"

if "%HEADLESS%"=="true" (
    set ARGS=%ARGS% --headless
)

REM 启动Edge浏览器
echo 启动命令: %EDGE_EXEC% %ARGS%
start "" "%EDGE_EXEC%" %ARGS%

echo Edge浏览器调试模式已启动
echo 调试端口: %PORT%
echo 用户数据目录: %USER_DATA_DIR%

pause