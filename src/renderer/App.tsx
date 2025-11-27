import React, { useEffect, useState } from 'react';
import { FileSelector } from './components/FileSelector';
import { TimeInput } from './components/TimeInput';
import { ProgressBar } from './components/ProgressBar';

export default function App() {
    const [input, setInput] = useState<string | null>(null);
    const [output, setOutput] = useState<string | null>(null);
    const [start, setStart] = useState('00:00');
    const [end, setEnd] = useState('00:10');
    const [progress, setProgress] = useState<any>(null);
    const [running, setRunning] = useState(false);
    const [encode, setEncode] = useState(true);

    useEffect(() => {
        const unsub = window.electronAPI.onProgress((d) => {
            setProgress(d);
            if (d.done) setRunning(false);
        });
        return () => unsub();
    }, []);

    const chooseInput = async () => {
        const f = await window.electronAPI.openFile();
        if (f) setInput(f);
    };

    const chooseOutput = async () => {
        const ext = input ? input.slice(input.lastIndexOf('.')) : '.mp4';
        const defaultName = input ? `clip-${Date.now()}${ext}` : 'clip.mp4';
        const out = await window.electronAPI.saveFile(defaultName);
        if (out) setOutput(out);
    };

    const validate = (s: string) => /^(\d{1,2}:)?[0-5]?\d:[0-5]\d$|^[0-5]?\d:[0-5]\d$/.test(s);

    const doTrim = async () => {
        if (!input) return alert('Pick an input file');
        if (!output) return alert('Pick an output path');
        if (!validate(start) || !validate(end)) return alert('Use mm:ss or hh:mm:ss format');
        setRunning(true);
        setProgress(null);
        try {
            await window.electronAPI.trimVideo({ input, start, end, output, encode });
        } catch (err: any) {
            alert('Trim failed: ' + (err?.message ?? err));
            setRunning(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950">
            <div className="w-full max-w-2xl bg-zinc-900/40 backdrop-blur-xl rounded-3xl border border-white/5 shadow-2xl p-8">
                <header className="mb-8 text-center">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent mb-2">
                        Video Trimmer
                    </h1>
                    <p className="text-zinc-500 text-sm">Simple, fast, and elegant video cutting tool.</p>
                </header>

                <div className="space-y-6">
                    {/* Input Section */}
                    <div className="space-y-4">
                        <FileSelector
                            label="Input File"
                            path={input}
                            onSelect={chooseInput}
                            placeholder="Select video to trim..."
                        />
                    </div>

                    {/* Time Controls */}
                    <div className="grid grid-cols-2 gap-4">
                        <TimeInput
                            label="Start Time"
                            value={start}
                            onChange={setStart}
                            isValid={validate(start)}
                        />
                        <TimeInput
                            label="End Time"
                            value={end}
                            onChange={setEnd}
                            isValid={validate(end)}
                        />
                    </div>

                    {/* Options */}
                    <div className="flex items-center justify-between bg-zinc-900/30 p-4 rounded-xl border border-white/5">
                        <label className="flex items-center gap-3 cursor-pointer group">
                            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${encode ? 'bg-emerald-500 border-emerald-500' : 'border-zinc-600 group-hover:border-zinc-500'}`}>
                                {encode && <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M5 13l4 4L19 7" /></svg>}
                            </div>
                            <input type="checkbox" className="hidden" checked={encode} onChange={e => setEncode(e.target.checked)} />
                            <span className="text-sm text-zinc-300 group-hover:text-white transition-colors">Re-encode (Accurate)</span>
                        </label>
                        <div className="text-xs text-zinc-500">
                            {encode ? 'Slower, frame-perfect' : 'Faster, keyframe-based'}
                        </div>
                    </div>

                    {/* Output Section */}
                    <FileSelector
                        label="Output Destination"
                        path={output}
                        onSelect={chooseOutput}
                        placeholder="Select where to save..."
                        icon={
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                            </svg>
                        }
                    />

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                        <button
                            className={`
                                flex-1 py-3.5 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2
                                ${running
                                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                                    : 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 active:scale-[0.98]'
                                }
                            `}
                            onClick={doTrim}
                            disabled={running}
                        >
                            {running ? (
                                <>
                                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243 4.243 3 3 0 004.243-4.243zm0-5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z" />
                                    </svg>
                                    Trim Video
                                </>
                            )}
                        </button>

                        <button
                            className="px-6 py-3.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors font-medium active:scale-[0.98]"
                            onClick={() => {
                                setInput(null);
                                setOutput(null);
                                setProgress(null);
                                setStart('00:00');
                                setEnd('00:10');
                            }}
                            disabled={running}
                        >
                            Reset
                        </button>
                    </div>

                    {/* Progress */}
                    {(running || progress) && (
                        <div className="pt-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <ProgressBar progress={progress} isProcessing={running} />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
