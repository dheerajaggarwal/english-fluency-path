import React, { useState } from 'react';
import { Video, Category } from '../types';

interface VideoListProps {
  category: Category;
  allVideos: Video[];
  onSelectVideo: (video: Video) => void;
  onBack: () => void;
  onToggleGoal: () => void;
  isActive: boolean;
}

export const VideoList: React.FC<VideoListProps> = ({ category, allVideos, onSelectVideo, onBack, onToggleGoal, isActive }) => {
  const categoryVideos = allVideos.filter(v => category.videoIds.includes(v.id));
  const completedIds = category.completedVideoIds || [];
  
  // Grouping State
  const [groupBy, setGroupBy] = useState<string>('');
  const [selectedGroupValue, setSelectedGroupValue] = useState<string | null>(null);

  // Derive available attributes from videos in this category
  const availableAttributes = Array.from(new Set(categoryVideos.flatMap(v => Object.keys(v.customAttributes || {}))));
  
  if (categoryVideos.some(v => v.subcategory)) {
    availableAttributes.unshift('Subcategory');
  }

  // Filter logic
  let displayedVideos = categoryVideos;
  if (groupBy && selectedGroupValue) {
    if (groupBy === 'Subcategory') {
      displayedVideos = categoryVideos.filter(v => v.subcategory === selectedGroupValue);
    } else {
      displayedVideos = categoryVideos.filter(v => v.customAttributes?.[groupBy] === selectedGroupValue);
    }
  }

  // Next video logic (based on filtered list if grouping is active, or global list?)
  // Usually "Next Video" is context-aware. If I'm looking at B1 videos, I want the next B1 video.
  const nextVideo = displayedVideos.find(v => !completedIds.includes(v.id));

  const uniqueGroupValues = groupBy 
    ? Array.from(new Set(
        groupBy === 'Subcategory' 
          ? categoryVideos.map(v => v.subcategory).filter(Boolean) as string[]
          : categoryVideos.map(v => v.customAttributes?.[groupBy]).filter(Boolean) as string[]
      )).sort()
    : [];

  const handleGroupSelect = (attr: string) => {
    setGroupBy(attr);
    setSelectedGroupValue(null);
  };

  const handleValueSelect = (val: string) => {
    setSelectedGroupValue(val);
  };

  return (
    <div className="px-6 py-6 animate-in slide-in-from-right duration-300">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="flex items-center gap-1 text-rose-500 font-bold text-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </button>
          
          <div className="h-4 w-px bg-slate-200" />
          
          {isActive ? (
            <button onClick={onToggleGoal} className="text-xs text-red-400 underline hover:text-red-500 transition-colors">Remove from Goals</button>
          ) : (
            <button onClick={onToggleGoal} className="text-xs text-green-600 font-bold hover:text-green-700 transition-colors">+ Add to Goals</button>
          )}
        </div>

        {/* Group By Dropdown */}
        {availableAttributes.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase">Group By:</span>
            <select 
              value={groupBy} 
              onChange={(e) => handleGroupSelect(e.target.value)}
              className="text-sm border border-slate-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            >
              <option value="">None</option>
              {availableAttributes.map(attr => (
                <option key={attr} value={attr}>{attr}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">{category.name}</h2>
        <div className="flex gap-2 items-center text-slate-400 text-sm mt-1">
          <span>{completedIds.length} / {categoryVideos.length} completed total</span>
          {groupBy && selectedGroupValue && (
             <>
               <span>•</span>
               <span className="text-rose-500 font-medium">
                 Viewing: {groupBy} = {selectedGroupValue}
               </span>
             </>
          )}
        </div>
      </div>

      {/* Group Value Selection View */}
      {groupBy && !selectedGroupValue && (
        <div className="space-y-4">
           <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">
             Select {groupBy}
           </h3>
           <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
             {uniqueGroupValues.map(val => (
               <button
                 key={val}
                 onClick={() => handleValueSelect(val)}
                 className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm hover:border-rose-300 hover:shadow-md transition-all text-left group"
               >
                 <h4 className="font-bold text-lg text-slate-700 group-hover:text-rose-600 mb-1">{val}</h4>
                 <p className="text-xs text-slate-400">
                   {categoryVideos.filter(v => v.customAttributes?.[groupBy] === val).length} videos
                 </p>
               </button>
             ))}
           </div>
           {uniqueGroupValues.length === 0 && (
             <div className="text-center py-10 text-slate-400">
               No videos have the attribute "{groupBy}" yet.
             </div>
           )}
        </div>
      )}

      {/* Video List View (Default or Filtered) */}
      {(!groupBy || selectedGroupValue) && (
        <>
          {groupBy && selectedGroupValue && (
            <button 
              onClick={() => setSelectedGroupValue(null)}
              className="mb-4 text-xs font-bold text-slate-500 hover:text-rose-500 flex items-center gap-1"
            >
              &larr; Back to all {groupBy}s
            </button>
          )}

          {nextVideo && (
            <div className="mb-8">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">
                {groupBy ? `Next in ${selectedGroupValue}` : "Today's Task"}
              </h3>
              <button
                onClick={() => onSelectVideo(nextVideo)}
                className="w-full flex flex-col md:flex-row gap-4 p-4 bg-gradient-to-br from-rose-500 to-red-600 rounded-3xl shadow-lg shadow-rose-200 text-left group active:scale-[0.98] transition-all"
              >
                <div className="w-full md:w-48 aspect-video rounded-xl overflow-hidden bg-black/20 shadow-inner shrink-0 relative">
                  <img src={nextVideo.thumbnailUrl} alt={nextVideo.title} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white ml-1" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col justify-center text-white py-2">
                  <span className="bg-white/20 w-fit text-[10px] font-bold px-2 py-1 rounded-lg mb-2 backdrop-blur-md">
                    Up Next
                  </span>
                  <h4 className="font-bold text-lg leading-tight mb-2 line-clamp-2">
                    {nextVideo.title}
                  </h4>
                  <p className="text-rose-100 text-sm font-medium flex items-center gap-2">
                    Click to start watching &rarr;
                  </p>
                </div>
              </button>
            </div>
          )}

          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">
              {groupBy ? `All ${selectedGroupValue} Videos` : "All Videos"}
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedVideos.map((video) => (
                <button
                  key={video.id}
                  onClick={() => onSelectVideo(video)}
                  className={`group bg-white rounded-2xl overflow-hidden border transition-all hover:shadow-xl text-left flex flex-col ${
                    nextVideo?.id === video.id ? 'border-rose-200 ring-2 ring-rose-100 shadow-lg shadow-rose-100' : 'border-slate-100 shadow-sm hover:border-slate-200'
                  }`}
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                    <img src={video.thumbnailUrl} alt={video.title} className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${category.completedVideoIds?.includes(video.id) ? 'grayscale contrast-50' : ''}`} />
                    
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />

                    {category.completedVideoIds?.includes(video.id) && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[1px]">
                        <div className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg transform translate-y-2 opacity-90">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          Completed
                        </div>
                      </div>
                    )}
                    
                    {!category.completedVideoIds?.includes(video.id) && (
                       <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="w-12 h-12 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-xl transform scale-75 group-hover:scale-100 transition-transform">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-rose-600 ml-1" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                             </svg>
                          </div>
                       </div>
                    )}

                    {groupBy && video.customAttributes?.[groupBy] && (
                       <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded-md">
                         {video.customAttributes[groupBy]}
                       </div>
                    )}
                  </div>
                  
                  <div className="p-4 flex flex-col flex-1">
                    <h4 className="font-bold text-slate-800 text-sm leading-snug line-clamp-2 mb-2 group-hover:text-rose-600 transition-colors">
                      {video.title}
                    </h4>
                    
                    {/* Placeholder for future metadata like duration or channel if available */}
                    <div className="mt-auto flex items-center gap-2">
                       {/* You can add more badges here if needed */}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {displayedVideos.length === 0 && (
              <div className="py-20 text-center">
                <div className="text-4xl mb-2 opacity-20">📭</div>
                <p className="text-slate-400 text-sm">No videos found.</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};