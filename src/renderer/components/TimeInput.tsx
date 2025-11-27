import React from 'react';

interface TimeInputProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    isValid?: boolean;
}

export const TimeInput: React.FC<TimeInputProps> = ({ label, value, onChange, isValid = true }) => {
    return (
        <div className="flex-1">
            <label className="block text-xs font-medium text-zinc-400 mb-1.5 uppercase tracking-wider">{label}</label>
            <div className="relative">
                <input
                    type="text"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className={`
                        w-full bg-zinc-900/50 border rounded-xl px-4 py-3 text-sm font-mono tracking-wider outline-none transition-all duration-200
                        ${isValid
                            ? 'border-zinc-800 focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/10 text-zinc-200'
                            : 'border-red-500/50 focus:border-red-500 focus:ring-2 focus:ring-red-500/10 text-red-200'
                        }
                    `}
                    placeholder="00:00"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 pointer-events-none">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
            </div>
        </div>
    );
};
