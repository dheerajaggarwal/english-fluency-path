
import React, { useEffect, useState } from 'react';
import { getMotivation } from '../services/geminiService';
import { MotivationMessage } from '../types';

interface MotivationSectionProps {
  completedCount: number;
  totalCount: number;
  streak: number;
}

export const MotivationSection: React.FC<MotivationSectionProps> = ({ completedCount, totalCount, streak }) => {
  const [motivation, setMotivation] = useState<MotivationMessage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (totalCount === 0) return; // Don't fetch on initial load

    const cacheKey = `motivation-${completedCount}-${totalCount}-${streak}`;
    const cached = localStorage.getItem(cacheKey);

    if (cached) {
      setMotivation(JSON.parse(cached));
      setLoading(false);
      return;
    }

    const fetchMotivation = async () => {
      setLoading(true);
      const msg = await getMotivation(completedCount, totalCount, streak);
      setMotivation(msg);
      localStorage.setItem(cacheKey, JSON.stringify(msg));
      setLoading(false);
    };
    
    // Simple debounce to prevent rapid firing during initial state hydration
    const timeoutId = setTimeout(fetchMotivation, 1000);
    return () => clearTimeout(timeoutId);
  }, [completedCount, totalCount, streak]);

  return (
    <div className="bg-white mx-6 mt-6 p-5 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50 rounded-bl-full -mr-10 -mt-10 opacity-50"></div>
      
      {loading ? (
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
        </div>
      ) : (
        <div className="relative z-10 flex gap-4">
          <div className="text-4xl">{motivation?.emoji || '🚀'}</div>
          <div>
            <p className="text-slate-800 font-semibold leading-tight">
              {motivation?.text}
            </p>
            <p className="text-rose-500 text-xs mt-1 font-medium flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.334-.398-1.817a1 1 0 00-1.514-.857 4.028 4.028 0 00-1.888 3.512c0 1.562.55 3.146 1.636 4.331.315.344.639.678.971.978a8.266 8.266 0 00-.602 2.598 1 1 0 001.057 1.025c1.202-.05 2.42-.465 3.31-1.062a6.739 6.739 0 002.73-3.131c.215-.444.348-.954.348-1.487 0-1.037-.06-2.14-.19-3.317-.128-1.169-.356-2.446-.754-3.603-.297-.864-.677-1.66-1.132-2.22zM10 18a.993.993 0 00.416-.092c.64-.313 1.112-.938 1.307-1.706a5 5 0 00-4.309-5.904l.005.013a2.93 2.93 0 011.242 2.048c.029.3.044.595.044.882 0 1.17-.459 2.218-1.199 3.036.402.422.896.757 1.41.973l.014.006c.026.011.053.022.08.033.028.01.056.021.085.03z" clipRule="evenodd" />
              </svg>
              {streak} Day Streak
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
