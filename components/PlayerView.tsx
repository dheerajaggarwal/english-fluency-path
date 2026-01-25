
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
  const [showHelp, setShowHelp] = useState(false);
  const [useNoCookie, setUseNoCookie] = useState(false);

  const handleComplete = () => {
    setMarked(true);
    setTimeout(() => {
      onComplete();
    }, 1500);
  };

  // Error 153 is often caused by 'origin' parameter conflicts or 'modestbranding' 
  // in specific browser environments. We use a stripped-back URL format.
  const baseUrl = useNoCookie ? 'www.youtube-nocookie.com' : 'www.youtube.com';
  const embedUrl = `https://${baseUrl}/embed/${video.youtubeId}?rel=0&enablejsapi=1`;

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
            key={`${video.id}-${useNoCookie}`}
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
          <div className="mb-6">
            <h2 className="text-lg font-bold text-white mb-1 leading-tight">{video.title}</h2>
            
            <div className="flex gap-4 items-center mt-2">
              <button 
                onClick={() => setShowHelp(!showHelp)}
                className="text-rose-400 text-[10px] font-bold uppercase tracking-tighter flex items-center gap-1 opacity-80"
              >
                {showHelp ? 'Hide Help' : 'Fix Error 153?'}
                <svg xmlns="http://www.w3.org/2000/svg" className={`h-3 w-3 transition-transform ${showHelp ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
              
              <button 
                onClick={() => setUseNoCookie(!useNoCookie)}
                className="text-blue-400 text-[10px] font-bold uppercase tracking-tighter flex items-center gap-1 opacity-80"
              >
                Switch Player Mode
              </button>
            </div>
            
            {showHelp && (
              <div className="mt-4 p-4 bg-slate-800/80 rounded-2xl border border-slate-700 text-[11px] text-slate-300 leading-relaxed animate-in slide-in-from-top-2">
                <p className="mb-3">
                  <span className="text-rose-400 font-bold block mb-1">Why is this happening?</span>
                  Error 153/150 usually means the video owner has blocked embedding for this specific video. You can't fix it from here, but you can bypass it:
                </p>
                <div className="space-y-2">
                  <a 
                    href={video.youtubeUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 bg-rose-600 text-white py-3 rounded-xl font-black transition-all active:scale-95 shadow-lg shadow-rose-900/40"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    WATCH ON YOUTUBE
                  </a>
                  <p className="text-center text-[10px] text-slate-500 italic">
                    Open, watch, then come back here to mark it complete!
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-auto space-y-4">
            {marked ? (
              <div className="flex flex-col items-center justify-center py-6 animate-in zoom-in duration-300">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white mb-3 shadow-lg shadow-green-500/40">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <p className="text-green-400 font-black text-xl tracking-tight">PROGRESS SAVED!</p>
              </div>
            ) : (
              <button 
                onClick={handleComplete}
                className="w-full bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white py-5 rounded-2xl font-black text-lg shadow-2xl shadow-rose-900/40 flex items-center justify-center gap-3 active:scale-[0.97] transition-all border-b-4 border-rose-800"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                MARK AS WATCHED
              </button>
            )}
            
            <p className="text-center text-[10px] text-slate-500 font-medium">
              Daily task for {category.name}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
