import { Loader2 } from 'lucide-react';

export function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-7 h-7', lg: 'w-10 h-10' };
  return <Loader2 className={`animate-spin text-[#6EB800] ${sizes[size] || sizes.md} ${className}`} />;
}

export function PageLoader() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
      <Spinner size="lg" />
      <p className="text-sm font-medium text-slate-500">Loading Lendora...</p>
    </div>
  );
}

export default Spinner;
