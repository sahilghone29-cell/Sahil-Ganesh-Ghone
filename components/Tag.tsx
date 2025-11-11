import React from 'react';

interface TagProps {
    Icon: React.FC<React.SVGProps<SVGSVGElement>>;
    text: string;
    color?: string;
}

export const Tag: React.FC<TagProps> = ({ Icon, text, color = 'text-slate-300' }) => {
    return (
        <span className={`inline-flex items-center bg-slate-700/80 ${color} text-xs font-semibold px-2.5 py-1 rounded-full`}>
            <Icon className="w-3.5 h-3.5 mr-1.5" />
            {text}
        </span>
    );
}
