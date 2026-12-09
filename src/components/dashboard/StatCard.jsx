export default function StatCard({ label, value, subtitle, icon: Icon }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex items-start justify-between gap-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
        <p className="mt-2 text-2xl font-extrabold text-slate-900">{value}</p>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {Icon && (
        <div className="w-10 h-10 rounded-xl bg-[#F2FCE2] text-[#457300] flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
