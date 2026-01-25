
import React, { useState, useEffect, useRef } from 'react';
import { View, Category, Video, AppState, CategoryType } from './types';
import { INITIAL_STATE } from './constants';
import { Layout } from './components/Layout';
import { CategoryGrid } from './components/CategoryGrid';
import { MotivationSection } from './components/MotivationSection';
import { VideoList } from './components/VideoList';
import { PlayerView } from './components/PlayerView';
import { AdminPanel } from './components/AdminPanel';
import { AudioRecorder } from './components/AudioRecorder';
import { WritingForm } from './components/WritingForm';
import { getMotivation, getAudioFeedback, getWritingFeedback } from './services/geminiService';

const API_BASE = '/api';

function App() {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [activeView, setActiveView] = useState<View>('home');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const isInitialMount = useRef(true);

  const selectedCategory = state.categories.find(c => c.id === selectedCategoryId) || null;

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log(`Attempting to fetch state from ${API_BASE}/state ...`);
      const response = await fetch(`${API_BASE}/state`);
      if (response.ok) {
        const data = await response.json();
        setState(data);
        console.log("Successfully connected to secure backend.");
      } else {
        setError(`Backend returned status: ${response.status}`);
      }
    } catch (err) {
      console.error("Connectivity error:", err);
      setError("Failed to connect. This is likely due to the self-signed certificate.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (loading || error) return;

    const saveData = async () => {
      setSyncing(true);
      try {
        const response = await fetch(`${API_BASE}/state`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(state),
        });
        if (!response.ok) throw new Error(`Status ${response.status}`);
      } catch (err) {
        console.error("Save failed:", err);
      } finally {
        setTimeout(() => setSyncing(false), 500); 
      }
    };

    const timeoutId = setTimeout(saveData, 1000);
    return () => clearTimeout(timeoutId);
  }, [state, loading, error]);

  const handleSelectCategory = (cat: Category) => {
    setSelectedCategoryId(cat.id);
    setActiveView('category');
  };

  const handleSelectVideo = (vid: Video) => {
    setSelectedVideo(vid);
    setActiveView('player');
  };

  const extractYoutubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const handleCompleteCategory = () => {
    if (!selectedCategory) return;
    const today = new Date().toISOString();
    const isAlreadyDone = (cat: Category) => {
      if (!cat.lastWatchedDate) return false;
      return cat.lastWatchedDate.split('T')[0] === today.split('T')[0];
    };

    setState(prev => {
      const updatedCategories = prev.categories.map(c => {
        if (c.id === selectedCategory.id) {
          if (isAlreadyDone(c)) return c;
          let newStreak = c.streakCount;
          if (c.lastWatchedDate) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];
            const lastWatchedStr = c.lastWatchedDate.split('T')[0];
            if (lastWatchedStr === yesterdayStr) newStreak += 1;
            else if (lastWatchedStr !== today.split('T')[0]) newStreak = 1;
          } else {
            newStreak = 1;
          }
          return { 
            ...c, 
            lastWatchedDate: today, 
            streakCount: newStreak,
            completedVideoIds: selectedVideo ? [...(c.completedVideoIds || []), selectedVideo.id] : (c.completedVideoIds || [])
          };
        }
        return c;
      });
      return { ...prev, categories: updatedCategories };
    });
    setActiveView('home');
    setSelectedCategoryId(null);
    setSelectedVideo(null);
  };

  const markCategoryAsDone = (catId: string) => {
    const today = new Date().toISOString();
    setState(prev => {
      const updatedCategories = prev.categories.map(c => {
        if (c.id === catId) {
          if (c.lastWatchedDate?.split('T')[0] === today.split('T')[0]) return c;
          let newStreak = c.streakCount;
          if (c.lastWatchedDate) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];
            const lastWatchedStr = c.lastWatchedDate.split('T')[0];
            if (lastWatchedStr === yesterdayStr) newStreak += 1;
            else if (lastWatchedStr !== today.split('T')[0]) newStreak = 1;
          } else {
            newStreak = 1;
          }
          return { ...c, lastWatchedDate: today, streakCount: newStreak };
        }
        return c;
      });
      return { ...prev, categories: updatedCategories };
    });
  };

  const handleSaveAudio = (blob: Blob, duration: number) => {
    if (!selectedCategory) return;
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = () => {
      const base64data = reader.result as string;
      const newEntry = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        url: base64data
      };
      
      setState(prev => {
        const updatedCats = prev.categories.map(c => 
          c.id === selectedCategory.id 
            ? { ...c, audioIds: [...(c.audioIds || []), newEntry.id] } 
            : c
        );
        return { 
          ...prev, 
          audioEntries: [...(prev.audioEntries || []), newEntry],
          categories: updatedCats
        };
      });
      markCategoryAsDone(selectedCategory.id);
    };
  };

  const handleDeleteAudio = (id: string) => {
    setState(prev => ({
      ...prev,
      audioEntries: prev.audioEntries.filter(e => e.id !== id),
      categories: prev.categories.map(c => ({
        ...c,
        audioIds: c.audioIds?.filter(aid => aid !== id) || []
      }))
    }));
  };

  const handleGetAudioFeedback = async (id: string, audioUrl: string) => {
    const feedback = await getAudioFeedback(audioUrl);
    if (feedback) {
      setState(prev => ({
        ...prev,
        audioEntries: prev.audioEntries.map(e => e.id === id ? { ...e, feedback } : e)
      }));
    } else {
      alert("Failed to generate AI feedback. Please try again.");
    }
  };

  const handleGetWritingFeedback = async (id: string, title: string, content: string) => {
    const feedback = await getWritingFeedback(title, content);
    if (feedback) {
      setState(prev => ({
        ...prev,
        writeEntries: prev.writeEntries.map(e => e.id === id ? { ...e, feedback } : e)
      }));
    } else {
      alert("Failed to generate AI feedback. Please try again.");
    }
  };

  const handleSaveWriting = (title: string, content: string) => {
    if (!selectedCategory) return;
    const newEntry = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      content,
      timestamp: new Date().toISOString()
    };

    setState(prev => {
      const updatedCats = prev.categories.map(c => 
        c.id === selectedCategory.id 
          ? { ...c, writeIds: [...(c.writeIds || []), newEntry.id] } 
          : c
      );
      return { 
        ...prev, 
        writeEntries: [...(prev.writeEntries || []), newEntry],
        categories: updatedCats
      };
    });
    markCategoryAsDone(selectedCategory.id);
  };

  const handleAddCategory = (name: string, type: CategoryType) => {
    const newCat: Category = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      type,
      videoIds: [],
      audioIds: [],
      writeIds: [],
      completedVideoIds: [],
      lastWatchedDate: null,
      streakCount: 0
    };
    setState(prev => ({ ...prev, categories: [...prev.categories, newCat] }));
  };

  const handleDeleteCategory = (id: string) => {
    setState(prev => ({ ...prev, categories: prev.categories.filter(c => c.id !== id) }));
  };

  const handleAddVideo = (title: string, url: string, catId: string) => {
    const yid = extractYoutubeId(url);
    if (!yid) { alert("Invalid YouTube URL"); return; }
    const newVid: Video = {
      id: Math.random().toString(36).substr(2, 9),
      title, youtubeUrl: url, youtubeId: yid,
      thumbnailUrl: `https://img.youtube.com/vi/${yid}/hqdefault.jpg`
    };
    setState(prev => {
      const updatedCats = prev.categories.map(c => c.id === catId ? { ...c, videoIds: [...c.videoIds, newVid.id] } : c);
      return { ...prev, videos: [...prev.videos, newVid], categories: updatedCats };
    });
  };

  const handleDeleteVideo = (id: string) => {
    setState(prev => ({
      ...prev,
      videos: prev.videos.filter(v => v.id !== id),
      categories: prev.categories.map(c => ({ ...c, videoIds: c.videoIds.filter(vidId => vidId !== id) }))
    }));
  };

  const handleUpdateVideoTitle = (id: string, newTitle: string) => {
    setState(prev => ({ ...prev, videos: prev.videos.map(v => v.id === id ? { ...v, title: newTitle } : v) }));
  };

  const handleUpdateCategory = (id: string, newName: string) => {
    setState(prev => ({ ...prev, categories: prev.categories.map(c => c.id === id ? { ...c, name: newName } : c) }));
  };

  const handleResetData = () => { if (confirm("Reset to defaults?")) setState(INITIAL_STATE); };
  const handleImportData = (data: AppState) => { setState(data); alert("Imported!"); };

  if (loading || error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white p-8 text-center">
        <div className={`w-16 h-16 border-4 border-rose-500 border-t-transparent rounded-full mb-6 ${loading ? 'animate-spin' : ''}`}></div>
        <h1 className="text-2xl font-black text-slate-800 mb-2">
          {loading ? 'Connecting to Backend...' : 'Connectivity Issue'}
        </h1>
        {error && (
          <div className="max-w-sm space-y-4">
            <p className="text-slate-500 text-sm leading-relaxed">
              Ensure the backend is running. If you're having trouble, check the connection:
            </p>
            <a 
              href="http://127.0.0.1:3003/api/state" 
              target="_blank" 
              className="inline-block bg-slate-100 text-slate-700 px-4 py-2 rounded-lg font-mono text-xs border border-slate-200 hover:bg-slate-200 transition-colors"
            >
              http://127.0.0.1:3003/api/state
            </a>
            <div className="pt-4">
              <button 
                onClick={fetchData}
                className="bg-rose-500 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-rose-200 active:scale-95 transition-all w-full"
              >
                Retry Connection
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const completedToday = state.categories.filter(c => c.lastWatchedDate?.split('T')[0] === new Date().toISOString().split('T')[0]).length;
  const totalStreak = state.categories.reduce((acc, curr) => Math.max(acc, curr.streakCount), 0);

  return (
    <Layout activeView={activeView} onNavigate={setActiveView}>
      <div className={`fixed top-20 right-8 z-50 transition-all duration-500 ${syncing ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
        <div className="bg-slate-900 text-white text-[10px] font-black tracking-widest px-4 py-2 rounded-full shadow-2xl flex items-center gap-3">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          SAVING...
        </div>
      </div>

      {activeView === 'home' && (
        <div className="pb-20">
          <div className="pt-8 mb-8">
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter leading-none mb-4">
              Daily Goals
            </h2>
            <p className="text-slate-400 text-lg">One video per category. Every single day.</p>
          </div>
          <MotivationSection completedCount={completedToday} totalCount={state.categories.length} streak={totalStreak} />
          <CategoryGrid categories={state.categories} videos={state.videos} onSelectCategory={handleSelectCategory} />
        </div>
      )}

      {activeView === 'category' && selectedCategory && (
        <>
          {selectedCategory.type === 'video' && (
            <VideoList category={selectedCategory} allVideos={state.videos} onSelectVideo={handleSelectVideo} onBack={() => { setActiveView('home'); setSelectedCategoryId(null); }} />
          )}
          {selectedCategory.type === 'audio' && (
            <AudioRecorder 
              category={selectedCategory} 
              entries={(state.audioEntries || []).filter(e => selectedCategory.audioIds?.includes(e.id))} 
              onSave={handleSaveAudio} 
              onDelete={handleDeleteAudio}
              onGetFeedback={handleGetAudioFeedback}
              onBack={() => { setActiveView('home'); setSelectedCategoryId(null); }} 
            />
          )}
          {selectedCategory.type === 'write' && (
            <WritingForm 
              category={selectedCategory} 
              entries={(state.writeEntries || []).filter(e => selectedCategory.writeIds?.includes(e.id))} 
              onSave={handleSaveWriting} 
              onGetFeedback={handleGetWritingFeedback}
              onBack={() => { setActiveView('home'); setSelectedCategoryId(null); }} 
            />
          )}
        </>
      )}

      {activeView === 'player' && selectedVideo && selectedCategory && (
        <PlayerView video={selectedVideo} category={selectedCategory} onComplete={handleCompleteCategory} onBack={() => setActiveView('category')} />
      )}

      {activeView === 'admin' && (
        <AdminPanel 
          categories={state.categories} videos={state.videos}
          onAddCategory={handleAddCategory} onDeleteCategory={handleDeleteCategory} onUpdateCategory={handleUpdateCategory}
          onAddVideo={handleAddVideo} onDeleteVideo={handleDeleteVideo}
          onUpdateVideoTitle={handleUpdateVideoTitle} onResetData={handleResetData} onImportData={handleImportData}
        />
      )}
    </Layout>
  );
}

export default App;
