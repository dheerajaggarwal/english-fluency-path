
import React, { useState } from 'react';
import { Video, Category } from '../types';

interface PlayerViewProps {
  video: Video;
  category: Category;
  onComplete: () => void;
  onBack: () => void;
}

export const PlayerView: React.FC<PlayerViewProps> = ({ video, category, onComplete, onBack }) => {
  const [marked, setMarked] = useState(false);

  const handleComplete = () => {
    setMarked(true);
    setTimeout(() => {
      onComplete();
    }, 1500);
  };

  const embedUrl = `https://www.youtube.com/embed/${video.youtubeId}?rel=0&enablejsapi=1`;

  return (
    <div className="flex flex-col h-full bg-slate-950 animate-in fade-in zoom-in duration-300 relative">
      {/* Header Overlay */}
      <div className="p-4 flex items-center justify-between absolute top-0 left-0 w-full z-20 bg-gradient-to-b from-black/90 to-transparent">
        <button 
          onClick={onBack} 
          className="text-white p-2 bg-white/10 rounded-full backdrop-blur-md transition-transform active:scale-90 border border-white/10"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </button>
        <div className="text-white text-[10px] font-bold uppercase tracking-widest bg-rose-600 px-3 py-1 rounded-full shadow-lg border border-rose-400/30">
          {category.name}
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center">
        {/* Video Frame */}
        <div className="aspect-video w-full bg-black flex items-center justify-center relative shadow-2xl overflow-hidden">
          <iframe
            key={video.id}
            width="100%"
            height="100%"
            src={embedUrl}
            title={video.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            className="z-10 relative"
          ></iframe>
          
          {/* Background Glow */}
          <div className="absolute inset-0 bg-rose-500/10 blur-3xl rounded-full"></div>
        </div>
        
        {/* Controls and Info */}
        <div className="bg-slate-900 p-6 flex-1 flex flex-col border-t border-slate-800">
          <div className="flex items-start justify-between gap-4 mb-6">
            <h2 className="text-lg font-bold text-white leading-tight flex-1">{video.title}</h2>
            
            <div className="shrink-0">
              {marked ? (
                <div className="flex items-center gap-2 text-green-400 font-black text-sm animate-in zoom-in duration-300">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white shadow-lg">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span>DONE!</span>
                </div>
              ) : (
                <button 
                  onClick={handleComplete}
                  className="bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white px-4 py-2 rounded-xl font-bold text-xs shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  MARK DONE
                </button>
              )}
            </div>
          </div>

          <div className="mt-auto">
            <p className="text-center text-[10px] text-slate-500 font-medium">
              Daily task for {category.name}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
