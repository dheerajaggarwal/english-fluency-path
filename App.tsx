
import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useParams, Navigate } from 'react-router-dom';
import { View, Category, Video, CategoryType, UserData, ContentState } from './types';
import { Layout } from './components/Layout';
import { CategoryGrid } from './components/CategoryGrid';
import { MotivationSection } from './components/MotivationSection';
import { ProficiencyBadge } from './components/ProficiencyBadge';
import { VideoList } from './components/VideoList';
import { PlayerView } from './components/PlayerView';
import { AdminPanel } from './components/AdminPanel';
import { AudioRecorder } from './components/AudioRecorder';
import { WritingForm } from './components/WritingForm';
import { Auth } from './components/Auth';
import { StreakStrip } from './components/StreakStrip';
import { getAudioFeedback, getWritingFeedback } from './services/geminiService';
import { getLocalDateString } from './constants';

const API_BASE = '/api';

const AppContent = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<{ id: string; username: string; role: string } | null>(() => {
    const storedUser = localStorage.getItem('fluency_user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  
  // Split State
  const [content, setContent] = useState<ContentState>({ categories: [], videos: [] });
  const [userData, setUserData] = useState<UserData | null>(null);

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const isInitialMount = useRef(true);

  // --- Data Fetching ---

  const loadData = async (userId: string) => {
    setInitialLoading(true);
    try {
      await Promise.all([
        fetchContent(),
        fetchUserData(userId)
      ]);
    } catch (err) {
      console.error("Initial load failed", err);
    } finally {
      setInitialLoading(false);
    }
  };

  const fetchContent = async () => {
    try {
      const res = await fetch(`${API_BASE}/content`);
      if (res.ok) setContent(await res.json());
    } catch (err) { console.error("Fetch content failed", err); }
  };

  const fetchUserData = async (userId: string) => {
    // ... logic ... (keep simplified here as it's part of loadData now)
    try {
      const res = await fetch(`${API_BASE}/user/${userId}`);
      if (res.ok) setUserData(await res.json());
    } catch (err) { console.error("Connectivity error", err); } 
  };

  // Restore session on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('fluency_user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      loadData(parsedUser.id);
    } else {
      setInitialLoading(false);
    }
  }, []);

  const handleLogin = (id: string, username: string, role: string) => {
    const userObj = { id, username, role };
    setUser(userObj);
    localStorage.setItem('fluency_user', JSON.stringify(userObj));
    loadData(id);
    navigate('/');
  };

  const handleLogout = () => {
    localStorage.removeItem('fluency_user');
    setUser(null);
    setUserData(null);
    navigate('/login');
  };

  // --- Data Saving ---

  useEffect(() => {
    if (isInitialMount.current) { isInitialMount.current = false; return; }
    if (!user || !userData || loading) return;

    const saveUserData = async () => {
      setSyncing(true);
      try {
        await fetch(`${API_BASE}/user/${user.id}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            requesterId: user.id, 
            data: userData 
          }),
        });
      } catch (err) { console.error("Save failed:", err); }
      finally { setTimeout(() => setSyncing(false), 500); }
    };

    const timeoutId = setTimeout(saveUserData, 1000);
    return () => clearTimeout(timeoutId);
  }, [userData, user]);

  // Sync role from userData (server source of truth) to user session
  useEffect(() => {
    if (userData && user && userData.role !== user.role) {
      console.log(`Syncing user role from ${user.role} to ${userData.role}`);
      const updatedUser = { ...user, role: userData.role };
      setUser(updatedUser);
      localStorage.setItem('fluency_user', JSON.stringify(updatedUser));
    }
  }, [userData, user]);

  // Admin Only: Save Content
  const saveContent = async (newContent: ContentState) => {
    if (user?.role !== 'admin') return;
    try {
      const response = await fetch(`${API_BASE}/content`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, content: newContent }),
      });
      if (!response.ok) throw new Error("Failed to save global content");
      setContent(newContent);
    } catch (err) { 
      console.error(err);
      throw err; 
    }
  };

  // --- Handlers (State Updaters) ---

  const handleToggleGoal = (catId: string) => {
    if (!userData) return;
    const isActive = userData.activeCategoryIds.includes(catId);
    setUserData(prev => prev ? ({
      ...prev,
      activeCategoryIds: isActive 
        ? prev.activeCategoryIds.filter(id => id !== catId)
        : [...prev.activeCategoryIds, catId]
    }) : null);
  };

  const markCategoryAsDone = (catId: string, videoId?: string) => {
    if (!userData) return;
    
    const today = getLocalDateString();
    console.log("Marking category done. Today:", today);
    
    const currentProgress = userData.categoryProgress[catId] || { 
      streakCount: 0, lastWatchedDate: null, completedVideoIds: [], audioIds: [], writeIds: [] 
    };

    const lastDate = currentProgress.lastWatchedDate ? getLocalDateString(new Date(currentProgress.lastWatchedDate)) : null;
    const isDoneToday = lastDate === today;
    
    let newStreak = currentProgress.streakCount;
    
    if (!isDoneToday) {
      if (lastDate) {
        const yesterday = new Date(); 
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = getLocalDateString(yesterday);
        
        if (lastDate === yesterdayStr) newStreak++;
        else newStreak = 1;
      } else newStreak = 1;
    }

    const newCompletedVideos = videoId 
      ? [...(currentProgress.completedVideoIds || []), videoId]
      : currentProgress.completedVideoIds;

    // Check if ALL active categories are done today (including the one just updated)
    const activeIds = userData.activeCategoryIds;
    const allDone = activeIds.every(id => {
      if (id === catId) return true; // Just marked done
      const prog = userData.categoryProgress[id];
      if (!prog || !prog.lastWatchedDate) return false;
      return getLocalDateString(new Date(prog.lastWatchedDate)) === today;
    });

    console.log("All active categories done?", allDone);
    console.log("Active Categories:", activeIds);

    const newDailyCompletions = allDone && !userData.dailyCompletions?.includes(today)
      ? [...(userData.dailyCompletions || []), today]
      : userData.dailyCompletions || [];
    
    console.log("New Daily Completions:", newDailyCompletions);

    setUserData(prev => prev ? ({
      ...prev,
      dailyCompletions: newDailyCompletions,
      categoryProgress: {
        ...prev.categoryProgress,
        [catId]: {
          ...currentProgress,
          lastWatchedDate: new Date().toISOString(), // Keep ISO for storage
          streakCount: newStreak,
          completedVideoIds: newCompletedVideos
        }
      }
    }) : null);
  };

  const handleSaveAudio = (catId: string, blob: Blob, duration: number, title: string, imageUrl?: string) => {
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = () => {
      const newEntry = {
        id: Math.random().toString(36).substr(2, 9),
        title,
        timestamp: new Date().toISOString(),
        url: reader.result as string,
        imageUrl
      };
      
      setUserData(prev => {
        if (!prev) return null;
        
        const currentProgress = prev.categoryProgress[catId] || { 
          streakCount: 0, lastWatchedDate: null, completedVideoIds: [], audioIds: [], writeIds: [] 
        };

        // Logic from markCategoryAsDone
        const today = getLocalDateString();
        const lastDate = currentProgress.lastWatchedDate ? getLocalDateString(new Date(currentProgress.lastWatchedDate)) : null;
        const isDoneToday = lastDate === today;
        
        let newStreak = currentProgress.streakCount;
        
        if (!isDoneToday) {
          if (lastDate) {
            const yesterday = new Date(); 
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = getLocalDateString(yesterday);
            if (lastDate === yesterdayStr) newStreak++;
            else newStreak = 1;
          } else newStreak = 1;
        }

        // Check daily completion
        const activeIds = prev.activeCategoryIds;
        const allDone = activeIds.every(id => {
          if (id === catId) return true; // Will be done after this update
          const prog = prev.categoryProgress[id];
          if (!prog || !prog.lastWatchedDate) return false;
          return getLocalDateString(new Date(prog.lastWatchedDate)) === today;
        });

        const newDailyCompletions = allDone && !prev.dailyCompletions?.includes(today)
          ? [...(prev.dailyCompletions || []), today]
          : prev.dailyCompletions || [];

        return {
          ...prev,
          audioEntries: [...(prev.audioEntries || []), newEntry],
          dailyCompletions: newDailyCompletions,
          categoryProgress: {
            ...prev.categoryProgress,
            [catId]: {
              ...currentProgress,
              audioIds: [...(currentProgress.audioIds || []), newEntry.id],
              lastWatchedDate: new Date().toISOString(),
              streakCount: newStreak
            }
          }
        };
      });
    };
  };

  const handleSaveWriting = (catId: string, title: string, content: string, imageUrl?: string) => {
    const newEntry = {
      id: Math.random().toString(36).substr(2, 9),
      title, content, imageUrl, timestamp: new Date().toISOString()
    };

          setUserData(prev => {

            if (!prev) return null;

            

            console.log("Updating UserData. Prev:", prev);

    

            const currentProgress = prev.categoryProgress[catId] || { 

              streakCount: 0, lastWatchedDate: null, completedVideoIds: [], audioIds: [], writeIds: [] 

            };

    

            // Logic from markCategoryAsDone

            const today = getLocalDateString();

    
      const lastDate = currentProgress.lastWatchedDate ? getLocalDateString(new Date(currentProgress.lastWatchedDate)) : null;
      const isDoneToday = lastDate === today;
      
      let newStreak = currentProgress.streakCount;
      
      if (!isDoneToday) {
        if (lastDate) {
          const yesterday = new Date(); 
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = getLocalDateString(yesterday);
          if (lastDate === yesterdayStr) newStreak++;
          else newStreak = 1;
        } else newStreak = 1;
      }

      const activeIds = prev.activeCategoryIds;
      const allDone = activeIds.every(id => {
        if (id === catId) return true;
        const prog = prev.categoryProgress[id];
        if (!prog || !prog.lastWatchedDate) return false;
        return getLocalDateString(new Date(prog.lastWatchedDate)) === today;
      });

      const newDailyCompletions = allDone && !prev.dailyCompletions?.includes(today)
        ? [...(prev.dailyCompletions || []), today]
        : prev.dailyCompletions || [];

      return {
        ...prev,
        writeEntries: [...(prev.writeEntries || []), newEntry],
        dailyCompletions: newDailyCompletions,
        categoryProgress: {
          ...prev.categoryProgress,
          [catId]: {
            ...currentProgress,
            writeIds: [...(currentProgress.writeIds || []), newEntry.id],
            lastWatchedDate: new Date().toISOString(),
            streakCount: newStreak
          }
        }
      };
    });
  };

  // Feedback Handlers
  const handleGetAudioFeedback = async (id: string, url: string) => {
    const result = await getAudioFeedback(url);
    if(result && userData) {
      setUserData({
        ...userData,
        audioEntries: userData.audioEntries.map(e => e.id === id ? { ...e, feedback: result.feedback, proficiencyLevel: result.level as any } : e)
      });
    }
  };

  const handleGetWritingFeedback = async (id: string, title: string, content: string) => {
    const result = await getWritingFeedback(title, content);
    if(result && userData) {
      setUserData({
        ...userData,
        writeEntries: userData.writeEntries.map(e => e.id === id ? { ...e, feedback: result.feedback, proficiencyLevel: result.level as any } : e)
      });
    }
  };

  // Admin Handlers
  const handleAddCategory = (name: string, description: string, type: CategoryType, icon: string) => {
    const newCat: Category = {
      id: Math.random().toString(36).substr(2, 9),
      name, description, type, icon, videoIds: []
    };
    saveContent({ ...content, categories: [...content.categories, newCat] });
  };

  const handleDeleteCategory = (id: string) => {
    saveContent({ ...content, categories: content.categories.filter(c => c.id !== id) });
  };

  const handleUpdateCategory = (id: string, newName: string, newDescription: string, newIcon: string) => {
    saveContent({
      ...content,
      categories: content.categories.map(c => c.id === id ? { ...c, name: newName, description: newDescription, icon: newIcon } : c)
    });
  };

  const handleAddVideo = (title: string, url: string, catId: string, customAttributes?: Record<string, string>) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    const youtubeId = (match && match[2].length === 11) ? match[2] : null;
    if(!youtubeId) return;

    const newVid: Video = {
      id: Math.random().toString(36).substr(2, 9),
      title, youtubeUrl: url, youtubeId,
      thumbnailUrl: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
      customAttributes
    };

    const updatedCats = content.categories.map(c => c.id === catId ? { ...c, videoIds: [...c.videoIds, newVid.id] } : c);
    saveContent({ categories: updatedCats, videos: [...content.videos, newVid] });
  };

  const handleAddVideos = async (videosToAdd: { title: string; url: string; categoryId: string; customAttributes?: Record<string, string> }[]) => {
    const newVideos: Video[] = [];
    const categoryUpdates: Record<string, string[]> = {}; // catId -> videoIds

    videosToAdd.forEach(v => {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
      const match = v.url.match(regExp);
      const youtubeId = (match && match[2].length === 11) ? match[2] : null;
      
      if (youtubeId) {
        const newVid: Video = {
          id: Math.random().toString(36).substr(2, 9),
          title: v.title,
          youtubeUrl: v.url,
          youtubeId,
          thumbnailUrl: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
          customAttributes: v.customAttributes
        };
        newVideos.push(newVid);
        
        if (!categoryUpdates[v.categoryId]) {
          categoryUpdates[v.categoryId] = [];
        }
        categoryUpdates[v.categoryId].push(newVid.id);
      }
    });

    if (newVideos.length === 0) return;

    const updatedCats = content.categories.map(c => {
      if (categoryUpdates[c.id]) {
        return { ...c, videoIds: [...c.videoIds, ...categoryUpdates[c.id]] };
      }
      return c;
    });

    try {
      await saveContent({ categories: updatedCats, videos: [...content.videos, ...newVideos] });
      alert(`Successfully imported ${newVideos.length} videos.`);
    } catch (e) {
      alert("Failed to save imported videos.");
    }
  };

  const handleDeleteVideo = (id: string) => {
    saveContent({ 
      ...content, 
      videos: content.videos.filter(v => v.id !== id),
    });
  };

  const handleUpdateVideoTitle = (id: string, newTitle: string) => {
    saveContent({
      ...content,
      videos: content.videos.map(v => v.id === id ? { ...v, title: newTitle } : v)
    });
  };

  const handleResetData = () => { 
    if (confirm("Reset Global Content to defaults?")) {
      saveContent({ categories: [], videos: [] });
    }
  };
  
  const handleImportData = async (data: AppState) => { 
    if (data.content) {
      try {
        await saveContent(data.content);
        alert("Global Content Imported!");
      } catch (e) {
        alert("Failed to import global content. Please try again.");
      }
    } else {
      alert("Invalid file format.");
    }
  };

  // --- Route Components ---

  const categoriesWithProgress = content.categories.map(cat => {
    const progress = userData?.categoryProgress[cat.id] || { 
      streakCount: 0, lastWatchedDate: null, completedVideoIds: [], audioIds: [], writeIds: [] 
    };
    return { ...cat, ...progress };
  });

  const HomeRoute = () => {
    const myCategories = categoriesWithProgress.filter(c => userData?.activeCategoryIds.includes(c.id));
    const otherCategories = categoriesWithProgress.filter(c => !userData?.activeCategoryIds.includes(c.id));
    const completedToday = myCategories.filter(c => c.lastWatchedDate?.split('T')[0] === new Date().toISOString().split('T')[0]).length;
    const totalStreak = myCategories.reduce((acc, curr) => Math.max(acc, curr.streakCount || 0), 0);

    return (
      <div className="pb-20">
        <div className="pt-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter leading-none mb-4">
              Fluency Goals
            </h2>
            <p className="text-slate-400 text-lg">Practice daily. Level up your English.</p>
          </div>
          
          {userData && (
            <div className="w-full md:w-auto md:min-w-[300px]">
               <ProficiencyBadge userData={userData} />
            </div>
          )}
        </div>
        
        <StreakStrip completedDates={userData?.dailyCompletions || []} />
        <MotivationSection completedCount={completedToday} totalCount={myCategories.length} streak={totalStreak} />
        
        {myCategories.length > 0 ? (
          <CategoryGrid 
            categories={myCategories} 
            videos={content.videos} 
            onSelectCategory={(cat) => navigate(`/category/${cat.id}`)} 
          />
        ) : (
          <div className="mx-6 mt-12 p-10 bg-white rounded-[2rem] border-2 border-dashed border-slate-200 text-center">
            <h3 className="text-2xl font-black text-slate-800 mb-3">No Active Goals</h3>
            <p className="text-slate-500 max-w-md mx-auto leading-relaxed mb-8">
              Your learning path is clear! Scroll down to explore available topics and add them to your daily fluency goals.
            </p>
            <button 
              onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
              className="inline-flex items-center gap-2 bg-slate-800 text-white px-8 py-4 rounded-2xl font-bold shadow-xl hover:bg-slate-700 active:scale-95 transition-all"
            >
              Explore Paths
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M14.707 12.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 14.586V3a1 1 0 012 0v11.586l2.293-2.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        )}

        {otherCategories.length > 0 && (
          <div className="mt-12 pt-12 border-t border-slate-200">
            <h2 className="text-xl font-bold text-slate-400 uppercase tracking-wider mb-6">Other Available Paths</h2>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 opacity-75 hover:opacity-100 transition-opacity">
                            {otherCategories.map(cat => (
                              <div 
                                key={cat.id} 
                                title={`${cat.name}: ${cat.description || 'No description'}`}
                                className="border border-slate-200 rounded-2xl p-6 bg-slate-50 flex flex-col justify-between"
                              >
                                <div>
                                  <h3 className="font-bold text-lg text-slate-700">{cat.name}</h3>
                                  {cat.description && <p className="text-xs text-slate-500 mt-2 line-clamp-3 leading-relaxed">{cat.description}</p>}
                                </div>
                                <button 
                                  onClick={() => handleToggleGoal(cat.id)}
                                  title={`Add ${cat.name} to your active daily fluency goals`}
                                  className="mt-4 w-full py-2 bg-white border border-slate-300 rounded-xl text-slate-600 font-bold text-sm hover:bg-slate-100 hover:text-slate-800 transition-colors"
                                >
                                  + Add to Goals
                                </button>
                              </div>
                            ))}
                          </div>
            
          </div>
        )}
      </div>
    );
  };

  const CategoryDetailRoute = () => {
    const { id } = useParams();
    const cat = categoriesWithProgress.find(c => c.id === id);
    if (!cat) return <Navigate to="/" />;

    const isActive = !!userData?.activeCategoryIds.includes(cat.id);

    return (
      <>
        {cat.type === 'listening' && (
          <VideoList 
            category={cat} 
            allVideos={content.videos} 
            onSelectVideo={(v) => navigate(`/player/${cat.id}/${v.id}`)} 
            onBack={() => navigate('/')} 
            onToggleGoal={() => handleToggleGoal(cat.id)}
            isActive={isActive}
          />
        )}
        {cat.type === 'speaking' && (
          <AudioRecorder 
            category={cat} 
            entries={(userData?.audioEntries || []).filter(e => cat.audioIds?.includes(e.id))} 
            onSave={(blob, duration, title, imageUrl) => handleSaveAudio(cat.id, blob, duration, title, imageUrl)} 
            onDelete={(id) => { /* Implement delete */ }}
            onGetFeedback={handleGetAudioFeedback}
            onBack={() => navigate('/')} 
            onToggleGoal={() => handleToggleGoal(cat.id)}
            isActive={isActive}
          />
        )}
        {cat.type === 'write' && (
          <WritingForm 
            category={cat} 
            entries={(userData?.writeEntries || []).filter(e => cat.writeIds?.includes(e.id))} 
            onSave={(title, content, imageUrl) => handleSaveWriting(cat.id, title, content, imageUrl)} 
            onGetFeedback={handleGetWritingFeedback}
            onBack={() => navigate('/')} 
            onToggleGoal={() => handleToggleGoal(cat.id)}
            isActive={isActive}
          />
        )}
      </>
    );
  };

  const PlayerRoute = () => {
    const { categoryId, videoId } = useParams();
    
    const cat = categoriesWithProgress.find(c => c.id === categoryId);
    const video = content.videos.find(v => v.id === videoId);
    
    if (!cat || !video) return <Navigate to="/" />;

    return (
      <PlayerView 
        video={video} 
        category={cat} 
        onComplete={() => { markCategoryAsDone(cat.id, video.id); navigate(`/category/${cat.id}`); }} 
        onBack={() => navigate(`/category/${cat.id}`)} 
      />
    );
  };

  // --- Render ---

  // Check auth for non-login routes
  if (initialLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white p-8 text-center">
        <div className="w-16 h-16 border-4 border-rose-500 border-t-transparent rounded-full mb-6 animate-spin"></div>
        <h1 className="text-xl font-black text-slate-800">Loading your fluency path...</h1>
      </div>
    );
  }

  if (!user && !window.location.pathname.startsWith('/login')) {
    return <Navigate to="/login" />;
  }

  return (
    <>
      <Routes>
      <Route path="/login" element={!user ? <Auth onLogin={handleLogin} /> : <Navigate to="/" />} />
      
      <Route path="/" element={
        <Layout onLogout={handleLogout} isAdmin={user?.role === 'admin'}>
          <HomeRoute />
        </Layout>
      } />

      <Route path="/admin" element={
        <Layout onLogout={handleLogout} isAdmin={user?.role === 'admin'}>
          {user?.role === 'admin' ? (
            <AdminPanel 
              categories={content.categories} videos={content.videos}
              onAddCategory={handleAddCategory} onDeleteCategory={handleDeleteCategory} 
              onUpdateCategory={handleUpdateCategory}
              onAddVideo={handleAddVideo} 
              onAddVideos={handleAddVideos}
              onDeleteVideo={handleDeleteVideo}
              onUpdateVideoTitle={handleUpdateVideoTitle} 
              onResetData={handleResetData} 
              onImportData={handleImportData}
            />
          ) : <div className="p-8 text-center">Access Restricted</div>}
        </Layout>
      } />

      <Route path="/category/:id" element={
        <Layout onLogout={handleLogout} isAdmin={user?.role === 'admin'}>
          <CategoryDetailRoute />
        </Layout>
      } />

      <Route path="/player/:categoryId/:videoId" element={
        <Layout onLogout={handleLogout} isAdmin={user?.role === 'admin'}>
          <PlayerRoute />
        </Layout>
      } />
          </Routes>
        </>
      );
    };
const App = () => (
  <BrowserRouter>
    <AppContent />
  </BrowserRouter>
);

export default App;
