'use client';

import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-[#7DCF00] hover:bg-[#6EB800] text-slate-950 font-bold shadow-[0_8px_24px_-6px_rgba(125,207,0,0.45)]',
  secondary:
    'bg-slate-900 hover:bg-slate-800 text-white font-semibold',
  outline:
    'bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-semibold',
  danger:
    'bg-rose-600 hover:bg-rose-700 text-white font-semibold',
  ghost:
    'bg-transparent hover:bg-slate-100 text-slate-700 font-medium',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3 text-base rounded-xl',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}
