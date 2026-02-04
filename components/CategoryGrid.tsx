
import React from 'react';
import { Category, Video } from '../types';
import { ICONS } from '../constants';

interface CategoryGridProps {
  categories: Category[];
  videos: Video[];
  onSelectCategory: (category: Category) => void;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({ categories, videos, onSelectCategory }) => {
  const isCompletedToday = (lastWatchedDate: string | null) => {
    if (!lastWatchedDate) return false;
    const today = new Date().toISOString().split('T')[0];
    const last = lastWatchedDate.split('T')[0];
    return today === last;
  };

  const getIcon = (category: Category, completed: boolean) => {
    if (completed) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
      );
    }

    const iconPath = category.icon && ICONS[category.icon] ? ICONS[category.icon] : ICONS[category.type] || ICONS['star'];

    return (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={iconPath} />
      </svg>
    );
  };

  const getCountLabel = (category: Category) => {
    switch (category.type) {
      case 'speaking': return `${category.audioIds?.length || 0} Recordings`;
      case 'write': return `${category.writeIds?.length || 0} Entries`;
      default: return `${category.videoIds?.length || 0} Videos`;
    }
  };

  return (
    <div className="py-6">
      <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-6 px-2">
        My Learning Paths
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {categories.map((category) => {
          const completed = isCompletedToday(category.lastWatchedDate);
          return (
            <button
              key={category.id}
              onClick={() => onSelectCategory(category)}
              className={`group flex flex-col p-6 rounded-[2rem] border transition-all duration-300 active:scale-95 text-left relative overflow-hidden h-full ${
                completed 
                  ? 'bg-rose-50 border-rose-100 shadow-sm' 
                  : 'bg-white border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between mb-4 relative z-10">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm transition-colors ${
                  completed ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-500'
                }`}>
                  {getIcon(category, completed)}
                </div>
                {completed ? (
                  <span 
                    title="You've completed your practice for this category today!"
                    className="bg-rose-500 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tighter shadow-sm"
                  >
                    Done
                  </span>
                ) : (
                  <span 
                    title="Complete at least one activity in this category to maintain your daily streak."
                    className="bg-slate-100 text-slate-500 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-tighter shadow-sm border border-slate-200"
                  >
                    Pending
                  </span>
                )}
              </div>
              
              <div className="relative z-10 mt-auto">
                <h3 className={`font-black text-xl leading-tight mb-1 ${completed ? 'text-rose-900' : 'text-slate-800'}`}>
                  {category.name}
                </h3>
                {category.description && (
                  <p className={`text-xs mb-3 line-clamp-2 ${completed ? 'text-rose-700/80' : 'text-slate-500'}`}>
                    {category.description}
                  </p>
                )}
                <div className="flex items-center gap-3">
                  <span 
                    title={`Total number of available ${category.type === 'listening' ? 'videos' : category.type === 'speaking' ? 'recordings' : 'entries'} in this path`}
                    className={`text-xs font-bold ${completed ? 'text-rose-400' : 'text-slate-400'}`}
                  >
                    {getCountLabel(category)}
                  </span>
                  <div className={`w-1 h-1 rounded-full ${completed ? 'bg-rose-300' : 'bg-slate-300'}`}></div>
                  <span 
                    title="Continuous daily practice streak"
                    className={`text-xs font-bold flex items-center gap-1 ${completed ? 'text-rose-600' : 'text-rose-500'}`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.334-.398-1.817a1 1 0 00-1.514-.857 4.028 4.028 0 00-1.888 3.512c0 1.562.55 3.146 1.636 4.331.315.344.639.678.971.978a8.266 8.266 0 00-.602 2.598 1 1 0 001.057 1.025c1.202-.05 2.42-.465 3.31-1.062a6.739 6.739 0 002.73-3.131c.215-.444.348-.954.348-1.487 0-1.037-.06-2.14-.19-3.317-.128-1.169-.356-2.446-.754-3.603-.297-.864-.677-1.66-1.132-2.22zM10 18a.993.993 0 00.416-.092c.64-.313 1.112-.938 1.307-1.706a5 5 0 00-4.309-5.904l.005.013a2.93 2.93 0 011.242 2.048c.029.3.044.595.044.882 0 1.17-.459 2.218-1.199 3.036.402.422.896.757 1.41.973l.014.006c.026.011.053.022.08.033.028.01.056.021.085.03z" clipRule="evenodd" />
                    </svg>
                    {category.streakCount}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
