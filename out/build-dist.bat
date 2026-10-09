@echo off
rem ============================================================
rem  build-dist.bat - 打包发布 zip
rem ============================================================
setlocal

rem 本脚本以 UTF-8(BOM) + CRLF 保存。BOM 只让 cmd 正确"解析"本文件；
rem 但传给 7z.exe 等子进程的中文参数走的是"当前控制台代码页"，必须切到 65001，
rem 否则 zip 文件名会变成 GBK 乱码。
chcp 65001 >nul

cd /d "%~dp0"

set "ZIPNAME=A股板块资金流-解压即可.zip"
set "SEVENZ=C:\Program Files\7-Zip\7z.exe"
set "FILES=a-share-sector-fund-flow.exe"

rem ---------- 1. 检查工具与输入 ----------
echo [1/3] 检查 7-Zip 与待打包文件 ...

if not exist "%SEVENZ%" (
    echo [ERROR] 未找到 7-Zip: "%SEVENZ%"
    exit /b 1
)

for %%F in (%FILES%) do (
    if not exist "%%F" (
        echo [ERROR] 缺少 %%F，请先运行项目根目录的 build.bat
        exit /b 1
    )
)
echo        7-Zip 就绪，8 个文件齐全。

rem ---------- 2. 打包 ----------
echo [2/3] 打包为 %ZIPNAME% ...

if exist "%ZIPNAME%" del /q "%ZIPNAME%"

rem -spf 会让条目带上完整路径（含外层目录名），改用 -C 以当前目录为根，条目即 bin\xxx、models\xxx
rem -w 指定工作目录，避免 7z 把自身路径写进条目
"%SEVENZ%" a -tzip -mx=9 -bso0 -bsp0 "%ZIPNAME%" %FILES%
if errorlevel 1 (
    echo [ERROR] 7-Zip 打包失败
    exit /b 1
)

rem ---------- 3. 收尾 ----------
echo [3/3] 完成。
echo.
echo Done: %CD%\%ZIPNAME%
for %%F in ("%ZIPNAME%") do echo      size = %%~zF bytes
endlocal
exit /b 0
