@echo off
cd /d "%~dp0"
node node_modules/vite/bin/vite.js preview --outDir build/voyage-mobile --host 127.0.0.1 --port 3011 --strictPort --open
