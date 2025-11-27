import React from 'react';

interface ProgressBarProps {
    progress: {
        percent?: number;
        seconds?: number;
        done?: boolean;
        output?: string;
        raw?: string;
    } | null;
    isProcessing: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ progress, isProcessing }) => {
    const percent = progress?.percent ?? 0;

    return (
        <div className="bg-zinc-900/50 rounded-xl p-4 border border-zinc-800/50">
            <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                    {progress?.done ? 'Completed' : isProcessing ? 'Processing...' : 'Ready'}
                </span>
                <span className="text-xs font-mono text-emerald-400">
                    {percent.toFixed(1)}%
                </span>
            </div>

            <div className="h-2 bg-zinc-800 rounded-full overflow-hidden mb-3">
                <div
                    className={`h-full rounded-full transition-all duration-300 ease-out ${progress?.done ? 'bg-emerald-500' : 'bg-emerald-500 relative overflow-hidden'}`}
                    style={{ width: `${Math.max(percent, 0)}%` }}
                >
                    {isProcessing && !progress?.done && (
                        <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite] skew-x-12"></div>
                    )}
                </div>
            </div>

            {progress && (
                <div className="grid grid-cols-2 gap-2 text-xs text-zinc-500 font-mono">
                    {progress.seconds != null && (
                        <div>Time: <span className="text-zinc-300">{progress.seconds.toFixed(1)}s</span></div>
                    )}
                    {progress.done && (
                        <div className="col-span-2 text-emerald-400 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Done!
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
