import React from 'react';
import { cn } from '../../lib/utils';
import { User } from 'lucide-react';

export default function Avatar({ src, alt, size = 'md', className }) {
    const sizes = {
        sm: "h-8 w-8",
        md: "h-10 w-10",
        lg: "h-16 w-16",
        xl: "h-24 w-24",
    };

    return (
        <div className={cn("relative rounded-full overflow-hidden bg-gray-100 flex items-center justify-center border border-gray-200", sizes[size], className)}>
            {src ? (
                <img src={src} alt={alt || "Avatar"} className="h-full w-full object-cover" />
            ) : (
                <User className="text-gray-400 h-1/2 w-1/2" />
            )}
        </div>
    );
}
