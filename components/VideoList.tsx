
import React from 'react';
import { Video, Category } from '../types';

interface VideoListProps {
  category: Category;
  allVideos: Video[];
  onSelectVideo: (video: Video) => void;
  onBack: () => void;
}

export const VideoList: React.FC<VideoListProps> = ({ category, allVideos, onSelectVideo, onBack }) => {
  const categoryVideos = allVideos.filter(v => category.videoIds.includes(v.id));

  return (
    <div className="px-6 py-6 animate-in slide-in-from-right duration-300">
      <button 
        onClick={onBack}
        className="mb-6 flex items-center gap-1 text-rose-500 font-bold text-sm"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Dashboard
      </button>

      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">{category.name}</h2>
        <p className="text-slate-400 text-sm mt-1">{categoryVideos.length} videos curated for you.</p>
      </div>

      <div className="space-y-4">
        {categoryVideos.map((video) => (
          <button
            key={video.id}
            onClick={() => onSelectVideo(video)}
            className="w-full flex gap-4 p-3 bg-white rounded-2xl border border-slate-100 shadow-sm active:scale-[0.98] transition-transform text-left"
          >
            <div className="w-24 shrink-0 aspect-video rounded-lg overflow-hidden bg-slate-200">
              <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col justify-center overflow-hidden">
              <h4 className="font-bold text-slate-800 text-sm line-clamp-2 leading-tight">
                {video.title}
              </h4>
              {category.completedVideoIds?.includes(video.id) ? (
                <span className="text-xs text-green-500 font-bold mt-1 flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Watched
                </span>
              ) : (
                <span className="text-xs text-rose-500 font-medium mt-1 flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                  Watch Now
                </span>
              )}
            </div>
          </button>
        ))}

        {categoryVideos.length === 0 && (
          <div className="py-20 text-center">
            <div className="text-4xl mb-2 opacity-20">📭</div>
            <p className="text-slate-400 text-sm">No videos in this category yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};
