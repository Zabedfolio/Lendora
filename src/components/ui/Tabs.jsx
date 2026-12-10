'use client';

export default function Tabs({ tabs, activeTab, onChange }) {
  return (
    <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl max-w-full w-fit overflow-x-auto">
      {tabs.map((tab) => {
        const isActive = tab.value === activeTab;
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            className={`px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              isActive
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
            {typeof tab.count === 'number' && (
              <span
                className={`ml-1.5 px-1.5 py-0.5 text-[10px] rounded-full ${
                  isActive ? 'bg-[#F2FCE2] text-[#457300]' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
