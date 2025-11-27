import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import path from 'path';
import { spawn } from 'child_process';
import fs from 'fs/promises';

let mainWindow: BrowserWindow | null = null;

function getFfmpegBase() {
    if (app.isPackaged) {
        return path.join(process.resourcesPath, 'ffmpeg', 'win64');
    } else {
        return path.join(__dirname, '..', '..', 'ffmpeg', 'win64');
    }
}
function ffmpegExe() { return path.join(getFfmpegBase(), 'ffmpeg.exe'); }
function ffprobeExe() { return path.join(getFfmpegBase(), 'ffprobe.exe'); }

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 980,
        height: 720,
        webPreferences: {
            preload: path.join(__dirname, '..', 'preload', 'preload.cjs'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    if (!app.isPackaged) mainWindow.loadURL('http://localhost:5173');
    else mainWindow.loadFile(path.join(__dirname, '..', '..', 'renderer', 'index.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());

ipcMain.handle('dialog:openFile', async () => {
    const r = await dialog.showOpenDialog({ properties: ['openFile'], filters: [{ name: 'Videos', extensions: ['mp4', 'mkv', 'mov', 'webm', 'avi'] }] });
    if (r.canceled || !r.filePaths.length) return null;
    return r.filePaths[0];
});

ipcMain.handle('dialog:saveFile', async (_, defaultName: string) => {
    const r = await dialog.showSaveDialog({ defaultPath: defaultName });
    if (r.canceled || !r.filePath) return null;
    return r.filePath;
});

function parseTimeToSeconds(hms: string) {
    const parts = hms.split(':').map(p => parseFloat(p));
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return parseFloat(hms) || 0;
}

function probeDuration(input: string) {
    return new Promise<number>((resolve) => {
        const proc = spawn(ffprobeExe(), ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', input]);
        let out = '';
        proc.stdout.on('data', d => out += d.toString());
        proc.on('close', () => { const v = parseFloat(out); resolve(isNaN(v) ? 0 : v); });
        proc.on('error', () => resolve(0));
    });
}

ipcMain.handle('ffmpeg:trim', async (_, job: { input: string, start: string, end: string, output: string, encode: boolean, id?: string }) => {
    const id = job.id ?? String(Date.now());
    try {
        await fs.access(job.input);
    } catch { throw new Error('Input missing'); }
    const duration = await probeDuration(job.input);

    const startSec = parseTimeToSeconds(job.start);
    const endSec = parseTimeToSeconds(job.end);
    const durationSec = (endSec - startSec).toString();

    const args = job.encode
        ? ['-y', '-ss', startSec.toString(), '-i', job.input, '-t', durationSec, '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '18', '-c:a', 'copy', job.output]
        : ['-y', '-ss', startSec.toString(), '-i', job.input, '-t', durationSec, '-c', 'copy', '-avoid_negative_ts', 'make_zero', job.output];

    return new Promise((resolve, reject) => {
        const proc = spawn(ffmpegExe(), args, { windowsHide: true });
        proc.stderr.setEncoding('utf8');
        proc.stderr.on('data', (chunk: string) => {
            const lines = chunk.split(/\r?\n/);
            for (const line of lines) {
                if (!line) continue;
                const m = line.match(/time=(\d+:\d+:\d+\.\d+)/);
                if (m) {
                    const seconds = parseTimeToSeconds(m[1]);
                    const percent = duration ? Math.min(100, (seconds / duration) * 100) : null;
                    mainWindow?.webContents.send('ffmpeg:progress', { id, seconds, percent });
                } else {
                    mainWindow?.webContents.send('ffmpeg:progress', { id, raw: line });
                }
            }
        });

        proc.on('close', (code) => {
            if (code === 0) {
                mainWindow?.webContents.send('ffmpeg:progress', { id, done: true, output: job.output });
                resolve({ success: true });
            } else {
                reject(new Error('ffmpeg exit code ' + code));
            }
        });
        proc.on('error', err => reject(err));
    });
});
