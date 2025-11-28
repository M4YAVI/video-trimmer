# Video Trimmer

A simple, fast, and elegant video trimmer application built with Electron, React, and FFmpeg.

## Download / Build

Currently, this application is built locally. To get the executable:

### Option 1: Build it yourself
1.  Install dependencies:
    ```bash
    bun install
    ```
2.  Build the application:
    ```bash
    bun run build:main
    bun run build:renderer
    npx electron-packager . --overwrite --out=out
    ```
3.  The executable will be located at:
    `out/video-trimmer-win32-x64/video-trimmer.exe`

### Option 2: Run from Source
```bash
bun run dev
```

## Features
-   Trim videos with precision
-   Fast processing using FFmpeg
-   Modern, dark-themed UI
-   Portable application (no installation required)
