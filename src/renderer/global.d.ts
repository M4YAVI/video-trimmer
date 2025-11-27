export { };

declare global {
    interface Window {
        electronAPI: {
            openFile: () => Promise<string | null>;
            saveFile: (defaultName: string) => Promise<string | null>;
            trimVideo: (job: { input: string, start: string, end: string, output: string, encode: boolean, id?: string }) => Promise<any>;
            onProgress: (cb: (d: any) => void) => () => void;
        };
    }
}
