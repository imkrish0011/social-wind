import React from 'react';
import { cn } from '../../lib/utils';

export default function Button({ children, className, variant = 'primary', size = 'md', ...props }) {
    const baseStyles = "inline-flex items-center justify-center rounded-full font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";

    const variants = {
        primary: "bg-gradient-to-r from-brand-600 to-indigo-600 text-white hover:from-brand-700 hover:to-indigo-700 shadow-md hover:shadow-lg transform active:scale-95 transition-all duration-200",
        secondary: "bg-white text-slate-900 border border-slate-200 hover:bg-slate-50 shadow-sm",
        outline: "border-2 border-brand-600 text-brand-600 bg-transparent hover:bg-brand-50",
        ghost: "bg-transparent hover:bg-brand-50 text-slate-600 hover:text-brand-700",
        danger: "bg-red-500 text-white hover:bg-red-600",
    };

    const sizes = {
        sm: "h-8 px-3 text-sm",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10 p-2",
    };

    return (
        <button
            className={cn(baseStyles, variants[variant], sizes[size], className)}
            {...props}
        >
            {children}
        </button>
    );
}
