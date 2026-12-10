'use client';

import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

function toLocalDate(value, endOfDay = false) {
  if (!value) return null;
  if (value instanceof Date) return value;
  const str = String(value).slice(0, 10);
  const [y, m, d] = str.split('-').map(Number);
  if (!y || !m || !d) return new Date(value);
  return endOfDay ? new Date(y, m - 1, d, 23, 59, 59, 999) : new Date(y, m - 1, d);
}

function toDateString(date) {
  if (!date) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function AvailabilityCalendar({
  bookedRanges = [],
  blockedRanges = [],
  startDate,
  endDate,
  onChange,
}) {
  const excludeDateIntervals = [...bookedRanges, ...blockedRanges]
    .filter((r) => r.startDate && r.endDate)
    .map((r) => ({
      start: toLocalDate(r.startDate),
      end: toLocalDate(r.endDate, true),
    }));

  const selectedStart = toLocalDate(startDate);
  const selectedEnd = toLocalDate(endDate);

  const handleDateChange = (dates) => {
    const [start, end] = dates;
    onChange({
      startDate: toDateString(start),
      endDate: toDateString(end),
    });
  };

  return (
    <div className="lendora-calendar space-y-3">
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Start Date
          </span>
          <span className="font-bold text-slate-800">{startDate || 'Select date'}</span>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            End Date
          </span>
          <span className="font-bold text-slate-800">{endDate || 'Select date'}</span>
        </div>
      </div>

      <div className="flex justify-center">
        <DatePicker
          selected={selectedStart}
          onChange={handleDateChange}
          startDate={selectedStart}
          endDate={selectedEnd}
          selectsRange
          inline
          minDate={new Date()}
          excludeDateIntervals={excludeDateIntervals}
        />
      </div>

      <div className="flex items-center justify-center gap-4 text-[11px] font-medium text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#7DCF00]" />
          Selected
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
          Unavailable
        </span>
      </div>
    </div>
  );
}
