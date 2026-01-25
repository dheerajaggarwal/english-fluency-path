
import React, { useRef, useEffect } from 'react';

interface StreakStripProps {
  completedDates: string[]; // ISO Date strings (YYYY-MM-DD)
}

export const StreakStrip: React.FC<StreakStripProps> = ({ completedDates }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  // Generate days for the current month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const dates = Array.from({ length: daysInMonth }, (_, i) => {
    const date = new Date(currentYear, currentMonth, i + 1);
    return {
      dateObj: date,
      day: i + 1,
      dateString: date.toISOString().split('T')[0],
      isToday: date.getDate() === today.getDate() && date.getMonth() === today.getMonth(),
      isFuture: date > today
    };
  });

  // Scroll to today on mount
  useEffect(() => {
    if (scrollRef.current) {
      const todayEl = scrollRef.current.querySelector('.is-today') as HTMLElement;
      if (todayEl) {
        // Calculate scroll position manually to avoid shaking the whole page
        const container = scrollRef.current;
        const scrollLeft = todayEl.offsetLeft - (container.clientWidth / 2) + (todayEl.clientWidth / 2);
        container.scrollTo({ left: scrollLeft, behavior: 'smooth' });
      }
    }
  }, []);

  return (
    <div className="mb-8 overflow-hidden w-full">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 px-2">
        {today.toLocaleString('default', { month: 'long' })} Streak
      </h3>
      <div 
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto pb-4 px-2 hide-scrollbar snap-x w-full"
      >
        {dates.map(({ day, dateString, isToday, isFuture, dateObj }) => {
          const isCompleted = completedDates.includes(dateString);
          const weekDay = dateObj.toLocaleString('default', { weekday: 'narrow' });

          return (
            <div 
              key={dateString} 
              className={`snap-center flex-shrink-0 flex flex-col items-center justify-center w-12 h-16 rounded-2xl border-2 transition-all ${
                isToday ? 'is-today border-rose-500 bg-rose-50' : 
                isCompleted ? 'border-green-500 bg-green-50' : 
                'border-slate-100 bg-white'
              } ${isFuture ? 'opacity-30' : ''}`}
            >
              <span className={`text-[10px] font-bold uppercase ${
                isToday ? 'text-rose-500' : 
                isCompleted ? 'text-green-500' : 
                'text-slate-400'
              }`}>
                {weekDay}
              </span>
              <span className={`text-lg font-black ${
                isToday ? 'text-rose-600' : 
                isCompleted ? 'text-green-600' : 
                'text-slate-700'
              }`}>
                {day}
              </span>
              {isCompleted && (
                <div className="absolute -bottom-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-2.5 w-2.5 text-white" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
