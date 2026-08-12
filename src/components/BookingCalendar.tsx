import React, { useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Sparkles, Check } from 'lucide-react';

interface BookingCalendarProps {
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (dateStr: string) => void;
  minDate?: string; // YYYY-MM-DD
}

export const BookingCalendar: React.FC<BookingCalendarProps> = ({
  selectedDate,
  onSelectDate,
  minDate = new Date().toISOString().split('T')[0],
}) => {
  const [isOpen, setIsOpen] = useState(false);

  // Helper to format Date to YYYY-MM-DD
  const formatDateStr = (d: Date): string => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const today = new Date();
  const todayStr = formatDateStr(today);

  // Parse initial view month/year from selectedDate or today
  const initialDateObj = selectedDate ? new Date(selectedDate + 'T00:00:00') : today;
  const [viewYear, setViewYear] = useState<number>(initialDateObj.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(initialDateObj.getMonth()); // 0-indexed

  // Month navigation
  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  // Check if previous month navigation should be disabled
  const minDateObj = new Date(minDate + 'T00:00:00');
  const isPrevDisabled =
    viewYear < minDateObj.getFullYear() ||
    (viewYear === minDateObj.getFullYear() && viewMonth <= minDateObj.getMonth());

  // Month metadata
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Days calculations
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

  // Quick date options
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const tomorrowStr = formatDateStr(tomorrow);

  const dayAfterTomorrow = new Date(today);
  dayAfterTomorrow.setDate(today.getDate() + 2);
  const dayAfterTomorrowStr = formatDateStr(dayAfterTomorrow);

  // Next Saturday
  const nextSat = new Date(today);
  const daysUntilSat = (6 - today.getDay() + 7) % 7 || 7;
  nextSat.setDate(today.getDate() + daysUntilSat);
  const nextSatStr = formatDateStr(nextSat);

  // Format readable label for selected date
  const formatReadableDate = (dateStr: string) => {
    if (!dateStr) return 'Select Date';
    if (dateStr === todayStr) return 'Today';
    if (dateStr === tomorrowStr) return 'Tomorrow';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  return (
    <div className="relative space-y-2">
      {/* Date Quick Strip & Toggle Button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          <button
            type="button"
            onClick={() => onSelectDate(todayStr)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              selectedDate === todayStr
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            Today
          </button>

          <button
            type="button"
            onClick={() => onSelectDate(tomorrowStr)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              selectedDate === tomorrowStr
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            Tomorrow
          </button>

          <button
            type="button"
            onClick={() => onSelectDate(dayAfterTomorrowStr)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition shrink-0 ${
              selectedDate === dayAfterTomorrowStr
                ? 'bg-indigo-600 text-white font-bold shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {dayAfterTomorrow.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' })}
          </button>

          <button
            type="button"
            onClick={() => onSelectDate(nextSatStr)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition shrink-0 ${
              selectedDate === nextSatStr
                ? 'bg-indigo-600 text-white font-bold shadow-xs'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
            }`}
          >
            Weekend ({nextSat.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })})
          </button>
        </div>

        {/* Expandable Calendar Picker Toggle */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition border shadow-xs ${
            isOpen
              ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
              : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300'
          }`}
        >
          <CalendarIcon className="w-4 h-4 text-indigo-600" />
          <span>{formatReadableDate(selectedDate)}</span>
          <span className="text-[10px] bg-indigo-100 text-indigo-800 px-1.5 py-0.2 rounded font-semibold ml-1">
            {isOpen ? 'Close' : 'Calendar'}
          </span>
        </button>
      </div>

      {/* EXPANDABLE MONTH CALENDAR GRID */}
      {isOpen && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xl space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Calendar Header: Month/Year & Navigation */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-indigo-600" />
              <span className="font-bold text-slate-900 text-sm font-display">
                {monthNames[viewMonth]} {viewYear}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                disabled={isPrevDisabled}
                className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Labels Header */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {daysOfWeek.map((day) => (
              <span key={day} className="text-[11px] font-bold text-slate-400 uppercase py-1">
                {day}
              </span>
            ))}
          </div>

          {/* Calendar Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Empty Offset Slots */}
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} className="h-9" />
            ))}

            {/* Days of Month */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNum = i + 1;
              const currentDayObj = new Date(viewYear, viewMonth, dayNum);
              const dateStr = formatDateStr(currentDayObj);

              const isPast = dateStr < minDate;
              const isSelected = dateStr === selectedDate;
              const isToday = dateStr === todayStr;

              return (
                <button
                  key={dateStr}
                  type="button"
                  disabled={isPast}
                  onClick={() => {
                    onSelectDate(dateStr);
                    setIsOpen(false);
                  }}
                  className={`h-9 rounded-xl text-xs font-semibold flex flex-col items-center justify-center relative transition ${
                    isPast
                      ? 'text-slate-300 cursor-not-allowed bg-slate-50/50'
                      : isSelected
                      ? 'bg-indigo-600 text-white font-bold shadow-md ring-2 ring-indigo-200 z-10'
                      : isToday
                      ? 'bg-indigo-50 text-indigo-700 font-bold border border-indigo-200 hover:bg-indigo-100'
                      : 'text-slate-700 hover:bg-slate-100 border border-transparent hover:border-slate-200'
                  }`}
                >
                  <span>{dayNum}</span>
                  {isToday && !isSelected && (
                    <span className="w-1 h-1 rounded-full bg-indigo-600 absolute bottom-1" />
                  )}
                  {isSelected && (
                    <Check className="w-2.5 h-2.5 text-white absolute bottom-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Calendar Footer Info */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-indigo-600" />
              Selected: <strong className="text-slate-800">{selectedDate}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                onSelectDate(todayStr);
                setViewYear(today.getFullYear());
                setViewMonth(today.getMonth());
              }}
              className="text-indigo-600 hover:text-indigo-700 font-bold underline"
            >
              Jump to Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
