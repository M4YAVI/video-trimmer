import React from 'react';

interface FileSelectorProps {
    label: string;
    path: string | null;
    onSelect: () => void;
    placeholder?: string;
    icon?: React.ReactNode;
}

export const FileSelector: React.FC<FileSelectorProps> = ({ label, path, onSelect, placeholder = "Select a file...", icon }) => {
    return (
        <div className="group">
            <label className="block text-xs font-medium text-zinc-400 mb-1.5 uppercase tracking-wider">{label}</label>
            <button
                onClick={onSelect}
                className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-200
                    ${path
                        ? 'bg-zinc-800/50 border-zinc-700 hover:border-zinc-600 text-zinc-200'
                        : 'bg-zinc-900/30 border-zinc-800 border-dashed hover:border-zinc-600 hover:bg-zinc-900/50 text-zinc-500'
                    }
                    focus:outline-none focus:ring-2 focus:ring-emerald-500/20
                `}
            >
                <div className={`p-2 rounded-lg ${path ? 'bg-emerald-500/10 text-emerald-400' : 'bg-zinc-800 text-zinc-600'}`}>
                    {icon || (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    )}
                </div>
                <div className="flex-1 text-left truncate">
                    {path ? (
                        <span className="font-medium text-sm">{path}</span>
                    ) : (
                        <span className="text-sm">{placeholder}</span>
                    )}
                </div>
                {path && (
                    <div className="text-xs bg-zinc-800 px-2 py-1 rounded text-zinc-400 group-hover:bg-zinc-700 transition-colors">
                        Change
                    </div>
                )}
            </button>
        </div>
    );
};
