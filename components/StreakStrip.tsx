
import React, { useRef, useEffect } from 'react';
import { getLocalDateString } from '../constants';

interface StreakStripProps {
  completedDates: string[]; // ISO Date strings (YYYY-MM-DD)
}

export const StreakStrip: React.FC<StreakStripProps> = ({ completedDates }) => {
  console.log("StreakStrip Completed Dates:", completedDates);
  const scrollRef = useRef<HTMLDivElement>(null);
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  // Generate days for the current month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const dates = Array.from({ length: daysInMonth }, (_, i) => {
    const date = new Date(currentYear, currentMonth, i + 1);
    const dateString = getLocalDateString(date);
    return {
      dateObj: date,
      day: i + 1,
      dateString,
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
          if (isCompleted) console.log(`Date ${dateString} is COMPLETED`);
          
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
                <div className="w-5 h-5 bg-rose-500 rounded-full border-2 border-white flex items-center justify-center shadow-sm mt-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.334-.398-1.817a1 1 0 00-1.514-.857 4.028 4.028 0 00-1.888 3.512c0 1.562.55 3.146 1.636 4.331.315.344.639.678.971.978a8.266 8.266 0 00-.602 2.598 1 1 0 001.057 1.025c1.202-.05 2.42-.465 3.31-1.062a6.739 6.739 0 002.73-3.131c.215-.444.348-.954.348-1.487 0-1.037-.06-2.14-.19-3.317-.128-1.169-.356-2.446-.754-3.603-.297-.864-.677-1.66-1.132-2.22zM10 18a.993.993 0 00.416-.092c.64-.313 1.112-.938 1.307-1.706a5 5 0 00-4.309-5.904l.005.013a2.93 2.93 0 011.242 2.048c.029.3.044.595.044.882 0 1.17-.459 2.218-1.199 3.036.402.422.896.757 1.41.973l.014.006c.026.011.053.022.08.033.028.01.056.021.085.03z" clipRule="evenodd" />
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
