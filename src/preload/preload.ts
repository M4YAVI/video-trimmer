import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
    openFile: () => ipcRenderer.invoke('dialog:openFile'),
    saveFile: (defaultName: string) => ipcRenderer.invoke('dialog:saveFile', defaultName),
    trimVideo: (job: any) => ipcRenderer.invoke('ffmpeg:trim', job),
    onProgress: (cb: (d: any) => void) => {
        const handler = (_: IpcRendererEvent, data: any) => cb(data);
        ipcRenderer.on('ffmpeg:progress', handler);
        return () => ipcRenderer.removeListener('ffmpeg:progress', handler);
    }
});
